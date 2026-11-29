"use client";

import { MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/pixel";
import { WHATSAPP_URL } from "./content";

/** Botão flutuante de dúvidas. No celular fica acima do botão fixo de teste grátis. */
export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Dúvidas? Fale no WhatsApp"
      onClick={() => trackEvent("Contact", { canal: "whatsapp" })}
      className="fixed right-4 bottom-[calc(7.5rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-[#073b1f] shadow-xl ring-1 ring-black/5 transition-transform hover:scale-105 sm:bottom-6"
    >
      <MessageCircle className="size-5" aria-hidden />
      Dúvidas?<span className="hidden sm:inline"> Fale no WhatsApp</span>
    </a>
  );
}
