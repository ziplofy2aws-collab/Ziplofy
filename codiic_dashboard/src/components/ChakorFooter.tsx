"use client";

import React from "react";
import Image from "next/image";
import HalftoneWordmarkFooter, {
  type FooterColumn,
} from "@/components/ui/halftone-wordmark-footer";

/* ─── Brand icons (lucide removed them) — stroke-style, 24×24 ──────────────── */
const brandIcon = (children: React.ReactNode) => {
  const Icon = ({ className }: { className?: string }) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
  Icon.displayName = "BrandIcon";
  return Icon;
};

const InstagramIcon = brandIcon(
  <>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </>
);

const LinkedinIcon = brandIcon(
  <>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </>
);

const FacebookIcon = brandIcon(
  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
);

const XIcon = brandIcon(
  <>
    <path d="M4 4l7.5 9.5L4.5 20h2.6l5.6-5.2L16.8 20H20l-7.8-9.9L19.3 4h-2.6l-5 4.7L8.2 4H4z" />
  </>
);

const YoutubeIcon = brandIcon(
  <>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </>
);

const SOCIALS = [
  { label: "CODIIC on Instagram", href: "#", Icon: InstagramIcon },
  { label: "CODIIC on LinkedIn", href: "#", Icon: LinkedinIcon },
  { label: "CODIIC on Facebook", href: "#", Icon: FacebookIcon },
  { label: "CODIIC on X", href: "#", Icon: XIcon },
  { label: "CODIIC on YouTube", href: "#", Icon: YoutubeIcon },
];

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Platform Tools",
    links: [
      { label: "Website Builder", href: "/platform/website-builder" },
      { label: "CRM 360", href: "/platform/crm-360" },
      { label: "Omnichannel Inbox", href: "/platform/omnichannel-inbox" },
      { label: "Bulk AI Calls", href: "/platform/bulk-ai-calls" },
      { label: "Ad & Product Library", href: "/platform/ad-product-library" },
      { label: "Sales Tracker", href: "/platform/sales-tracker" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Retail & D2C", href: "/solutions/retail-d2c" },
      { label: "Real Estate", href: "/solutions/real-estate" },
      { label: "Service Businesses", href: "/solutions/service-businesses" },
      { label: "Agencies", href: "/solutions/agencies" },
      { label: "Education", href: "/solutions/education" },
      { label: "Hospitality", href: "/solutions/hospitality" },
    ],
  },
  {
    title: "Company & Legal",
    links: [
      { label: "About", href: "/about" },
      { label: "API & Developers", href: "/developers" },
      { label: "User Guide", href: "/user-guide" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
      { label: "Security", href: "/security" },
    ],
  },
];

interface ChakorFooterProps {
  onOpenGetStarted: () => void;
}

export const ChakorFooter: React.FC<ChakorFooterProps> = ({
  onOpenGetStarted,
}) => {
  return (
    <HalftoneWordmarkFooter
      wordmark="codiic"
      preset="codiic"
      brandLogo={
        <Image
          src="/codiic-logo-tm-light.svg"
          alt="CODIIC"
          width={167}
          height={24}
          className="mb-3 h-auto max-w-full"
        />
      }
      label="CODIIC — One platform for your entire business"
      meta="© 2026 ThineLine Technology Private Limited · All rights reserved"
      columns={FOOTER_COLUMNS}
      cta={{ label: "Start Free →", onClick: onOpenGetStarted }}
      socials={SOCIALS}
      height="600px"
      dotGap={7}
      radius={90}
      crop={0.22}
      fontWeight={800}
    />
  );
};
