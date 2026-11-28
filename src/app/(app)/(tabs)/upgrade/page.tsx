import type { Metadata } from "next";
import { UpgradeView } from "@/features/subscription/upgrade-view";

export const metadata: Metadata = { title: "Meu acesso" };

export default function UpgradePage() {
  return <UpgradeView />;
}
