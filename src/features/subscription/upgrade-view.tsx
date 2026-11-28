"use client";

import { BadgeCheck, Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/shared/section";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { PRO_BENEFITS, PRO_PRICE_LABEL, PRO_PRICE_NOTE } from "@/lib/subscription";
import { useData } from "@/providers/data-provider";
import { CheckoutEmailNotice, SubscribeButton } from "./pro-offer";

const isoDay = (iso: string | null) => (iso ? formatDate(iso.slice(0, 10)) : "");

/**
 * "Meu acesso". Quem chega aqui já tem acesso (o layout bloqueia o resto): vitalício
 * (compra única) ou, para antigos assinantes do plano mensal, até o fim do período pago.
 */
export function UpgradeView() {
  const { account, isLoading } = useData();
  const subscription = account?.subscription;

  if (isLoading || !subscription) {
    return (
      <>
        <PageHeader title="Meu acesso" backHref="/perfil" />
        <Skeleton className="h-64 rounded-3xl" />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Meu acesso" backHref="/perfil" />
      <section className="bg-hero text-hero-foreground rounded-3xl p-5 shadow-lg">
        <p className="flex items-center gap-2 text-lg font-bold">
          <BadgeCheck className="size-6" /> {subscription.lifetime ? "Acesso vitalício" : "Plano mensal (antigo)"}
        </p>
        <p className="mt-1 text-sm opacity-80">
          {subscription.lifetime
            ? "Acesso completo, sem mensalidade e sem vencimento."
            : `Liberado até ${isoDay(subscription.expiresAt)}${subscription.canceledAt ? " · renovação cancelada" : ""}.`}
        </p>
      </section>

      <Section title="Incluso no seu acesso" className="mt-6">
        <ul className="bg-card grid gap-2.5 rounded-2xl border p-4 shadow-xs">
          {PRO_BENEFITS.map((b) => (
            <li key={b} className="flex items-center gap-2 text-sm">
              <Check className="text-positive size-4 shrink-0" /> {b}
            </li>
          ))}
        </ul>
      </Section>

      {!subscription.lifetime && (
        <Section title="Troque a mensalidade pelo acesso vitalício" className="mt-6">
          <p className="text-muted-foreground px-1 text-sm">
            Agora o KmReal é pagamento único de <strong className="text-foreground">{PRO_PRICE_LABEL}</strong> ({PRO_PRICE_NOTE}).
            Depois de pagar, cancele a assinatura mensal na Cakto para não ser cobrado de novo.
          </p>
          <CheckoutEmailNotice className="mt-2" />
          <SubscribeButton className="mt-2" />
        </Section>
      )}
    </>
  );
}
