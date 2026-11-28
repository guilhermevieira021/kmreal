import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/auth-shell";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Bem-vindo de volta"
      description="Entre para ver o lucro real das suas viagens"
      footer={
        <>
          Acabou de comprar?{" "}
          <Link href="/cadastro" className="text-foreground font-medium hover:underline">
            Ativar meu acesso
          </Link>
          <span className="mt-2 block">
            Ainda não tem o KmReal?{" "}
            <Link href="/" className="text-foreground font-medium hover:underline">
              Conheça
            </Link>
          </span>
        </>
      }
    >
      {/* O formulário lê ?callbackUrl e ?expired da URL */}
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
