"use client";

import { useEffect, useState } from "react";
import { checkoutUrl, TRACKING_PARAMS } from "./subscription";

/**
 * UTMs/fbclid da URL de ENTRADA (anúncio → página de vendas ou cadastro), guardadas no aparelho
 * por 30 dias. Assim o checkout da Cakto recebe a origem mesmo quando a pessoa assina dias depois,
 * pela faixa do teste grátis ou pelo paywall, e a venda é atribuída à campanha certa.
 */
const STORAGE_KEY = "kmreal:tracking";
const MAX_AGE_MS = 30 * 86_400_000;

function pick(search: string): URLSearchParams {
  const from = new URLSearchParams(search);
  const params = new URLSearchParams();
  for (const key of TRACKING_PARAMS) {
    const value = from.get(key);
    if (value) params.set(key, value);
  }
  return params;
}

/** Guarda os parâmetros da URL atual (se houver). O último clique em anúncio vale. */
export function rememberTrackingParams(): void {
  if (typeof window === "undefined") return;
  const params = pick(window.location.search);
  if (!params.toString()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ q: params.toString(), at: Date.now() }));
  } catch {
    // navegação privada / armazenamento cheio: segue só com a URL atual
  }
}

/** Parâmetros a repassar: os da URL atual; senão, os guardados (até 30 dias). */
export function trackingParams(): string {
  if (typeof window === "undefined") return "";
  const current = pick(window.location.search);
  if (current.toString()) return current.toString();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as { q: string; at: number } | null;
    if (saved && Date.now() - saved.at < MAX_AGE_MS) return saved.q;
  } catch {
    // dado inválido: ignora
  }
  return "";
}

/** Link do checkout com o e-mail e a origem da campanha (completa após montar no navegador). */
export function useCheckoutHref(email?: string | null): string {
  const [href, setHref] = useState(() => checkoutUrl(email));
  useEffect(() => {
    rememberTrackingParams();
    setHref(checkoutUrl(email, trackingParams()));
  }, [email]);
  return href;
}

/** Só guarda a origem (páginas sem link de checkout, ex.: /cadastro). */
export function useRememberTrackingParams(): void {
  useEffect(() => rememberTrackingParams(), []);
}
