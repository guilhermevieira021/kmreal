/**
 * Planos e regra de acesso. Módulo puro: usado no servidor (API, páginas) e no cliente (telas).
 */

export type Plan = "FREE" | "PRO";
export type SubscriptionStatus = "TRIAL" | "ACTIVE" | "EXPIRED" | "CANCELED";

export interface SubscriptionInfo {
  /** PRO vitalício (cortesia): sem vencimento nem renovação */
  lifetime: boolean;
  plan: Plan;
  status: SubscriptionStatus | null;
  /** ISO */
  startedAt: string | null;
  /** ISO */
  expiresAt: string | null;
  /** ISO — recorrência cancelada na Cakto (o acesso pago segue até expiresAt) */
  canceledAt: string | null;
  /** Em teste grátis agora (acesso completo, ainda sem pagamento) */
  trial: boolean;
  /** ISO — fim do teste grátis (fica gravado depois, como histórico) */
  trialEndsAt: string | null;
}

/** Campos mínimos para decidir o acesso (aceita o registro do banco ou o DTO da API). */
export interface AccessFields {
  plan: Plan;
  subscriptionStatus?: SubscriptionStatus | null;
  status?: SubscriptionStatus | null;
  subscriptionExpiresAt?: Date | string | null;
  expiresAt?: Date | string | null;
  trialEndsAt?: Date | string | null;
}

const toTime = (raw: Date | string | null | undefined) => {
  if (!raw) return NaN;
  return (raw instanceof Date ? raw : new Date(raw)).getTime();
};

/**
 * PRO só quando: plano PRO + assinatura ACTIVE + vencimento no futuro.
 * Qualquer outra combinação (inclusive dado incompleto) = sem acesso.
 */
export function hasProAccess(user: AccessFields | null | undefined, now: Date = new Date()): boolean {
  if (!user) return false;
  const status = user.subscriptionStatus ?? user.status ?? null;
  const rawExpires = user.subscriptionExpiresAt ?? user.expiresAt ?? null;
  if (user.plan !== "PRO" || status !== "ACTIVE" || !rawExpires) return false;
  const expires = toTime(rawExpires);
  return Number.isFinite(expires) && expires > now.getTime();
}

/** Teste grátis em andamento: status TRIAL + fim do teste no futuro. */
export function isTrialActive(user: AccessFields | null | undefined, now: Date = new Date()): boolean {
  if (!user) return false;
  const status = user.subscriptionStatus ?? user.status ?? null;
  const ends = toTime(user.trialEndsAt);
  return status === "TRIAL" && Number.isFinite(ends) && ends > now.getTime();
}

/** Pode usar o app: assinatura paga vigente OU teste grátis em andamento. */
export function hasAppAccess(user: AccessFields | null | undefined, now: Date = new Date()): boolean {
  return hasProAccess(user, now) || isTrialActive(user, now);
}

/** Dias restantes do teste (arredonda para cima: 6h restantes = "1 dia"). */
export function trialDaysLeft(trialEndsAt: string | Date | null | undefined, now: Date = new Date()): number {
  const ends = toTime(trialEndsAt);
  if (!Number.isFinite(ends)) return 0;
  return Math.max(0, Math.ceil((ends - now.getTime()) / 86_400_000));
}

/** Venceu e precisa ser rebaixado (expiração automática). */
export function isExpiredPro(user: AccessFields, now: Date = new Date()): boolean {
  return user.plan === "PRO" && !hasProAccess(user, now);
}

/** Disparado quando o servidor nega um recurso PRO: a tela abre a oferta e o plano é rechecado. */
export const PRO_REQUIRED_EVENT = "kmreal:pro-required";

/* ---------- Oferta ---------- */

/** Assinatura mensal, com teste grátis de 7 dias (sem cartão). Não há plano grátis permanente. */
export const ACCESS_PRICE = 37.9;
export const PRO_PRICE_LABEL = "R$ 37,90";
export const PRO_PERIOD_LABEL = "/mês";
export const PRO_PRICE_NOTE = "assinatura mensal · cancele quando quiser";
/** Teste grátis: acesso completo por 7 dias a partir do cadastro, 1 por e-mail. */
export const TRIAL_DAYS = 7;
/** Cada pagamento (compra ou renovação) libera 30 dias. */
export const PRO_PERIOD_DAYS = 30;
/** Data de vencimento usada para o acesso vitalício de cortesia (LIFETIME_PRO_EMAILS). */
export const LIFETIME_EXPIRES_ISO = "2099-12-31T23:59:59.000Z";

const DEFAULT_CHECKOUT_URL = "https://pay.cakto.com.br/h2mn4pv_1166691";

/** Parâmetros de campanha repassados ao checkout (atribuição de vendas na Cakto). */
export const TRACKING_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck", "fbclid", "gclid"];

/**
 * Link do checkout. O e-mail da conta vai como sugestão de preenchimento (se a página da
 * Cakto aceitar o parâmetro); a ativação depende do e-mail usado na compra.
 * `tracking` = query string da página de vendas: UTMs e afins seguem para a Cakto.
 */
export function checkoutUrl(email?: string | null, tracking?: string | URLSearchParams | null): string {
  const base = process.env.NEXT_PUBLIC_CAKTO_CHECKOUT_URL || DEFAULT_CHECKOUT_URL;
  const url = new URL(base);
  if (email) url.searchParams.set("email", email);
  if (tracking) {
    const params = typeof tracking === "string" ? new URLSearchParams(tracking) : tracking;
    for (const key of TRACKING_PARAMS) {
      const value = params.get(key);
      if (value) url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

/** Benefícios exibidos na oferta e na tela de acesso. */
export const PRO_BENEFITS = [
  "Descubra quanto seu veículo realmente custa por KM",
  "Evite fretes que dão prejuízo",
  "Controle custos ocultos (desgaste, manutenção, custos fixos)",
  "Saúde financeira completa",
  "Relatórios profissionais em PDF",
  "Sem fidelidade: cancele quando quiser",
] as const;
