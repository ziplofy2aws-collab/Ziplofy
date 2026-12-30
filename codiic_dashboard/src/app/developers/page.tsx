import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { DeveloperPortalSections } from "@/components/DeveloperPortalSections";

export const metadata: Metadata = {
  title: "API & Developers | CODIIC",
  description: "Explore the CODIIC REST API v1 integration preview, copy cURL, Node.js, and Python samples, and learn how to configure signed webhooks.",
  alternates: { canonical: "/developers" },
};

export default function DevelopersPage() {
  return (
    <PageShell compactThroughTablet>
      <DeveloperPortalSections />
    </PageShell>
  );
}
