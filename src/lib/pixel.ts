/**
 * Eventos do Meta Pixel no navegador. O pixel é carregado por <MetaPixel/> (página de vendas,
 * cadastro e obrigado); onde ele não está, as chamadas não fazem nada.
 */
type Fbq = (...args: unknown[]) => void;

function fbq(...args: unknown[]) {
  if (typeof window === "undefined") return;
  (window as unknown as { fbq?: Fbq }).fbq?.(...args);
}

/** Evento padrão da Meta (StartTrial, CompleteRegistration, Contact...). */
export function trackEvent(event: string, params?: Record<string, unknown>) {
  fbq("track", event, params);
}

/** Evento personalizado (aparece como "conversão personalizada" no Gerenciador de Eventos). */
export function trackCustomEvent(event: string, params?: Record<string, unknown>) {
  fbq("trackCustom", event, params);
}
