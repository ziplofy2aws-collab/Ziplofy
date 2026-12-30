import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { OmnichannelInboxSections } from "@/components/OmnichannelInboxSections";

export const metadata: Metadata = {
  title: "Omnichannel Team Inbox | CODIIC",
  description: "Connect seven messaging channels, route conversations across your team, and manage follow-ups and customer context from your CODIIC inbox.",
};

export default function OmnichannelInboxPage() {
  return (
    <PageShell compactThroughTablet>
      <OmnichannelInboxSections />
    </PageShell>
  );
}
