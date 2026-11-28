import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/auth-shell";
import { SignupForm } from "@/features/auth/signup-form";

export const metadata: Metadata = { title: "Ativar acesso" };

export default function SignupPage() {
  return (
    <AuthShell
      title="Ative seu acesso"
      description="Pagamento confirmado? Crie sua senha com o mesmo e-mail da compra"
      footer={
        <>
          Já tem conta?{" "}
          <Link href="/login" className="text-foreground font-medium hover:underline">
            Entrar
          </Link>
          <span className="mt-2 block">
            Ainda não comprou?{" "}
            <Link href="/" className="text-foreground font-medium hover:underline">
              Conheça o KmReal
            </Link>
          </span>
        </>
      }
    >
      {/* O formulário lê ?email (link do e-mail de boas-vindas / página de obrigado) */}
      <Suspense>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
