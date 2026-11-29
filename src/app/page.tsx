import type { Metadata } from "next";
import { SalesPage } from "@/features/landing/sales-page";
import { PRO_PERIOD_LABEL, PRO_PRICE_LABEL, TRIAL_DAYS } from "@/lib/subscription";

const title = "KmReal — saiba o lucro real de cada frete";
const description = `Calcule o lucro real por KM: combustível, pedágio, desgaste, manutenção e custos fixos. Teste grátis por ${TRIAL_DAYS} dias, sem cartão. Depois ${PRO_PRICE_LABEL}${PRO_PERIOD_LABEL}, sem fidelidade.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, type: "website", locale: "pt_BR", siteName: "KmReal" },
  twitter: { card: "summary", title, description },
};

/** Página de vendas (pública). Quem já está logado é levado ao app pelo middleware. */
export default function Home() {
  return <SalesPage />;
}
