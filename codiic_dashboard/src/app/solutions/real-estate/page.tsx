import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { RealEstateSections } from "@/components/RealEstateSections";

export const metadata: Metadata = {
  title: "Real Estate Websites & Site-Visit Automation | CODIIC",
  description:
    "Showcase property listings, share brochures on WhatsApp, qualify buyer leads, and schedule site visits with CODIIC CRM 360.",
};

export default function RealEstatePage() {
  return (
    <PageShell compactThroughTablet>
      <RealEstateSections />
    </PageShell>
  );
}
