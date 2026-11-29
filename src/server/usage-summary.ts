import "server-only";
import { buildCostRates, summarizeReal } from "@/lib/calculations/real-cost";
import { maintenances, trips, vehicles } from "./repositories";

export interface UsageSummary {
  trips: number;
  vehicles: number;
  km: number;
  /** Lucro real somado de todas as viagens (com desgaste, manutenção e custos fixos) */
  realProfit: number;
}

/** O que a pessoa já lançou: mostrado no fim do teste grátis ("você registrou X viagens..."). */
export async function getUsageSummary(userId: string): Promise<UsageSummary> {
  const [v, t, m] = await Promise.all([vehicles.list(userId), trips.list(userId), maintenances.list(userId)]);
  if (!t.length) return { trips: 0, vehicles: v.length, km: 0, realProfit: 0 };
  const summary = summarizeReal(t, buildCostRates(v, t, m));
  return { trips: t.length, vehicles: v.length, km: summary.km, realProfit: summary.realProfit };
}
