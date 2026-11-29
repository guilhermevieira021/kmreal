import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/auth-shell";
import { SignupForm } from "@/features/auth/signup-form";
import { MetaPixel } from "@/features/landing/meta-pixel";
import { PRO_PERIOD_LABEL, PRO_PRICE_LABEL, TRIAL_DAYS } from "@/lib/subscription";

export const metadata: Metadata = { title: "Teste grátis" };

export default function SignupPage() {
  return (
    <AuthShell
      title={`Teste grátis por ${TRIAL_DAYS} dias`}
      description={`Sem cartão. Acesso completo. Depois, ${PRO_PRICE_LABEL}${PRO_PERIOD_LABEL} só se quiser continuar.`}
      footer={
        <>
          Já tem conta?{" "}
          <Link href="/login" className="text-foreground font-medium hover:underline">
            Entrar
          </Link>
          <span className="mt-2 block">
            <Link href="/" className="text-foreground font-medium hover:underline">
              Conheça o KmReal
            </Link>
          </span>
        </>
      }
    >
      {/* Pixel aqui para o StartTrial do cadastro */}
      <MetaPixel />
      {/* O formulário lê ?email (link do e-mail de boas-vindas / página de obrigado) */}
      <Suspense>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
