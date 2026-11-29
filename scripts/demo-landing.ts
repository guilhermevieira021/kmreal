/**
 * Conta de demonstração para os PRINTS da página de vendas: um caminhoneiro com uma carreta,
 * custos e fretes realistas (diesel R$ 6,10, 2,6 km/l, frete entre ~R$ 3,70 e R$ 7,30/km).
 * Recria só esta conta. Rode no banco LOCAL, nunca em produção:
 *
 *   npx tsx scripts/demo-landing.ts
 *
 * Depois, entre com demo-landing@kmreal.app / kmreal123 e tire os prints em formato de celular.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { resolveDirectUrl } from "../src/lib/database-url";

export const LANDING_DEMO = { email: "demo-landing@kmreal.app", password: "kmreal123" };

const DAY = 86_400_000;
const isoDaysAgo = (days: number) => new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()) - days * DAY);

/** [dias atrás, km, R$/km do frete, pedágio, outros (chapa, alimentação, lona)] */
const TRIPS: [number, number, number, number, number][] = [
  [1, 1180, 6.5, 486, 220],
  [4, 960, 7.0, 402, 180],
  [7, 1420, 6.0, 610, 260],
  [10, 780, 7.3, 318, 150],
  [13, 1310, 3.7, 540, 240],
  [16, 1050, 6.7, 455, 200],
  [19, 890, 6.2, 372, 160],
  [23, 1530, 5.7, 640, 280],
  [26, 1120, 6.9, 470, 210],
  [29, 720, 7.1, 296, 140],
  [33, 1260, 6.3, 520, 230],
  [36, 980, 4.2, 410, 190],
  [39, 1390, 6.6, 580, 250],
  [43, 1040, 6.1, 436, 200],
  [46, 860, 6.8, 350, 160],
  [50, 1470, 5.9, 612, 270],
  [53, 1150, 6.4, 478, 210],
  [57, 930, 7.0, 384, 170],
];

const FUEL_PRICE = 6.1;
const KM_PER_LITER = 2.6;

async function main() {
  const url = resolveDirectUrl()?.value;
  if (!url) throw new Error("Defina DATABASE_URL (veja .env.example)");
  if (process.env.VERCEL || /neon|supabase|vercel/i.test(url)) throw new Error("Rode só no banco local.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  try {
    await db.user.deleteMany({ where: { email: LANDING_DEMO.email } });
    const user = await db.user.create({
      data: {
        name: "Carlos Almeida",
        email: LANDING_DEMO.email,
        passwordHash: await bcrypt.hash(LANDING_DEMO.password, 11),
        goal: { create: { monthlyProfitTarget: 15000 } },
        plan: "PRO",
        subscriptionStatus: "ACTIVE",
        subscriptionStartedAt: new Date(),
        subscriptionExpiresAt: new Date(Date.now() + 365 * DAY),
      },
    });

    const vehicle = await db.vehicle.create({
      data: {
        userId: user.id,
        name: "Carreta Graneleira",
        model: "Cavalo 6x2 + carreta 3 eixos",
        fuelType: "diesel_s10",
        kmPerLiter: KM_PER_LITER,
        estimatedMonthlyKm: 12000,
        odometerKm: 612_400,
        odometerDate: isoDaysAgo(1),
        fixedCost: {
          create: {
            insuranceAnnual: 18_000,
            insuranceExpiresOn: isoDaysAgo(-140),
            ipvaAnnual: 6_200,
            licensingAnnual: 320,
            financingMonthly: 6_500,
            trackerMonthly: 180,
            phoneMonthly: 80,
          },
        },
        wearItems: {
          create: [
            { type: "tires", label: "Pneus (22)", cost: 52_800, lifespanKm: 120_000 },
            { type: "oil", label: "Óleo e filtros", cost: 1_800, lifespanKm: 20_000 },
            { type: "brakes", label: "Freios", cost: 4_200, lifespanKm: 80_000 },
            { type: "service", label: "Revisão", cost: 3_000, lifespanKm: 40_000 },
            { type: "clutch", label: "Embreagem", cost: 6_500, lifespanKm: 250_000 },
          ],
        },
      },
    });

    await db.trip.createMany({
      data: TRIPS.map(([daysAgo, km, perKm, tolls, other]) => {
        const liters = Math.round((km / KM_PER_LITER) * 10) / 10;
        const fixedPrice = daysAgo % 3 !== 0;
        return {
          userId: user.id,
          vehicleId: vehicle.id,
          date: isoDaysAgo(daysAgo),
          freightRevenue: Math.round(km * perKm),
          paymentType: fixedPrice ? ("fixed" as const) : ("per_km" as const),
          pricePerKm: fixedPrice ? null : perKm,
          km,
          fuelLiters: liters,
          fuelPricePerLiter: FUEL_PRICE,
          tolls,
          helperPayment: 0,
          otherCosts: other,
        };
      }),
    });

    await db.maintenance.createMany({
      data: [
        { userId: user.id, vehicleId: vehicle.id, type: "oil", description: "Troca de óleo e filtros", status: "done", date: isoDaysAgo(20), odometerKm: 600_100, cost: 1_800 },
        { userId: user.id, vehicleId: vehicle.id, type: "tires", description: "Recapagem de 4 pneus", status: "done", date: isoDaysAgo(48), odometerKm: 588_900, cost: 3_600 },
        { userId: user.id, vehicleId: vehicle.id, type: "service", description: "Revisão dos 615 mil", status: "planned", date: isoDaysAgo(-10), odometerKm: 615_000, cost: 3_000 },
      ],
    });

    console.log(`Conta pronta: ${LANDING_DEMO.email} / ${LANDING_DEMO.password} (${TRIPS.length} viagens)`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
