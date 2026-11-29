/**
 * Textos da página de vendas (/). Edite aqui sem mexer no layout.
 *
 * PROVA SOCIAL — LEIA ANTES DE SUBIR CAMPANHA:
 * Os depoimentos abaixo começam VAZIOS de propósito. Coloque somente depoimentos reais, com
 * autorização da pessoa (nome, foto e print). Depoimento inventado é propaganda enganosa
 * (CDC art. 37, Código do CONAR) e as políticas de anúncio da Meta/Google reprovam e podem
 * bloquear a conta de anúncios. Enquanto a lista estiver vazia, a seção não aparece.
 *
 * Prints de WhatsApp/Instagram: salve em public/depoimentos/ e use `image: "/depoimentos/arquivo.jpg"`.
 */

export interface Testimonial {
  name: string;
  /** Ex.: "Caminhoneiro autônomo · Goiânia/GO" */
  role: string;
  quote: string;
  /** Foto da pessoa (opcional), em /public */
  photo?: string;
  /** Print da conversa/avaliação (opcional), em /public */
  image?: string;
  /** Resultado concreto que a pessoa relatou, ex.: "Recusou um frete que dava R$ 400 de prejuízo" */
  highlight?: string;
}

export const TESTIMONIALS: Testimonial[] = [
  // {
  //   name: "Nome Sobrenome",
  //   role: "Caminhoneiro autônomo · Cidade/UF",
  //   quote: "O que a pessoa disse, com as palavras dela.",
  //   highlight: "Resultado que ela contou",
  //   photo: "/depoimentos/nome.jpg",
  // },
];

/**
 * Números de prova social (ex.: { value: "1.200+", label: "motoristas usando" }).
 * Use apenas números reais e verificáveis. Vazio = faixa não aparece.
 */
export const PROOF_NUMBERS: { value: string; label: string }[] = [];

/** Garantia legal de arrependimento em compras online (CDC art. 49). Ajuste se a Cakto estiver com outro prazo. */
export const GUARANTEE_DAYS = 7;

/** WhatsApp de dúvidas (botão flutuante da página de vendas), já com a mensagem pronta. */
export const WHATSAPP_URL = `https://wa.me/5535998205377?text=${encodeURIComponent("Oi, vim pelo site do KmReal e tenho uma dúvida")}`;

/** Contato de suporte exibido no rodapé. NEXT_PUBLIC_SUPPORT_URL substitui o WhatsApp acima. */
export const SUPPORT_URL = process.env.NEXT_PUBLIC_SUPPORT_URL || WHATSAPP_URL;

/**
 * Exemplo ilustrativo do problema (não é caso de cliente): 1.200 km, diesel a R$ 6,10, 5 km/l.
 * Os números fecham: 3.000 − 1.464 − 180 = 1.356 · 1.356 − 420 − 540 = 396.
 */
export const EXAMPLE = {
  freight: 3000,
  km: 1200,
  fuel: 1464,
  tolls: 180,
  /** Pneus, óleo, freios… ≈ R$ 0,35/km */
  wear: 420,
  /** Seguro, IPVA, licenciamento, parcela, rastreador rateados ≈ R$ 0,45/km */
  fixed: 540,
};

/**
 * Médias por KM usadas na mini calculadora da página de vendas (estimativa, avisada na tela).
 * Mesmas taxas do EXEMPLO acima: 420 ÷ 1.200 km = R$ 0,35 · 540 ÷ 1.200 km = R$ 0,45.
 */
export const SIMULATOR_AVERAGES = { wearPerKm: 0.35, fixedPerKm: 0.45 };

export const FAQ: { q: string; a: string }[] = [
  {
    q: "Como funciona o teste grátis?",
    a: "Você cria a conta só com e-mail e senha, sem cartão, e usa o KmReal completo por 7 dias. No fim do teste, se quiser continuar, assina por R$ 37,90/mês. Se não assinar, não é cobrado nada, e seus dados ficam guardados caso você volte.",
  },
  {
    q: "Como funciona a cobrança depois do teste? Tem fidelidade?",
    a: "É uma assinatura de R$ 37,90 por mês, renovada automaticamente. Não tem fidelidade: você cancela quando quiser e continua usando até o fim do mês já pago.",
  },
  {
    q: "Como eu assino?",
    a: "Dentro do app, ou no link “Já quero assinar” desta página. Use no pagamento o mesmo e-mail da sua conta: a assinatura cai na hora, sem perder nada do que você lançou. Pix e cartão liberam em poucos minutos. Assinou antes de criar a conta? Crie a conta com o e-mail da compra.",
  },
  {
    q: "Funciona no celular? Preciso instalar alguma coisa?",
    a: "Funciona direto no navegador do celular e pode ser adicionado à tela inicial como um aplicativo. Não ocupa espaço como os apps da loja.",
  },
  {
    q: "Serve para o meu veículo?",
    a: "Serve para caminhão, carreta, truck, toco, VUC, van e utilitário — diesel, gasolina, etanol ou GNV. Você pode cadastrar mais de um veículo e comparar qual dá mais lucro.",
  },
  {
    q: "Funciona para frete fechado e para frete por KM?",
    a: "Sim. Você lança a viagem com o valor fechado ou com o valor combinado por KM, e o app calcula o resto.",
  },
  {
    q: "Precisa de internet?",
    a: "Precisa de internet para salvar e sincronizar. Seus dados ficam guardados na sua conta e aparecem em qualquer aparelho em que você entrar.",
  },
  {
    q: "E se eu não gostar?",
    a: `No teste grátis você não paga nada: é só não assinar. E se assinar e se arrepender, tem ${GUARANTEE_DAYS} dias de garantia para pedir o reembolso e receber o valor de volta.`,
  },
];
