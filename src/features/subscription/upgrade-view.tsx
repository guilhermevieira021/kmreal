"use client";

import { BadgeCheck, Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/shared/section";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { PRO_BENEFITS, PRO_PERIOD_LABEL, PRO_PRICE_LABEL, trialDaysLeft } from "@/lib/subscription";
import { useData } from "@/providers/data-provider";
import { CheckoutEmailNotice, SubscribeButton } from "./pro-offer";

const isoDay = (iso: string | null) => (iso ? formatDate(iso.slice(0, 10)) : "");

/**
 * "Minha assinatura". Quem chega aqui tem acesso: assinatura ativa ou teste grátis (o layout bloqueia o resto).
 * Mostra a renovação, ou até quando vai o acesso se a recorrência foi cancelada.
 */
export function UpgradeView() {
  const { account, isLoading } = useData();
  const subscription = account?.subscription;

  if (isLoading || !subscription) {
    return (
      <>
        <PageHeader title="Minha assinatura" backHref="/perfil" />
        <Skeleton className="h-64 rounded-3xl" />
      </>
    );
  }

  if (subscription.trial) {
    const days = trialDaysLeft(subscription.trialEndsAt);
    return (
      <>
        <PageHeader title="Minha assinatura" backHref="/perfil" />
        <section className="bg-hero text-hero-foreground rounded-3xl p-5 shadow-lg">
          <p className="flex items-center gap-2 text-lg font-bold">
            <BadgeCheck className="size-6" /> Teste grátis
          </p>
          <p className="mt-1 text-sm opacity-80">
            {days <= 1 ? "Último dia" : `Faltam ${days} dias`} · termina em {isoDay(subscription.trialEndsAt)}. Depois,{" "}
            {PRO_PRICE_LABEL}
            {PRO_PERIOD_LABEL} para continuar.
          </p>
        </section>
        <Section title="Assine para não perder o acesso" className="mt-6">
          <CheckoutEmailNotice />
          <SubscribeButton className="mt-2" />
        </Section>
        <Section title="Incluso na assinatura" className="mt-6">
          <ul className="bg-card grid gap-2.5 rounded-2xl border p-4 shadow-xs">
            {PRO_BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm">
                <Check className="text-positive size-4 shrink-0" /> {b}
              </li>
            ))}
          </ul>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Minha assinatura" backHref="/perfil" />
      <section className="bg-hero text-hero-foreground rounded-3xl p-5 shadow-lg">
        <p className="flex items-center gap-2 text-lg font-bold">
          <BadgeCheck className="size-6" /> {subscription.lifetime ? "Acesso vitalício" : "Assinatura ativa"}
        </p>
        <p className="mt-1 text-sm opacity-80">
          {subscription.lifetime
            ? "Acesso completo, sem mensalidade e sem vencimento."
            : subscription.canceledAt
              ? `Renovação cancelada · acesso liberado até ${isoDay(subscription.expiresAt)}`
              : `${PRO_PRICE_LABEL}${PRO_PERIOD_LABEL} · próxima renovação em ${isoDay(subscription.expiresAt)}`}
        </p>
      </section>

      <Section title="Incluso na sua assinatura" className="mt-6">
        <ul className="bg-card grid gap-2.5 rounded-2xl border p-4 shadow-xs">
          {PRO_BENEFITS.map((b) => (
            <li key={b} className="flex items-center gap-2 text-sm">
              <Check className="text-positive size-4 shrink-0" /> {b}
            </li>
          ))}
        </ul>
      </Section>

      {!subscription.lifetime && subscription.canceledAt && (
        <Section title="Continuar assinando" className="mt-6">
          <p className="text-muted-foreground px-1 text-sm">
            Assine de novo antes de {isoDay(subscription.expiresAt)} para não perder o acesso. Os 30 dias novos somam ao prazo atual.
          </p>
          <CheckoutEmailNotice className="mt-2" />
          <SubscribeButton className="mt-2" />
        </Section>
      )}

      {!subscription.lifetime && !subscription.canceledAt && (
        <p className="text-muted-foreground mt-6 px-1 text-xs">
          A renovação é automática na Cakto. Para cancelar, use o link do e-mail de compra da Cakto — o acesso continua até o fim
          do período pago.
        </p>
      )}
    </>
  );
}
