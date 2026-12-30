import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { AdIntelligenceSections } from "@/components/AdIntelligenceSections";

export const metadata: Metadata = {
  title: "Ad & Product Intelligence | CODIIC",
  description: "Preview creative discovery, product saturation signals, and Meta ad funnel breakdowns, then see how to build your own campaign in CODIIC.",
  alternates: { canonical: "/platform/ad-product-library" },
};

export default function AdProductLibraryPage() {
  return (
    <PageShell compactThroughTablet>
      <AdIntelligenceSections />
    </PageShell>
  );
}
