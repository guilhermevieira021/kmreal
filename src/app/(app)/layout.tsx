import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LocalImportSheet } from "@/features/migration/local-import-sheet";
import { AccessGate } from "@/features/subscription/access-gate";
import { TrialBanner } from "@/features/subscription/trial-banner";
import { UpgradeProvider } from "@/features/subscription/upgrade-provider";
import { trialDaysLeft } from "@/lib/subscription";
import { DataProvider } from "@/providers/data-provider";
import { getDb } from "@/server/db";
import { getSubscription } from "@/server/subscription";
import { getUsageSummary } from "@/server/usage-summary";

/**
 * Área logada (protegida pelo middleware). Acesso = assinatura paga ou teste grátis em andamento.
 * Sem acesso, a conta vê só a tela de assinatura. Decidido no servidor a cada navegação (lido do banco).
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = (await auth())?.user?.id;
  if (!userId) redirect("/login");

  const user = await getDb().user.findUnique({ where: { id: userId }, select: { email: true } });
  // Conta removida com sessão ainda válida: a tela de liberação oferece "Sair" (redirecionar daria laço).
  if (!user) return <AccessGate email="" status={null} summary={null} />;

  const subscription = await getSubscription(userId);
  if (!subscription.isPro) {
    // Fim do teste: o paywall mostra o que a pessoa já lançou no app.
    const summary = subscription.status === "TRIAL" ? await getUsageSummary(userId) : null;
    return <AccessGate email={user.email} status={subscription.status} summary={summary} />;
  }

  return (
    <DataProvider>
      <UpgradeProvider>
        {subscription.trial && <TrialBanner daysLeft={trialDaysLeft(subscription.trialEndsAt)} email={user.email} />}
        {children}
        <LocalImportSheet />
      </UpgradeProvider>
    </DataProvider>
  );
}
