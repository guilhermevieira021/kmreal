import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LocalImportSheet } from "@/features/migration/local-import-sheet";
import { AccessGate } from "@/features/subscription/access-gate";
import { UpgradeProvider } from "@/features/subscription/upgrade-provider";
import { DataProvider } from "@/providers/data-provider";
import { getDb } from "@/server/db";
import { getSubscription } from "@/server/subscription";

/**
 * Área logada (protegida pelo middleware). Não há plano grátis: sem compra confirmada,
 * a conta vê só a tela de liberação. Decidido no servidor a cada navegação (lido do banco).
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = (await auth())?.user?.id;
  if (!userId) redirect("/login");

  const user = await getDb().user.findUnique({ where: { id: userId }, select: { email: true } });
  // Conta removida com sessão ainda válida: a tela de liberação oferece "Sair" (redirecionar daria laço).
  if (!user) return <AccessGate email="" status={null} />;

  const subscription = await getSubscription(userId);
  if (!subscription.isPro) return <AccessGate email={user.email} status={subscription.status} />;

  return (
    <DataProvider>
      <UpgradeProvider>
        {children}
        <LocalImportSheet />
      </UpgradeProvider>
    </DataProvider>
  );
}
