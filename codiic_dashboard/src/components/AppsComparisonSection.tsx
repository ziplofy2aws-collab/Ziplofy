"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

interface CompareRow {
  feature: string;
  details: string;
  replaces: [name: string, logo: string][];
  cost: string;
}

const ROWS: CompareRow[] = [
  {
    feature: "CRM 360 & Pipeline Board",
    details: "Contacts, Segments, Labels, Stages, Lead Dashboard",
    replaces: [["HubSpot", "hubspot.com"], ["Zoho CRM", "zoho.com/crm"], ["Pipedrive", "pipedrive.com"]],
    cost: "₹4,500/mo",
  },
  {
    feature: "Website & AI Landing Page Builder",
    details: "Website, Themes, Blogs, Pages, Menus",
    replaces: [["WordPress", "wordpress.org"], ["Wix", "wix.com"], ["Shopify", "shopify.com"], ["Unbounce", "unbounce.com"]],
    cost: "₹2,500/mo",
  },
  {
    feature: "Omnichannel Unified Inbox",
    details: "WhatsApp Cloud/QR, Instagram, FB, Telegram, Email",
    replaces: [["Wati", "wati.io"], ["Interakt", "interakt.shop"], ["Respond.io", "respond.io"], ["Tawk.to", "tawk.to"]],
    cost: "₹3,500/mo",
  },
  {
    feature: "WhatsApp Broadcasts & Drip Campaigns",
    details: "Message Templates, Smart Broadcast, Web WA",
    replaces: [["AiSensy", "aisensy.com"], ["DoubleTick", "doubletick.io"], ["Mailchimp", "mailchimp.com"]],
    cost: "₹2,500/mo",
  },
  {
    feature: "Visual Bot & Workflow Automations",
    details: "Bot Flow Builder, Keyword Triggers, Quick Replies",
    replaces: [["ManyChat", "manychat.com"], ["Zapier", "zapier.com"], ["Make", "make.com"], ["Pabbly", "pabbly.com"]],
    cost: "₹3,000/mo",
  },
  {
    feature: "AI Assistant & Knowledge Base",
    details: "AI Follow-ups, AI Chat Settings, Custom Knowledge Base",
    replaces: [["Intercom Fin", "fin.ai"], ["Chatbase", "chatbase.co"], ["Crisp AI", "crisp.chat"]],
    cost: "₹3,000/mo",
  },
  {
    feature: "Lead Gen Forms & CTWA Ad Tracking",
    details: "Lead Gen Forms, Facebook Leads, Click-to-WhatsApp",
    replaces: [["Typeform", "typeform.com"], ["Jotform", "jotform.com"], ["LeadsBridge", "leadsbridge.com"]],
    cost: "₹1,500/mo",
  },
  {
    feature: "Product Catalogs & Order Management",
    details: "WhatsApp Commerce, Catalogs, Orders",
    replaces: [["Dukaan", "mydukaan.io"], ["Ecwid", "ecwid.com"], ["Shopify Starter", "shopify.com"]],
    cost: "₹1,500/mo",
  },
  {
    feature: "Bookings, Appointments & Clinic OPD",
    details: "Appointments, Calendar, OPD Queue, Doctors/Patients",
    replaces: [["Calendly", "calendly.com"], ["Practo Ray", "practo.com"], ["Cal.com", "cal.com"]],
    cost: "₹1,200/mo",
  },
  {
    feature: "Helpdesk & Support Ticketing",
    details: "Tickets, Agents, Organization Teams",
    replaces: [["Freshdesk", "freshdesk.com"], ["Zendesk", "zendesk.com"], ["Zoho Desk", "zoho.com/desk"]],
    cost: "₹1,800/mo",
  },
  {
    feature: "Analytics, Reports & Short Links",
    details: "Analytics, Lead Report, Short Links",
    replaces: [["Bitly", "bitly.com"], ["Google Analytics 360", "analytics.google.com"], ["Mixpanel", "mixpanel.com"]],
    cost: "₹1,000/mo",
  },
];

function CompetitorLogo({ name, logo, className }: { name: string; logo: string; className: string }) {
  return (
    <span title={name} className={className}>
      <Image
        src={`https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(`https://${logo}`)}&sz=64`}
        alt={name}
        width={24}
        height={24}
        unoptimized
        className="h-[60%] w-[60%] object-contain"
      />
    </span>
  );
}


interface AppsComparisonSectionProps {
  onOpenGetStarted?: () => void;
}

/* Pointer-tracked emerald glow — shared inline style per element */
const glowStyle = (radius: number, border = 1.5): React.CSSProperties =>
  ({
    "--base": 160,
    "--spread": 80,
    "--radius": radius,
    "--border": border,
    "--backdrop": "hsl(160 30% 60% / 0.06)",
    "--backup-border": "var(--backdrop)",
    "--size": 230,
    "--outer": 1,
    "--border-size": "calc(var(--border, 2) * 1px)",
    "--spotlight-size": "calc(var(--size, 150) * 1px)",
    "--hue": "calc(var(--base) + (var(--xp, 0) * var(--spread, 0)))",
    border: "var(--border-size) solid var(--backup-border)",
    position: "relative",
  }) as React.CSSProperties;

export const AppsComparisonSection: React.FC<AppsComparisonSectionProps> = ({
  onOpenGetStarted,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  // Track the pointer once — CSS vars set on the panel flow down to every
  // data-glow row, and fixed-attachment backgrounds land under the cursor.
  useEffect(() => {
    const sync = (e: PointerEvent) => {
      const el = panelRef.current;
      if (!el) return;
      el.style.setProperty("--x", e.clientX.toFixed(2));
      el.style.setProperty("--xp", (e.clientX / window.innerWidth).toFixed(2));
      el.style.setProperty("--y", e.clientY.toFixed(2));
      el.style.setProperty("--yp", (e.clientY / window.innerHeight).toFixed(2));
    };
    document.addEventListener("pointermove", sync);
    return () => document.removeEventListener("pointermove", sync);
  }, []);

  return (
    <section id="one-platform" className="relative bg-transparent py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Heading ─────────────────────────────────────────── */}
        <div className="text-center max-w-[900px] mx-auto">
          <p className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.24em] text-[#08745A]">
            The old way vs. the CODIIC way
          </p>
          <h2 className="mt-4 text-[32px] sm:text-5xl lg:text-[56px] font-bold text-[#111827] tracking-[-0.035em] leading-[1.06]">
            Too many tools.{" "}
            <span className="text-[#08745A]">One better way</span> to run your
            business.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#64706B] leading-relaxed max-w-2xl mx-auto">
            Your website, customer conversations, sales, payments, and operations
            shouldn&apos;t live in separate systems. CODIIC brings everything
            together in one connected platform.
          </p>
        </div>

        {/* ── Comparison table ────────────────────────────────── */}
        <div className="mt-12 sm:mt-16 max-w-6xl mx-auto">
          <div
            ref={panelRef}
            data-glow
            style={glowStyle(28)}
            className="relative rounded-[28px] bg-[linear-gradient(165deg,#0C1A33_0%,#0A1F26_45%,#06251C_100%)] shadow-[0_50px_90px_-45px_rgba(11,21,38,0.55)] px-4 py-8 sm:px-8 sm:py-10 overflow-hidden"
          >
            {/* Top emerald glow + hairline + bottom green wash */}
            <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[300px] rounded-full bg-[#34D399]/12 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-[#0E7A5C]/20 blur-3xl" />
            <div className="pointer-events-none absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#34D399]/60 to-transparent" />

            <h3 className="relative text-center text-xl sm:text-2xl lg:text-[28px] font-bold text-white tracking-tight">
              What&apos;s included with CODIIC
            </h3>
            <p className="relative mt-2 text-center text-[13px] text-slate-400 font-medium">
              Every tool below. Every feature. One login.
            </p>

            {/* Column headers (desktop) */}
            <div className="relative mt-8 hidden sm:grid grid-cols-[1.3fr_1fr_0.8fr_0.6fr] items-center gap-x-4 px-5 pb-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Features
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Replaces
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Other tools
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#34D399] flex items-center gap-1.5">
                <Image
                  src="/logo_withot text.png"
                  alt="CODIIC"
                  width={14}
                  height={14}
                  className="object-contain"
                />
                CODIIC
              </span>
            </div>

            {/* Rows — mobile: compact 2-col cards */}
            <div className="relative grid grid-cols-2 gap-2 sm:hidden">
              {ROWS.map((row, i) => (
                <div
                  key={row.feature}
                  data-glow
                  style={glowStyle(12)}
                  className="rounded-xl bg-white/[0.04] p-3"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="flex items-center -space-x-1.5">
                      {row.replaces.map(([name, logo]) => (
                          <CompetitorLogo
                            key={name}
                            name={name}
                            logo={logo}
                            className="h-5 w-5 min-[375px]:h-6 min-[375px]:w-6 rounded-full bg-white flex items-center justify-center ring-2 ring-[#0A1730]"
                          />
                        ))}
                    </span>
                    <motion.span
                      role="img"
                      aria-label="Included with CODIIC"
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{ type: "spring", stiffness: 420, damping: 18, delay: i * 0.04 }}
                      className="w-6 h-6 rounded-full bg-[#0C1B33] ring-1 ring-[#34D399]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_10px_rgba(52,211,153,0.3)] flex items-center justify-center shrink-0 animate-check-glow"
                    >
                      <Check className="w-3 h-3 text-[#34D399] [filter:drop-shadow(0_0_4px_rgba(52,211,153,0.9))]" strokeWidth={3.5} />
                    </motion.span>
                  </div>
                  <p className="mt-2.5 text-[11px] font-bold text-white uppercase tracking-wide leading-tight">
                    {row.feature}
                  </p>
                  <p className="mt-1 text-[10px] leading-snug text-slate-300">{row.details}</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-slate-400">{row.cost}</p>
                </div>
              ))}
            </div>

            {/* Rows — desktop: pill table */}
            <div className="relative hidden sm:flex flex-col gap-2.5">
              {ROWS.map((row, i) => (
                <div
                  key={row.feature}
                  data-glow
                  style={glowStyle(999)}
                  className="group grid grid-cols-[1.3fr_1fr_0.8fr_0.6fr] items-center gap-x-4 rounded-full bg-white/[0.04] px-5 py-3 transition-colors duration-200 hover:bg-white/[0.07]"
                >
                  {/* Feature */}
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-white uppercase tracking-wide leading-tight">{row.feature}</p>
                    <p className="mt-1 text-[11px] leading-snug text-slate-300">{row.details}</p>
                  </div>

                  {/* Replaces */}
                  <span className="flex items-center -space-x-1.5 h-full border-l border-white/10 pl-5">
                    {row.replaces.map(([name, logo]) => (
                      <CompetitorLogo
                        key={name}
                        name={name}
                        logo={logo}
                        className="w-8 h-8 rounded-full bg-white flex items-center justify-center ring-2 ring-[#0A1730] transition-transform duration-200 group-hover:-translate-y-0.5"
                      />
                    ))}
                  </span>

                  {/* Other tools cost */}
                  <span className="flex items-center h-full border-l border-white/10 pl-5 text-[13px] font-bold text-white uppercase tracking-wide">
                    {row.cost}
                  </span>

                  {/* CODIIC included check */}
                  <span className="flex items-center h-full border-l border-white/10 pl-5">
                    <motion.span
                      role="img"
                      aria-label="Included with CODIIC"
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{ type: "spring", stiffness: 420, damping: 18, delay: i * 0.04 }}
                      className="w-8 h-8 rounded-full bg-[#0C1B33] ring-1 ring-[#34D399]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_12px_rgba(52,211,153,0.35)] flex items-center justify-center animate-check-glow"
                    >
                      <Check className="w-4 h-4 text-[#34D399] [filter:drop-shadow(0_0_5px_rgba(52,211,153,0.9))]" strokeWidth={3.5} />
                    </motion.span>
                  </span>
                </div>
              ))}
            </div>

            {/* Overall price row */}
            <div
              data-glow
              style={glowStyle(999)}
              className="relative mt-2 sm:mt-2.5 grid grid-cols-[1fr_auto] sm:grid-cols-[1.3fr_1fr_0.8fr_0.6fr] items-center gap-x-4 rounded-2xl sm:rounded-full bg-[#34D399]/10 px-4 sm:px-5 py-4"
            >
              <span className="text-[12px] sm:text-[13px] font-bold text-[#34D399] uppercase tracking-[0.18em]">
                Overall price
                <span className="block sm:hidden mt-0.5 text-[10px] font-semibold text-slate-300 normal-case tracking-normal">
                  11+ Separate Subscriptions
                </span>
                <span className="block sm:hidden mt-0.5 text-[10px] font-semibold text-slate-400 normal-case tracking-normal line-through">
                  ₹26,000+/month
                </span>
              </span>
              <span className="hidden sm:block text-xs font-semibold text-slate-300">11+ Separate Subscriptions</span>
              <span className="hidden sm:block text-[13px] font-bold text-slate-300 line-through decoration-slate-500">
                ₹26,000+/month
              </span>
              <span className="justify-self-end sm:justify-self-start text-lg sm:text-xl font-extrabold text-[#34D399] tracking-tight whitespace-nowrap">
                ₹1<span className="text-[13px] font-bold">/day</span>
              </span>
            </div>

            {/* CTA */}
            <div className="relative mt-7 flex justify-center">
              <button
                type="button"
                onClick={onOpenGetStarted}
                className="group inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white hover:bg-[#E8F5EF] text-[#0B1526] text-sm font-bold shadow-[0_16px_40px_-14px_rgba(255,255,255,0.35)] transition-all duration-200 active:scale-[0.98] cursor-pointer"
              >
                Start free — ₹1/day
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
