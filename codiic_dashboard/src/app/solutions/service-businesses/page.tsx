import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ServiceBusinessSections } from "@/components/ServiceBusinessSections";

export const metadata: Metadata = {
  title: "Service Businesses & Consultants | CODIIC",
  description:
    "Build a service website that captures inquiries, books appointments, and follows up on WhatsApp with a connected calendar and CRM.",
};

export default function ServiceBusinessesPage() {
  return (
    <PageShell compactThroughTablet>
      <ServiceBusinessSections />
    </PageShell>
  );
}
