import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { AgencySections } from "@/components/AgencySections";

export const metadata: Metadata = {
  title: "Creative & Marketing Agencies | CODIIC",
  description: "Build your agency portfolio, qualify incoming briefs, book discovery calls, and follow up on proposals in CODIIC.",
};

export default function AgenciesPage() {
  return (
    <PageShell compactThroughTablet>
      <AgencySections />
    </PageShell>
  );
}
