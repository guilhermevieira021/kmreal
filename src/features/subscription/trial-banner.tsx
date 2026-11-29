import { Clock } from "lucide-react";
import { checkoutUrl } from "@/lib/subscription";

/** Faixa discreta no topo do app durante o teste grátis. */
export function TrialBanner({ daysLeft, email }: { daysLeft: number; email: string }) {
  const remaining = daysLeft <= 1 ? "Último dia" : `Faltam ${daysLeft} dias`;
  return (
    <div className="bg-accent text-accent-foreground pt-[env(safe-area-inset-top)] text-xs font-medium">
      <p className="mx-auto flex max-w-lg items-center justify-center gap-1.5 px-4 py-1.5">
        <Clock className="size-3.5 shrink-0" aria-hidden />
        <span>{remaining} do seu teste grátis ·</span>
        <a
          href={checkoutUrl(email)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold underline underline-offset-2"
        >
          Assinar agora
        </a>
      </p>
    </div>
  );
}
