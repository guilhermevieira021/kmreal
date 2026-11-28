"use client";

import Script from "next/script";
import { useEffect, useState, type ReactNode } from "react";
import { ACCESS_PRICE, checkoutUrl } from "@/lib/subscription";

/**
 * Meta Pixel do KmReal (o ID é público: aparece no HTML de qualquer página com pixel).
 * NEXT_PUBLIC_META_PIXEL_ID na Vercel substitui o padrão; "off" desliga.
 */
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1112797074926040";

type Fbq = (...args: unknown[]) => void;
const fbq: Fbq = (...args) => (window as unknown as { fbq?: Fbq }).fbq?.(...args);

/** Carrega o pixel e registra PageView. A compra (Purchase) é registrada pela Cakto no checkout. */
export function MetaPixel() {
  if (!PIXEL_ID || !/^\d+$/.test(PIXEL_ID)) return null;
  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${PIXEL_ID}');fbq('track','PageView');`}
    </Script>
  );
}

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
