import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { createResetToken, hashPassword, hashToken } from "./auth/password";
import { appUrl, passwordResetMail, sendMail } from "./auth/mailer";
import { getDb } from "./db";
import { TRIAL_DAYS } from "@/lib/subscription";
import { isLifetimeEmail } from "./lifetime";
import { claimPendingPurchases, hasPendingPurchase } from "./subscription";
import { badRequest, conflict, HttpError } from "./errors";

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hora

const DAY_MS = 86_400_000;

/**
 * Chave do teste grátis: o mesmo e-mail escrito de outro jeito conta como o mesmo.
 * Minúsculas, sem "+apelido" e, no Gmail, sem pontos (joao.silva+1@gmail.com = joaosilva@gmail.com).
 */
export function trialKeyFor(email: string): string {
  const [rawLocal, rawDomain = ""] = email.trim().toLowerCase().split("@");
  let local = rawLocal.split("+")[0];
  let domain = rawDomain;
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.replace(/\./g, "");
    domain = "gmail.com";
  }
  return `${local}@${domain}`;
}

const trialUsed = () =>
  new HttpError(
    409,
    "Este e-mail já usou o teste grátis. Entre na sua conta ou assine para continuar.",
    "TRIAL_USED",
  );

/**
 * Cadastro. Dois caminhos:
 * - Já pagou (compra aprovada com este e-mail ainda sem conta) ou e-mail de cortesia:
 *   cria a conta e aplica a compra — acesso pago.
 * - Ainda não pagou: cria a conta em TESTE GRÁTIS de 7 dias (sem cartão), 1 por e-mail.
 */
export async function registerUser(input: { name: string; email: string; password: string }) {
  const db = getDb();
  const exists = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (exists) throw conflict("Já existe uma conta com este e-mail. Entre com sua senha.");

  const paid = isLifetimeEmail(input.email) || (await hasPendingPurchase(input.email));
  const trialKey = trialKeyFor(input.email);
  if (!paid && (await db.user.findUnique({ where: { trialKey }, select: { id: true } }))) throw trialUsed();

  const now = new Date();
  try {
    const user = await db.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        goal: { create: {} },
        ...(paid
          ? {}
          : {
              subscriptionStatus: "TRIAL" as const,
              trialStartedAt: now,
              trialEndsAt: new Date(now.getTime() + TRIAL_DAYS * DAY_MS),
              trialKey,
            }),
      },
      select: { id: true, name: true, email: true },
    });
    // Vincula o pagamento (checkout → cadastro) e libera os 30 dias pagos.
    if (paid) await claimPendingPurchases(user.id, user.email);
    return { ...user, trial: !paid };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = JSON.stringify(error.meta ?? {}) + error.message;
      if (target.includes("trialKey")) throw trialUsed();
      throw conflict("Já existe uma conta com este e-mail");
    }
    throw error;
  }
}

/**
 * Gera um token de uso único e envia o link por e-mail.
 * Sempre "sucesso" para quem chama: não revela se o e-mail está cadastrado.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const db = getDb();
  const user = await db.user.findUnique({ where: { email }, select: { id: true, name: true, email: true } });
  if (!user) return;

  const { token, tokenHash } = createResetToken();
  await db.$transaction([
    // Só o link mais recente vale.
    db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
    db.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + RESET_TTL_MS) },
    }),
  ]);

  const link = `${appUrl()}/redefinir-senha?token=${encodeURIComponent(token)}`;
  await sendMail(passwordResetMail(user.email, user.name, link));
}

export async function resetPassword(token: string, password: string): Promise<void> {
  const db = getDb();
  const record = await db.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw badRequest("Link inválido ou expirado. Peça um novo.");
  }
  await db.$transaction([
    db.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(password) } }),
    db.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
}
