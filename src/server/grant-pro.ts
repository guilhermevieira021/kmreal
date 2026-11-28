/**
 * Regra única de concessão do PRO. Sem "server-only" de propósito: também é usada
 * pelo script de ativação manual (scripts/grant-pro.ts), que roda fora do Next.js.
 */
import { hasProAccess, LIFETIME_EXPIRES_ISO, PRO_PERIOD_DAYS } from "../lib/subscription";
import type { Prisma } from "../generated/prisma/client";

const DAY_MS = 86_400_000;

export const subscriptionSelect = {
  id: true,
  plan: true,
  subscriptionStatus: true,
  subscriptionStartedAt: true,
  subscriptionExpiresAt: true,
  subscriptionCanceledAt: true,
} satisfies Prisma.UserSelect;

export type SubscriptionRow = Prisma.UserGetPayload<{ select: typeof subscriptionSelect }>;

interface GrantInput {
  orderId: string | null;
  email: string;
  paidAt: Date;
  /** Id da assinatura recorrente na Cakto, quando houver */
  subscriptionId?: string | null;
  /** Compra única: acesso vitalício (sem vencimento). Padrão: +30 dias (renovação legada). */
  lifetime?: boolean;
}

/**
 * Libera o acesso. Compra única (`lifetime`) = acesso vitalício.
 * Renovação legada (assinantes antigos): +30 dias. Renovação antes do vencimento soma a partir do vencimento
 * atual (o motorista não perde dias pagos); senão, conta a partir do pagamento.
 * Um pagamento novo desfaz um cancelamento anterior (o cliente voltou a assinar).
 */
export async function grantPro(
  tx: Prisma.TransactionClient,
  userId: string,
  { orderId, email, paidAt, subscriptionId, lifetime }: GrantInput,
): Promise<SubscriptionRow> {
  const current = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: subscriptionSelect });
  const active = hasProAccess(current, paidAt);
  const base = active && current.subscriptionExpiresAt ? current.subscriptionExpiresAt : paidAt;
  const lifetimeEnd = new Date(LIFETIME_EXPIRES_ISO);
  // Nunca encurta um acesso vitalício já concedido.
  const expiresAt =
    lifetime || base.getTime() >= lifetimeEnd.getTime() ? lifetimeEnd : new Date(base.getTime() + PRO_PERIOD_DAYS * DAY_MS);

  return tx.user.update({
    where: { id: userId },
    data: {
      plan: "PRO",
      subscriptionStatus: "ACTIVE",
      subscriptionStartedAt: active ? current.subscriptionStartedAt : paidAt,
      subscriptionExpiresAt: expiresAt,
      subscriptionCanceledAt: null,
      caktoCustomerEmail: email,
      ...(orderId ? { caktoOrderId: orderId } : {}),
      ...(subscriptionId ? { caktoSubscriptionId: subscriptionId } : {}),
    },
    select: subscriptionSelect,
  });
}
