import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { VoiceAgentSections } from "@/components/VoiceAgentSections";

export const metadata: Metadata = {
  title: "AI Voice Agents & Bulk AI Calls | CODIIC",
  description: "Preview CODIIC AI Voice Agents for lead qualification, COD order verification, and appointment booking. Explore the planned inbound and outbound workflows.",
  alternates: { canonical: "/platform/bulk-ai-calls" },
};

export default function BulkAICallsPage() {
  return (
    <PageShell compactThroughTablet>
      <VoiceAgentSections />
    </PageShell>
  );
}
