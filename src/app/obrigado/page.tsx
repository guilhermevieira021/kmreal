import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, KeyRound, LogIn, Mail } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { MetaPixel } from "@/features/landing/meta-pixel";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pagamento recebido", robots: { index: false } };

/**
 * Página de obrigado: configure como "URL de redirecionamento após a compra" na Cakto.
 * Se a Cakto repassar ?email=, o cadastro já abre com o e-mail preenchido.
 */
export default async function ThankYouPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const raw = params.email ?? params.customer_email;
  const email = typeof raw === "string" && raw.includes("@") ? raw.trim().toLowerCase() : null;
  const signupHref = email ? `/cadastro?email=${encodeURIComponent(email)}` : "/cadastro";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-7 px-6 py-10">
      <MetaPixel />
      <Logo className="justify-center" />
      <div className="text-center">
        <CheckCircle2 className="text-positive mx-auto size-14" />
        <h1 className="mt-3 text-2xl font-bold tracking-tight">Assinatura realizada!</h1>
        <p className="text-muted-foreground mt-1">Falta só criar sua senha para entrar no KmReal.</p>
      </div>

      <ol className="bg-card grid gap-4 rounded-3xl border p-5 shadow-xs">
        <li className="flex gap-3">
          <Mail className="text-primary-strong mt-0.5 size-5 shrink-0" />
          <p className="text-sm">
            <strong>Use o mesmo e-mail da compra.</strong> É por ele que o pagamento é ligado à sua conta.
          </p>
        </li>
        <li className="flex gap-3">
          <KeyRound className="text-primary-strong mt-0.5 size-5 shrink-0" />
          <p className="text-sm">
            <strong>Crie sua senha</strong> no botão abaixo. Pix e cartão são confirmados em poucos minutos — se aparecer
            &ldquo;compra não encontrada&rdquo;, aguarde 1 minuto e tente de novo.
          </p>
        </li>
        <li className="flex gap-3">
          <LogIn className="text-primary-strong mt-0.5 size-5 shrink-0" />
          <p className="text-sm">
            <strong>Pronto:</strong> nas próximas vezes, é só entrar com e-mail e senha. Você também recebe um e-mail com o link
            de acesso.
          </p>
        </li>
      </ol>

      <p className="bg-accent text-accent-foreground rounded-xl px-4 py-3 text-center text-sm font-medium">
        Fez o teste grátis? A assinatura já caiu na sua conta: é só entrar.
      </p>

      <div className="grid gap-3">
        <Link href={signupHref} className={cn(buttonVariants({ size: "lg" }), "w-full font-bold")}>
          CRIAR MINHA SENHA
        </Link>
        <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>
          Já tenho conta · Entrar
        </Link>
      </div>
    </main>
  );
}
