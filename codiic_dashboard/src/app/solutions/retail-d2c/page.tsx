import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { RetailD2CSections } from "@/components/RetailD2CSections";

export const metadata: Metadata = {
  title: "Retail & D2C eCommerce | CODIIC",
  description:
    "Launch your online store and connect checkout, WhatsApp, Instagram, and CRM 360 to follow up on abandoned carts, order updates, and repeat purchases.",
};

export default function RetailD2CPage() {
  return (
    <PageShell compactThroughTablet>
      <RetailD2CSections />
    </PageShell>
  );
}
