"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ACCESS_PRICE, checkoutUrl } from "@/lib/subscription";

type Fbq = (...args: unknown[]) => void;
const fbq: Fbq = (...args) => (window as unknown as { fbq?: Fbq }).fbq?.(...args);

/**
 * Botão/link para o checkout da Cakto. Repassa as UTMs da página (atribuição das campanhas)
 * e dispara InitiateCheckout no pixel.
 */
export function CheckoutLink({ className, children }: { className?: string; children: ReactNode }) {
  const [href, setHref] = useState(() => checkoutUrl());

  useEffect(() => {
    setHref(checkoutUrl(null, window.location.search));
  }, []);

  return (
    <a
      href={href}
      className={className}
      onClick={() => fbq("track", "InitiateCheckout", { value: ACCESS_PRICE, currency: "BRL" })}
    >
      {children}
    </a>
  );
}
