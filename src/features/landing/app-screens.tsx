import Image from "next/image";

/** Prints reais do app (conta de demonstração: scripts/demo-landing.ts), 390×844 a 2x. */
const SCREENS = [
  { src: "/app/viagem.webp", title: "Lucro real de cada viagem", text: "Frete, diesel, pedágio, desgaste e custos fixos na mesma conta." },
  { src: "/app/simulador.webp", title: "Simulador antes de aceitar", text: "O app avisa quando o frete só paga o diesel e dá prejuízo." },
  { src: "/app/saude.webp", title: "Saúde financeira do mês", text: "Quanto seu caminhão custa por KM e quanto sobra de verdade." },
];

function PhoneFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mx-auto w-[240px] rounded-[2.4rem] bg-neutral-900 p-2.5 shadow-2xl ring-1 ring-black/10 sm:w-[250px]">
      <div className="overflow-hidden rounded-[1.9rem] bg-white">
        <Image src={src} alt={alt} width={780} height={1688} sizes="250px" className="h-auto w-full" />
      </div>
    </div>
  );
}

/** "Veja o app por dentro": no celular, carrossel com rolagem lateral; no computador, 3 colunas. */
export function AppScreens() {
  return (
    <div>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
        {SCREENS.map((s) => (
          <li key={s.src} className="w-[78%] shrink-0 snap-center text-center sm:w-[300px] lg:w-auto">
            <PhoneFrame src={s.src} alt={`Tela do KmReal: ${s.title}`} />
            <p className="mt-5 font-semibold">{s.title}</p>
            <p className="text-muted-foreground mx-auto mt-1 max-w-[260px] text-sm">{s.text}</p>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-4 text-center text-xs">Telas reais do app, com dados de demonstração.</p>
    </div>
  );
}
