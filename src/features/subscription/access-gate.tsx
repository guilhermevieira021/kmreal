"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Check, LogOut, Mail, RefreshCw } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { checkoutUrl, PRO_BENEFITS, PRO_PERIOD_LABEL, PRO_PRICE_LABEL, PRO_PRICE_NOTE, type SubscriptionStatus } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { authService } from "@/services";

interface AccessGateProps {
  email: string;
  /** Status anterior: EXPIRED/CANCELED = já assinou e a assinatura terminou */
  status: SubscriptionStatus | null;
}

/**
 * Conta logada sem compra: o app inteiro fica bloqueado (não há plano grátis).
 * O servidor decide o acesso; "Já paguei" e a volta do checkout rechecam na hora.
 */
export function AccessGate({ email, status }: AccessGateProps) {
  const router = useRouter();
  const [checking, startCheck] = useTransition();
  const [checked, setChecked] = useState(false);

  // Voltou do checkout (aba ficou visível de novo): o servidor confere a compra.
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  function handleCheck() {
    setChecked(true);
    startCheck(() => router.refresh());
  }

  async function handleSignOut() {
    await authService.signOut();
    router.replace("/login");
  }

  const ended = status === "EXPIRED" || status === "CANCELED";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Logo className="justify-center" />

      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">{ended ? "Sua assinatura terminou" : "Falta liberar seu acesso"}</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {ended
            ? "Assine de novo para voltar a usar o KmReal. Seus dados continuam salvos."
            : "O KmReal é liberado assim que o pagamento é confirmado."}
        </p>
      </div>

      <section className="bg-hero text-hero-foreground rounded-3xl p-5 shadow-lg">
        <p className="text-sm font-medium opacity-80">Assinatura KmReal</p>
        <p className="mt-1">
          <span className="text-4xl font-bold tabular-nums">{PRO_PRICE_LABEL}</span>
          <span className="font-semibold opacity-80">{PRO_PERIOD_LABEL}</span>
        </p>
        <p className="text-sm opacity-80">{PRO_PRICE_NOTE}</p>
        <ul className="mt-4 grid gap-2">
          {PRO_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0" strokeWidth={3} aria-hidden /> {benefit}
            </li>
          ))}
        </ul>
      </section>

      {email && (
      <div className="bg-muted rounded-xl px-4 py-3 text-sm">
        <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
          <Mail className="size-3.5" /> Sua conta:
        </p>
        <p className="mt-0.5 font-semibold break-all">{email}</p>
        <p className="text-muted-foreground mt-1 text-xs">Use este mesmo e-mail no pagamento para a liberação automática.</p>
      </div>
      )}

      <Button asChild size="lg" className="w-full text-base font-bold tracking-wide">
        <a href={checkoutUrl(email || null)} target="_blank" rel="noopener noreferrer">
          {ended ? "ASSINAR DE NOVO" : "ASSINAR E LIBERAR MEU ACESSO"}
        </a>
      </Button>

      <div className="grid gap-2">
        <Button variant="outline" size="lg" className="w-full" onClick={handleCheck} disabled={checking}>
          <RefreshCw className={cn(checking && "animate-spin")} /> {checking ? "Verificando..." : "Já paguei — verificar"}
        </Button>
        {checked && !checking && (
          <p role="status" className="text-muted-foreground px-1 text-center text-xs">
            Ainda não recebemos a confirmação. Pix e cartão costumam levar menos de 1 minuto; boleto, até 3 dias úteis.
            Pagou com outro e-mail? Fale com o suporte.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        className="text-muted-foreground mx-auto flex items-center gap-1.5 py-2 text-sm font-medium"
      >
        <LogOut className="size-4" /> Sair desta conta
      </button>
    </main>
  );
}
