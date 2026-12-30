import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { BookingSolution } from "@/components/BookingSolution";
import { hospitalitySolution } from "@/data/booking-solutions";

export const metadata: Metadata = {
  title: "Hospitality, Salons & Cafes | CODIIC",
  description: hospitalitySolution.description,
};

export default function HospitalityPage() {
  return (
    <PageShell compactThroughTablet>
      <BookingSolution content={hospitalitySolution} />
    </PageShell>
  );
}
