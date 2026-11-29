"use client";

import type { ReactNode } from "react";
import { trackCustomEvent } from "@/lib/pixel";
import { ACCESS_PRICE } from "@/lib/subscription";
import { useCheckoutHref } from "@/lib/tracking-params";

/**
 * Link "Já quero assinar" para o checkout da Cakto. Repassa UTMs/fbclid (atribuição das campanhas)
 * e dispara o evento personalizado CliqueAssinar. O InitiateCheckout e o Purchase são da Cakto,
 * que tem o mesmo pixel no checkout — disparar aqui também contaria o início de compra em dobro.
 */
export function CheckoutLink({ className, children }: { className?: string; children: ReactNode }) {
  const href = useCheckoutHref();
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackCustomEvent("CliqueAssinar", { value: ACCESS_PRICE, currency: "BRL", origem: "pagina_vendas" })}
    >
      {children}
    </a>
  );
}
