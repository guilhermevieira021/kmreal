import "server-only";
import { LIFETIME_EXPIRES_ISO } from "@/lib/subscription";

/**
 * PRO vitalício (cortesia/equipe). A lista fica na variável LIFETIME_PRO_EMAILS
 * (e-mails separados por vírgula) — nunca no código, porque o repositório é público.
 */
export const LIFETIME_EXPIRES_AT = new Date(LIFETIME_EXPIRES_ISO);

function lifetimeEmails(): Set<string> {
  return new Set(
    (process.env.LIFETIME_PRO_EMAILS ?? "")
      .split(/[,;\s]+/)
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export const isLifetimeEmail = (email: string | null | undefined) =>
  Boolean(email) && lifetimeEmails().has(email!.trim().toLowerCase());
