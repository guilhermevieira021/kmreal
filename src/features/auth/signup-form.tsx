"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/pixel";
import { checkoutUrl } from "@/lib/subscription";
import { trackingParams, useRememberTrackingParams } from "@/lib/tracking-params";
import { ApiError, authService } from "@/services";
import { validateEmail, validatePassword } from "./validation";

type Errors = Partial<Record<"email" | "password" | "form", string>>;

/**
 * Cadastro com e-mail e senha. Sem compra → teste grátis de 7 dias (1 por e-mail).
 * Quem já pagou usa o mesmo e-mail da compra e a conta já nasce com o acesso pago.
 */
export function SignupForm() {
  const router = useRouter();
  const presetEmail = useSearchParams().get("email") ?? "";
  const [trialUsedFor, setTrialUsedFor] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  // Anúncio que leva direto ao cadastro: guarda a origem para o checkout do fim do teste.
  useRememberTrackingParams();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim().toLowerCase();
    const password = String(data.get("password") ?? "");

    const nextErrors: Errors = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setPending(true);
    setTrialUsedFor(null);
    try {
      const { trial } = await authService.signUp("", email, password);
      if (trial) trackEvent("StartTrial", { value: 0, currency: "BRL" });
      trackEvent("CompleteRegistration", { status: trial ? "trial" : "paid" });
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Não foi possível criar a conta. Tente de novo.";
      const isConflict = error instanceof ApiError && error.status === 409 && error.code !== "TRIAL_USED";
      setErrors(isConflict ? { email: message } : { form: message });
      if (error instanceof ApiError && error.code === "TRIAL_USED") setTrialUsedFor(email);
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      {errors.form && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm font-medium">
          {errors.form}
          {trialUsedFor && (
            <a href={checkoutUrl(trialUsedFor, trackingParams())} className="mt-2 block font-semibold underline underline-offset-2">
              Assinar agora
            </a>
          )}
        </p>
      )}
      <TextField
        id="email"
        label="E-mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        defaultValue={presetEmail}
        hint="Já pagou? Use o mesmo e-mail da compra."
        error={errors.email}
      />
      {errors.email && errors.email.startsWith("Já existe") && (
        <Link href="/login" className="text-primary-strong -mt-2 px-1 text-sm font-semibold underline underline-offset-2">
          Entrar na minha conta
        </Link>
      )}
      <TextField
        id="password"
        label="Crie uma senha"
        type="password"
        autoComplete="new-password"
        hint="Mínimo de 6 caracteres"
        error={errors.password}
      />
      <Button type="submit" size="lg" className="font-bold tracking-wide" disabled={pending}>
        {pending ? "Criando sua conta..." : "COMEÇAR MEU TESTE GRÁTIS"}
      </Button>
    </form>
  );
}
