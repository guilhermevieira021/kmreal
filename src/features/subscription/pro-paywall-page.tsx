"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ProOffer } from "./pro-offer";

/** Tela PRO aberta por um usuário FREE (o servidor já decidiu que não há acesso). */
export function ProPaywallPage({ feature, backHref }: { feature: string; backHref: string }) {
  return (
    <>
      <PageHeader title={feature} backHref={backHref} />
      <div className="bg-card rounded-3xl border p-5 shadow-xs">
        <ProOffer feature={feature} />
      </div>
    </>
  );
}
