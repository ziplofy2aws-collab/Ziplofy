import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { SalesTrackerSections } from "@/components/SalesTrackerSections";

export const metadata: Metadata = {
  title: "Sales & Profit Tracker | CODIIC",
  description: "Preview CODIIC’s commerce dashboard for sales, SKU margins, return costs, and marketing spend across your store and messaging channels.",
};

export default function SalesTrackerPage() {
  return (
    <PageShell compactThroughTablet>
      <SalesTrackerSections />
    </PageShell>
  );
}
