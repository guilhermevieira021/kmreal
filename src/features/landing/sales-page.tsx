import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Check,
  ChevronDown,
  FileText,
  Fuel,
  Gauge,
  HeartPulse,
  Medal,
  ShieldCheck,
  Smartphone,
  TrendingDown,
  Truck,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { formatCurrency, formatCurrencyPerKm } from "@/lib/format";
import { PRO_PERIOD_LABEL, PRO_PRICE_LABEL, TRIAL_DAYS } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { EXAMPLE, FAQ, GUARANTEE_DAYS, PROOF_NUMBERS, SUPPORT_URL, TESTIMONIALS } from "./content";
import { MetaPixel } from "./meta-pixel";
import { AppScreens } from "./app-screens";
import { QuickSimulator } from "./quick-simulator";
import { CheckoutLink } from "./tracking";
import { WhatsAppButton } from "./whatsapp-button";

const ctaClass = cn(
  buttonVariants({ size: "lg" }),
  "h-auto min-h-14 w-full px-6 py-4 text-base font-bold tracking-wide whitespace-normal shadow-lg sm:w-auto",
);

const TRIAL_CTA = `TESTAR GRÁTIS POR ${TRIAL_DAYS} DIAS`;
const TRIAL_NOTE = `Sem cartão · Depois ${PRO_PRICE_LABEL}${PRO_PERIOD_LABEL} · Cancele quando quiser`;

/** Botão principal (teste grátis → /cadastro) + link secundário para assinar direto na Cakto. */
function Cta({ label = TRIAL_CTA, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("grid justify-items-center gap-2", className)}>
      <Link href="/cadastro" className={ctaClass}>
        {label} <ArrowRight className="size-5" aria-hidden />
      </Link>
      <p className="text-muted-foreground text-center text-xs font-medium text-balance">{TRIAL_NOTE}</p>
      <CheckoutLink className="text-primary-strong mt-1 text-sm font-semibold underline underline-offset-4">
        Já quero assinar
      </CheckoutLink>
    </div>
  );
}

function SectionTitle({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && <p className="text-primary-strong text-sm font-bold tracking-wide uppercase">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h2>
      {description && <p className="text-muted-foreground mt-3 text-pretty">{description}</p>}
    </div>
  );
}

/** Prévia do app (ilustrativa) com o mesmo exemplo da seção do problema. */
function AppPreview() {
  const operational = EXAMPLE.freight - EXAMPLE.fuel - EXAMPLE.tolls;
  const real = operational - EXAMPLE.wear - EXAMPLE.fixed;
  return (
    <div className="bg-card mx-auto w-full max-w-sm rounded-[2rem] border p-3 shadow-2xl" aria-label="Prévia do aplicativo (exemplo)">
      <div className="bg-hero text-hero-foreground rounded-3xl p-5">
        <p className="text-sm font-medium opacity-80">Lucro real da viagem</p>
        <p className="mt-1 text-4xl font-bold tabular-nums">{formatCurrency(real)}</p>
        <p className="mt-2 text-sm tabular-nums opacity-80">
          {formatCurrencyPerKm(real / EXAMPLE.km)} · {EXAMPLE.km.toLocaleString("pt-BR")} km
        </p>
      </div>
      <ul className="mt-3 grid gap-2 px-1 pb-1 text-sm">
        {[
          ["Frete", EXAMPLE.freight, false],
          ["Combustível", -EXAMPLE.fuel, false],
          ["Pedágios", -EXAMPLE.tolls, false],
          ["Desgaste do veículo", -EXAMPLE.wear, true],
          ["Custos fixos do mês", -EXAMPLE.fixed, true],
        ].map(([label, value, hidden]) => (
          <li key={String(label)} className="flex items-center justify-between gap-2">
            <span className={cn("flex items-center gap-1.5", hidden && "text-warning font-semibold")}>
              {hidden && <TrendingDown className="size-3.5" aria-hidden />}
              {label}
            </span>
            <span className={cn("tabular-nums", Number(value) < 0 && "text-destructive")}>{formatCurrency(Number(value))}</span>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-2 text-center text-[11px]">Exemplo ilustrativo</p>
    </div>
  );
}

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Gauge, title: "Custo real por KM", text: "Quanto cada quilômetro custa de verdade, com combustível, desgaste, manutenção e custos fixos." },
  { icon: Calculator, title: "Simulador de frete", text: "Antes de aceitar a carga, coloque o valor e os KM e veja se dá lucro ou prejuízo." },
  { icon: HeartPulse, title: "Saúde financeira", text: "Lucro do mês, tendência, para onde vai o dinheiro e alertas quando a margem cai." },
  { icon: Wrench, title: "Manutenção e desgaste", text: "Pneus, óleo, freios e revisões: o app avisa quando está chegando a hora e quanto isso pesa por KM." },
  { icon: Medal, title: "Ranking de veículos", text: "Tem mais de um veículo? Veja qual dá mais lucro e qual está comendo seu dinheiro." },
  { icon: FileText, title: "Relatórios em PDF", text: "Relatório de viagens e lucratividade pronto para guardar, mostrar ao contador ou negociar frete." },
];

const AUDIENCE = [
  "Caminhoneiro autônomo",
  "Agregado e motorista de transportadora",
  "Pequeno frotista (2 a 10 veículos)",
  "Motorista de van, VUC e utilitário",
];

export function SalesPage() {
  const operational = EXAMPLE.freight - EXAMPLE.fuel - EXAMPLE.tolls;
  const real = operational - EXAMPLE.wear - EXAMPLE.fixed;

  return (
    <div className="bg-background min-h-dvh">
      <MetaPixel />

      {/* Topo */}
      <header className="bg-background/85 sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 pt-[env(safe-area-inset-top)]">
          <Logo />
          <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Entrar
          </Link>
        </div>
      </header>

      <main className="pb-28 sm:pb-0">
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 pt-10 pb-14 lg:grid-cols-[1.15fr_1fr] lg:pt-16">
          <div className="text-center lg:text-left">
            <p className="bg-accent text-accent-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
              <Truck className="size-3.5" /> Para quem vive de frete
            </p>
            <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
              Você sabe quanto <span className="text-primary-strong">realmente sobra</span> de cada frete?
            </h1>
            <p className="text-muted-foreground mt-4 text-lg text-pretty">
              O KmReal calcula o <strong className="text-foreground">lucro real por KM</strong> — combustível, pedágio, desgaste,
              manutenção e custos fixos — e mostra na hora se a viagem vale a pena. Direto no celular.
            </p>
            <Cta className="mt-7 lg:justify-items-start" />
          </div>
          <AppPreview />
        </section>

        {/* Mini calculadora */}
        <section id="simulador" className="scroll-mt-16 px-4 pb-14">
          <QuickSimulator />
        </section>

        {/* Prints reais */}
        <section className="bg-card border-y">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <SectionTitle eyebrow="Veja o app por dentro" title="Tudo o que importa, na palma da mão" />
            <div className="mt-10">
              <AppScreens />
            </div>
          </div>
        </section>

        {PROOF_NUMBERS.length > 0 && (
          <section className="border-y bg-card">
            <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-4">
              {PROOF_NUMBERS.map((n) => (
                <div key={n.label} className="text-center">
                  <dt className="text-muted-foreground text-sm">{n.label}</dt>
                  <dd className="text-2xl font-extrabold tabular-nums">{n.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Problema */}
        <section className="bg-hero text-hero-foreground">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold tracking-wide uppercase opacity-80">O problema</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                O frete parece bom. Até você fazer a conta certa.
              </h2>
              <p className="mt-3 opacity-80">
                A maioria faz a conta de cabeça: frete menos diesel e pedágio. O que fica de fora — pneu, óleo, freio, seguro,
                IPVA, parcela — não aparece na hora, mas sai do seu bolso do mesmo jeito.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/10 p-5">
                <p className="flex items-center gap-2 font-semibold">
                  <X className="size-5" /> A conta de cabeça
                </p>
                <ul className="mt-4 grid gap-2 text-sm tabular-nums">
                  <li className="flex justify-between"><span>Frete ({EXAMPLE.km.toLocaleString("pt-BR")} km)</span><span>{formatCurrency(EXAMPLE.freight)}</span></li>
                  <li className="flex justify-between"><span>Diesel</span><span>− {formatCurrency(EXAMPLE.fuel)}</span></li>
                  <li className="flex justify-between"><span>Pedágios</span><span>− {formatCurrency(EXAMPLE.tolls)}</span></li>
                </ul>
                <p className="mt-4 flex justify-between border-t border-white/20 pt-3 text-lg font-bold tabular-nums">
                  <span>&ldquo;Lucro&rdquo;</span><span>{formatCurrency(operational)}</span>
                </p>
              </div>
              <div className="rounded-3xl bg-white p-5 text-neutral-900 shadow-xl">
                <p className="flex items-center gap-2 font-semibold text-emerald-700">
                  <Check className="size-5" strokeWidth={3} /> A conta do KmReal
                </p>
                <ul className="mt-4 grid gap-2 text-sm tabular-nums">
                  <li className="flex justify-between"><span>Sobra da conta de cabeça</span><span>{formatCurrency(operational)}</span></li>
                  <li className="flex justify-between text-red-600"><span>Desgaste (pneu, óleo, freio)</span><span>− {formatCurrency(EXAMPLE.wear)}</span></li>
                  <li className="flex justify-between text-red-600"><span>Custos fixos (seguro, IPVA, parcela)</span><span>− {formatCurrency(EXAMPLE.fixed)}</span></li>
                </ul>
                <p className="mt-4 flex justify-between border-t pt-3 text-lg font-bold tabular-nums">
                  <span>Lucro real</span><span className="text-emerald-700">{formatCurrency(real)}</span>
                </p>
              </div>
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-center text-lg font-semibold text-balance">
              No exemplo, {formatCurrency(operational - real)} que você achava que era lucro iam embora sem você ver.
            </p>
            <p className="mt-2 text-center text-xs opacity-60">
              Exemplo ilustrativo: {EXAMPLE.km.toLocaleString("pt-BR")} km, diesel a R$ 6,10, 5 km/l. Seus números serão os do seu veículo.
            </p>
          </div>
        </section>

        {/* Como funciona */}
        <section className="mx-auto max-w-5xl px-4 py-14">
          <SectionTitle eyebrow="Como funciona" title="Em 3 passos você para de trabalhar no escuro" />
          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Truck, title: "Cadastre seu veículo", text: "Consumo, custos fixos e itens de desgaste. Leva poucos minutos e é feito uma vez." },
              { icon: Fuel, title: "Lance a viagem", text: "Frete (fechado ou por KM), quilometragem, diesel e pedágio. Em menos de 1 minuto." },
              { icon: BadgeCheck, title: "Veja o lucro real", text: "Lucro por KM, margem e se o frete valeu a pena. Use o simulador antes de aceitar o próximo." },
            ].map((step, i) => (
              <li key={step.title} className="bg-card rounded-3xl border p-5 shadow-xs">
                <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-xl text-lg font-bold">
                  {i + 1}
                </span>
                <p className="mt-4 flex items-center gap-2 font-semibold">
                  <step.icon className="text-primary-strong size-5" /> {step.title}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Recursos */}
        <section className="bg-card border-y">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <SectionTitle
              eyebrow="Tudo incluso"
              title="Um app feito para a realidade da estrada"
              description="Sem planilha, sem caderno, sem conta de cabeça. Tudo no celular."
            />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="bg-background rounded-3xl border p-5">
                  <span className="bg-accent text-accent-foreground flex size-11 items-center justify-center rounded-xl">
                    <f.icon className="size-5" />
                  </span>
                  <p className="mt-4 font-semibold">{f.title}</p>
                  <p className="text-muted-foreground mt-1 text-sm">{f.text}</p>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mt-8 flex items-center justify-center gap-2 text-center text-sm">
              <Smartphone className="size-4 shrink-0" /> Funciona no navegador e pode ser instalado na tela inicial do celular.
            </p>
          </div>
        </section>

        {/* Prova social (só com depoimentos reais em content.ts) */}
        {TESTIMONIALS.length > 0 && (
          <section className="mx-auto max-w-5xl px-4 py-14">
            <SectionTitle eyebrow="Quem usa, aprova" title="O que os motoristas estão dizendo" />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <li key={t.name} className="bg-card flex flex-col rounded-3xl border p-5 shadow-xs">
                  {t.highlight && (
                    <p className="bg-accent text-accent-foreground mb-3 self-start rounded-full px-3 py-1 text-xs font-bold">
                      {t.highlight}
                    </p>
                  )}
                  {t.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.image} alt={`Mensagem de ${t.name}`} loading="lazy" className="mb-3 w-full rounded-2xl border" />
                  )}
                  <blockquote className="flex-1 text-[15px]">&ldquo;{t.quote}&rdquo;</blockquote>
                  <footer className="mt-4 flex items-center gap-3">
                    {t.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.photo} alt="" loading="lazy" className="size-10 rounded-full object-cover" />
                    ) : (
                      <span className="bg-muted flex size-10 items-center justify-center rounded-full text-sm font-bold">
                        {t.name.slice(0, 1)}
                      </span>
                    )}
                    <span>
                      <span className="block text-sm font-semibold">{t.name}</span>
                      <span className="text-muted-foreground block text-xs">{t.role}</span>
                    </span>
                  </footer>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Para quem é */}
        <section className="mx-auto max-w-5xl px-4 py-14">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <SectionTitle eyebrow="Para quem é" title="Se você dirige para ganhar dinheiro, o KmReal é para você" />
            </div>
            <ul className="grid gap-3">
              {AUDIENCE.map((a) => (
                <li key={a} className="bg-card flex items-center gap-3 rounded-2xl border p-4 font-medium shadow-xs">
                  <span className="bg-primary text-primary-foreground flex size-6 shrink-0 items-center justify-center rounded-full">
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Oferta */}
        <section id="oferta" className="scroll-mt-16 px-4 pb-14">
          <div className="bg-card mx-auto max-w-xl rounded-[2rem] border-2 border-primary p-6 text-center shadow-2xl sm:p-8">
            <p className="text-primary-strong text-sm font-bold tracking-wide uppercase">Acesso completo ao KmReal</p>
            <p className="mt-4 text-4xl font-extrabold tracking-tight">{TRIAL_DAYS} dias grátis</p>
            <p className="text-muted-foreground mt-1 font-medium">sem cartão de crédito</p>
            <p className="mt-4">
              <span className="text-muted-foreground font-semibold">depois, </span>
              <span className="text-3xl font-extrabold tracking-tight tabular-nums">{PRO_PRICE_LABEL}</span>
              <span className="text-muted-foreground text-lg font-bold">{PRO_PERIOD_LABEL}</span>
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              Sem fidelidade. Um único frete mal calculado custa mais do que um mês de KmReal.
            </p>
            <ul className="mx-auto mt-6 grid max-w-sm gap-2.5 text-left">
              {[
                `${TRIAL_DAYS} dias com tudo liberado, sem cartão`,
                "Custo e lucro real por KM",
                "Simulador de frete antes de aceitar a carga",
                "Saúde financeira, alertas e ranking de veículos",
                "Manutenção, desgaste e relatórios em PDF",
                "Sem fidelidade: cancele quando quiser",
                "Atualizações incluídas",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[15px]">
                  <span className="bg-primary text-primary-foreground mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Cta className="mt-8" />
            <p className="text-muted-foreground mt-4 text-xs">
              Crie a conta com e-mail e senha e use tudo por {TRIAL_DAYS} dias. Gostou? Assine dentro do app. Não gostou? Não
              paga nada.
            </p>
          </div>
        </section>

        {/* Garantia */}
        <section className="mx-auto max-w-3xl px-4 pb-14">
          <div className="bg-accent text-accent-foreground flex flex-col items-center gap-4 rounded-3xl p-6 text-center sm:flex-row sm:text-left">
            <ShieldCheck className="size-14 shrink-0" />
            <div>
              <p className="text-lg font-bold">Teste antes, pague depois</p>
              <p className="mt-1 text-sm">
                Use o KmReal {TRIAL_DAYS} dias de graça com as suas viagens. E se assinar e se arrepender, você ainda tem{" "}
                {GUARANTEE_DAYS} dias de garantia: devolvemos 100% do valor. O risco é todo nosso.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-card border-y">
          <div className="mx-auto max-w-3xl px-4 py-14">
            <SectionTitle eyebrow="Dúvidas" title="Perguntas frequentes" />
            <div className="mt-8 divide-y rounded-2xl border">
              {FAQ.map((item) => (
                <details key={item.q} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {item.q}
                    <ChevronDown className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="text-muted-foreground mt-2 text-sm">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            Pare de descobrir o prejuízo no fim do mês.
          </h2>
          <p className="text-muted-foreground mt-3">Saiba o lucro real de cada viagem a partir de hoje.</p>
          <Cta className="mt-8" />
        </section>
      </main>

      <footer className="text-muted-foreground border-t px-4 py-8 pb-32 text-center text-xs sm:pb-8">
        <p>KmReal · Lucro real para quem vive de frete</p>
        <p className="mt-2 flex justify-center gap-4">
          <Link href="/login" className="hover:underline">Entrar</Link>
          <Link href="/cadastro" className="hover:underline">Teste grátis</Link>
          {SUPPORT_URL && (
            <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="hover:underline">Suporte</a>
          )}
        </p>
      </footer>

      <WhatsAppButton />

      {/* CTA fixo no celular */}
      <div className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
        <Link href="/cadastro" className={cn(buttonVariants({ size: "lg" }), "w-full font-bold")}>
          {TRIAL_CTA}
        </Link>
        <p className="text-muted-foreground mt-1 text-center text-[11px] font-medium">{TRIAL_NOTE}</p>
      </div>
    </div>
  );
}
