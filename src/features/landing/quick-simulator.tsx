"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Calculator, TrendingDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatCurrencyPerKm } from "@/lib/format";
import { trackCustomEvent } from "@/lib/pixel";
import { TRIAL_DAYS } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { EXAMPLE, SIMULATOR_AVERAGES } from "./content";

/** Aceita "3.000", "3000", "6,10", "6.10". */
function parseNumber(raw: string): number {
  const s = raw.trim().replace(/\s|R\$/g, "");
  if (!s) return NaN;
  if (s.includes(",")) return Number(s.replace(/\./g, "").replace(",", "."));
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ""));
  return Number(s);
}

const FIELDS = [
  { id: "freight", label: "Valor do frete (R$)", placeholder: EXAMPLE.freight.toLocaleString("pt-BR"), inputMode: "decimal" },
  { id: "km", label: "KM total da viagem", placeholder: EXAMPLE.km.toLocaleString("pt-BR"), inputMode: "numeric" },
  { id: "fuelPrice", label: "Preço do diesel (R$/l)", placeholder: "6,10", inputMode: "decimal" },
  { id: "kmPerLiter", label: "Consumo (km/l)", placeholder: "5", inputMode: "decimal" },
] as const;

type FieldId = (typeof FIELDS)[number]["id"];

interface Result {
  freight: number;
  km: number;
  fuel: number;
  headProfit: number;
  wear: number;
  fixed: number;
  realProfit: number;
}

/**
 * Mini calculadora da página de vendas: lucro "de cabeça" × estimativa do lucro real.
 * Desgaste e custos fixos usam médias por KM (não os custos do veículo da pessoa) — e diz isso.
 */
export function QuickSimulator() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const tracked = useRef(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const v = Object.fromEntries(FIELDS.map((f) => [f.id, parseNumber(String(data.get(f.id) ?? ""))])) as Record<FieldId, number>;
    if (FIELDS.some((f) => !Number.isFinite(v[f.id]) || v[f.id] <= 0)) {
      setError("Preencha os 4 campos com números maiores que zero.");
      setResult(null);
      return;
    }
    setError(null);
    const fuel = (v.km / v.kmPerLiter) * v.fuelPrice;
    const headProfit = v.freight - fuel;
    const wear = v.km * SIMULATOR_AVERAGES.wearPerKm;
    const fixed = v.km * SIMULATOR_AVERAGES.fixedPerKm;
    const next = { freight: v.freight, km: v.km, fuel, headProfit, wear, fixed, realProfit: headProfit - wear - fixed };
    setResult(next);
    if (!tracked.current) {
      tracked.current = true;
      trackCustomEvent("UsouSimulador", { frete: v.freight, km: v.km, lucro_real_estimado: Math.round(next.realProfit) });
    }
  }

  return (
    <div className="bg-card mx-auto max-w-xl rounded-[2rem] border p-5 shadow-xl sm:p-7">
      <p className="flex items-center gap-2 text-lg font-bold">
        <Calculator className="text-primary-strong size-5" /> Faça a conta do seu próximo frete
      </p>
      <p className="text-muted-foreground mt-1 text-sm">Leva 10 segundos. Veja quanto sobra de verdade.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 grid grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <label key={f.id} className="grid gap-1.5 text-sm font-medium">
            {f.label}
            <Input name={f.id} inputMode={f.inputMode} placeholder={`Ex.: ${f.placeholder}`} autoComplete="off" />
          </label>
        ))}
        {error && (
          <p role="alert" className="text-destructive col-span-2 text-sm font-medium">
            {error}
          </p>
        )}
        <button type="submit" className={cn(buttonVariants({ size: "lg" }), "col-span-2 font-bold tracking-wide")}>
          CALCULAR MEU LUCRO
        </button>
      </form>

      {result && (
        <div className="mt-6" aria-live="polite">
          <ul className="grid gap-2 text-sm tabular-nums">
            <li className="flex justify-between gap-3">
              <span>Frete</span>
              <span>{formatCurrency(result.freight)}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span>Diesel ({Math.round(result.km).toLocaleString("pt-BR")} km)</span>
              <span className="whitespace-nowrap">− {formatCurrency(result.fuel)}</span>
            </li>
            <li className="flex justify-between gap-3 border-t pt-2 font-semibold">
              <span>Lucro &ldquo;de cabeça&rdquo;</span>
              <span>{formatCurrency(result.headProfit)}</span>
            </li>
            <li className="text-warning flex justify-between gap-3 font-medium">
              <span className="flex items-center gap-1.5">
                <TrendingDown className="size-3.5" aria-hidden /> Desgaste do veículo*
              </span>
              <span className="whitespace-nowrap">− {formatCurrency(result.wear)}</span>
            </li>
            <li className="text-warning flex justify-between gap-3 font-medium">
              <span className="flex items-center gap-1.5">
                <TrendingDown className="size-3.5" aria-hidden /> Custos fixos*
              </span>
              <span className="whitespace-nowrap">− {formatCurrency(result.fixed)}</span>
            </li>
          </ul>
          <div
            className={cn(
              "mt-3 rounded-2xl p-4 text-center",
              result.realProfit >= 0 ? "bg-hero text-hero-foreground" : "bg-destructive text-white",
            )}
          >
            <p className="text-sm font-medium opacity-80">{result.realProfit >= 0 ? "Lucro real estimado" : "Prejuízo real estimado"}</p>
            <p className="text-3xl font-extrabold tabular-nums">{formatCurrency(result.realProfit)}</p>
            <p className="text-sm tabular-nums opacity-80">{formatCurrencyPerKm(result.realProfit / result.km)}</p>
          </div>
          {result.headProfit > 0 && (
            <p className="mt-3 text-center text-sm font-semibold text-balance">
              {formatCurrency(result.headProfit - result.realProfit)} que parecem lucro vão embora em desgaste e custos fixos.
            </p>
          )}
          <p className="text-muted-foreground mt-2 text-center text-xs text-pretty">
            *Estimativa com valores médios por KM: desgaste de pneu, óleo e freio {formatCurrencyPerKm(SIMULATOR_AVERAGES.wearPerKm)};
            seguro, IPVA e parcela {formatCurrencyPerKm(SIMULATOR_AVERAGES.fixedPerKm)}. Pedágio não incluído. O seu caminhão pode custar mais ou menos.
          </p>

          <div className="bg-accent text-accent-foreground mt-5 grid justify-items-center gap-3 rounded-2xl p-4 text-center">
            <p className="font-bold text-balance">Quer o cálculo exato com os custos do SEU caminhão?</p>
            <Link href="/cadastro" className={cn(buttonVariants({ size: "lg" }), "w-full font-bold tracking-wide sm:w-auto")}>
              TESTAR GRÁTIS POR {TRIAL_DAYS} DIAS <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
