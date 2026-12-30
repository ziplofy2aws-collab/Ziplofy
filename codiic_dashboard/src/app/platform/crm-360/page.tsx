import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { Crm360Sections } from "@/components/Crm360Sections";

export const metadata: Metadata = {
  title: "CRM 360 & Visual Pipeline | CODIIC",
  description: "Capture leads, manage deals on a visual pipeline, and connect customer conversations, orders and appointments in one CODIIC workspace.",
};

export default function Crm360Page() {
  return (
    <PageShell compactThroughTablet>
      <Crm360Sections />
    </PageShell>
  );
}
