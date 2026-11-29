import type { Metadata } from "next";
import { SalesPage } from "@/features/landing/sales-page";
import { PRO_PERIOD_LABEL, PRO_PRICE_LABEL, TRIAL_DAYS } from "@/lib/subscription";

const title = "KmReal — saiba o lucro real de cada frete";
const description = `Calcule o lucro real por KM: combustível, pedágio, desgaste, manutenção e custos fixos. Teste grátis por ${TRIAL_DAYS} dias, sem cartão. Depois ${PRO_PRICE_LABEL}${PRO_PERIOD_LABEL}, sem fidelidade.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "pt_BR",
    siteName: "KmReal",
    // Prévia no WhatsApp/Facebook: print real do app + título (public/og.jpg, 1200×630)
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "KmReal: lucro real de cada frete" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
};

/** Página de vendas (pública). Quem já está logado é levado ao app pelo middleware. */
export default function Home() {
  return <SalesPage />;
}
