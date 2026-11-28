/**
 * Planos e regra de acesso. Módulo puro: usado no servidor (API, páginas) e no cliente (telas).
 */

export type Plan = "FREE" | "PRO";
export type SubscriptionStatus = "ACTIVE" | "EXPIRED" | "CANCELED";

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
}

/** Campos mínimos para decidir o acesso (aceita o registro do banco ou o DTO da API). */
export interface AccessFields {
  plan: Plan;
  subscriptionStatus?: SubscriptionStatus | null;
  status?: SubscriptionStatus | null;
  subscriptionExpiresAt?: Date | string | null;
  expiresAt?: Date | string | null;
}

/**
 * PRO só quando: plano PRO + assinatura ACTIVE + vencimento no futuro.
 * Qualquer outra combinação (inclusive dado incompleto) = sem acesso.
 */
export function hasProAccess(user: AccessFields | null | undefined, now: Date = new Date()): boolean {
  if (!user) return false;
  const status = user.subscriptionStatus ?? user.status ?? null;
  const rawExpires = user.subscriptionExpiresAt ?? user.expiresAt ?? null;
  if (user.plan !== "PRO" || status !== "ACTIVE" || !rawExpires) return false;
  const expires = rawExpires instanceof Date ? rawExpires : new Date(rawExpires);
  return Number.isFinite(expires.getTime()) && expires.getTime() > now.getTime();
}

/** Venceu e precisa ser rebaixado (expiração automática). */
export function isExpiredPro(user: AccessFields, now: Date = new Date()): boolean {
  return user.plan === "PRO" && !hasProAccess(user, now);
}

/** Disparado quando o servidor nega um recurso PRO: a tela abre a oferta e o plano é rechecado. */
export const PRO_REQUIRED_EVENT = "kmreal:pro-required";

/* ---------- Oferta ---------- */

/** Pagamento único: acesso vitalício, sem mensalidade e sem teste grátis. */
export const ACCESS_PRICE = 37.9;
export const PRO_PRICE_LABEL = "R$ 37,90";
export const PRO_PRICE_NOTE = "pagamento único · acesso vitalício";
/** Prazo da renovação mensal dos antigos assinantes (subscription_renewed) e do PRO legado. */
export const PRO_PERIOD_DAYS = 30;
/** Data de vencimento usada para o acesso vitalício (compra única ou cortesia). */
export const LIFETIME_EXPIRES_ISO = "2099-12-31T23:59:59.000Z";

const DEFAULT_CHECKOUT_URL = "https://pay.cakto.com.br/h2mn4pv_1166691";

/** Parâmetros de campanha repassados ao checkout (atribuição de vendas na Cakto). */
const TRACKING_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck", "fbclid", "gclid"];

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
  "Acesso vitalício: paga uma vez, usa para sempre",
] as const;
