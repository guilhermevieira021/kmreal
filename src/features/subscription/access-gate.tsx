"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Check, LogOut, Mail, RefreshCw, Truck } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { PRO_BENEFITS, PRO_PERIOD_LABEL, PRO_PRICE_LABEL, PRO_PRICE_NOTE, type SubscriptionStatus } from "@/lib/subscription";
import { useCheckoutHref } from "@/lib/tracking-params";
import { cn } from "@/lib/utils";
import type { UsageSummary } from "@/server/usage-summary";
import { authService } from "@/services";

interface AccessGateProps {
  email: string;
  /** TRIAL = o teste grátis terminou; EXPIRED/CANCELED = já assinou e a assinatura terminou */
  status: SubscriptionStatus | null;
  /** O que a pessoa lançou durante o teste (só no fim do teste) */
  summary: UsageSummary | null;
}

/**
 * Conta logada sem acesso (teste grátis terminou, assinatura venceu ou nunca assinou):
 * o app inteiro fica bloqueado.
 * O servidor decide o acesso; "Já paguei" e a volta do checkout rechecam na hora.
 */
export function AccessGate({ email, status, summary }: AccessGateProps) {
  const router = useRouter();
  const [checking, startCheck] = useTransition();
  const [checked, setChecked] = useState(false);
  const checkoutHref = useCheckoutHref(email || null);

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
  const trialEnded = status === "TRIAL";
  const title = trialEnded ? "Seu teste grátis terminou" : ended ? "Sua assinatura terminou" : "Falta liberar seu acesso";
  const subtitle = trialEnded
    ? "Assine para continuar usando o KmReal. Tudo que você lançou continua salvo."
    : ended
      ? "Assine de novo para voltar a usar o KmReal. Seus dados continuam salvos."
      : "O KmReal é liberado assim que o pagamento é confirmado.";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Logo className="justify-center" />

      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
      </div>

      {summary && summary.trips > 0 && (
        <section className="bg-card rounded-3xl border p-5 text-center shadow-xs">
          <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-sm font-medium">
            <Truck className="size-4" aria-hidden /> No seu teste você registrou
          </p>
          <p className="mt-1 text-lg font-bold">
            {summary.trips} {summary.trips === 1 ? "viagem" : "viagens"} · {summary.km.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} km
          </p>
          <p className="text-muted-foreground mt-3 text-sm">{summary.realProfit >= 0 ? "Lucro real" : "Prejuízo real"} calculado</p>
          <p className={cn("text-3xl font-extrabold tabular-nums", summary.realProfit >= 0 ? "text-positive" : "text-destructive")}>
            {formatCurrency(summary.realProfit)}
          </p>
          <p className="text-muted-foreground mt-2 text-xs">Continue acompanhando cada frete com os custos reais do seu veículo.</p>
        </section>
      )}
      {trialEnded && (
        <Button asChild size="lg" className="w-full text-base font-bold tracking-wide">
          <a href={checkoutHref} target="_blank" rel="noopener noreferrer">
            ASSINAR E CONTINUAR · {PRO_PRICE_LABEL}
            {PRO_PERIOD_LABEL}
          </a>
        </Button>
      )}
      {summary && summary.trips === 0 && (
        <p className="bg-muted rounded-xl px-4 py-3 text-center text-sm">
          {summary.vehicles > 0
            ? "Seu veículo e os custos que você cadastrou continuam salvos. Assine e lance a primeira viagem."
            : "Assine e descubra o lucro real do seu próximo frete."}
        </p>
      )}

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
        <a href={checkoutHref} target="_blank" rel="noopener noreferrer">
          {trialEnded ? "ASSINAR E CONTINUAR" : ended ? "ASSINAR DE NOVO" : "ASSINAR E LIBERAR MEU ACESSO"}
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
