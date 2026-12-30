import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { WebsiteStudioSections } from "@/components/WebsiteStudioSections";

export const metadata: Metadata = {
  title: "Website Builder | CODIIC",
  description:
    "Build a storefront or AI landing page, customise it with a visual editor, and connect website leads, orders, and bookings to your CODIIC workspace.",
};

export default function WebsiteBuilderPage() {
  return (
    <PageShell compactThroughTablet>
      <WebsiteStudioSections />
    </PageShell>
  );
}
