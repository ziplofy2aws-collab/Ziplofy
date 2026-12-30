import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { BookingSolution } from "@/components/BookingSolution";
import { educationSolution } from "@/data/booking-solutions";

export const metadata: Metadata = {
  title: "Education & Coaching Academies | CODIIC",
  description: educationSolution.description,
};

export default function EducationPage() {
  return (
    <PageShell compactThroughTablet>
      <BookingSolution content={educationSolution} />
    </PageShell>
  );
}
