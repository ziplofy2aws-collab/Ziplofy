"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Zap } from "lucide-react";
import {
  WebsiteBuilderColorIcon,
  CustomerCrmColorIcon,
  SalesPipelineColorIcon,
  AutomationColorIcon,
} from "./ColorfulProductIcons";
import { AutomationHubHero } from "@/components/ui/automation-hub-hero";

interface ConnectedWorkspaceSectionProps {
  onOpenGetStarted: () => void;
}

export const ConnectedWorkspaceSection: React.FC<ConnectedWorkspaceSectionProps> = ({
  onOpenGetStarted,
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const RULE_IDS = ["rule-capture", "rule-engage", "rule-convert", "rule-retain"];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveStep((i) => (i + 1) % 4);
    }, 3000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const steps = [
    {
      id: "capture",
      icon: WebsiteBuilderColorIcon,
      step: "01",
      label: "Capture · Website & Ads",
      action: "New lead captured",
      desc: "Visitor clicks a CTWA ad, comments on Instagram, submits a Lead Gen Form, or shops your drag-and-drop website",
      accent: "#BAE6FD",
      bg: "#0EA5E9",
      edge: "#0284C7",
    },
    {
      id: "engage",
      icon: CustomerCrmColorIcon,
      step: "02",
      label: "Engage · AI Chat & Voice",
      action: "AI replies in 0.4s",
      desc: "Trained on your Knowledge Base, AI replies across WhatsApp/IG/Telegram or triggers a Bulk AI Voice Call",
      accent: "#A7F3D0",
      bg: "#0E7A5C",
      edge: "#09543F",
    },
    {
      id: "convert",
      icon: SalesPipelineColorIcon,
      step: "03",
      label: "Convert · CRM 360 Pipeline",
      action: "Deal auto-advances stages",
      desc: "Custom stages (New Lead → Won) with auto-agent routing, segments, and labels",
      accent: "#DDD6FE",
      bg: "#7C3AED",
      edge: "#6D28D9",
    },
    {
      id: "retain",
      icon: AutomationColorIcon,
      step: "04",
      label: "Retain · Orders & Drips",
      action: "Repeat value automated",
      desc: "Order management, support tickets, invoices, and scheduled Drip Campaigns",
      accent: "#FDE68A",
      bg: "#D97706",
      edge: "#B45309",
    },
  ];

  return (
    <section
      id="workspace"
      className="py-16 sm:py-24 bg-[linear-gradient(180deg,rgba(216,238,249,0)_0%,#D7EDF8_16%,#D7EDF8_84%,rgba(216,238,249,0)_100%)] relative overflow-hidden"
    >
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-white/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-24 w-[460px] h-[460px] rounded-full bg-[#9ADCF5]/60 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B1526] text-xs font-semibold text-white shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            Connected workspace
          </div>

          <h2 className="mt-5 text-[34px] sm:text-5xl lg:text-[56px] font-bold text-[#102A38] tracking-[-0.035em] leading-[1.05]">
            Everything{" "}
            <em className="font-serif italic font-normal text-[#07965D]">works together.</em>
          </h2>

          <p className="mt-5 text-base sm:text-lg text-[#425D6B] leading-relaxed max-w-2xl mx-auto">
            From the first click to repeat purchase, CODIIC keeps every lead, chat, order and ticket
            connected in one CRM 360 stream — in real time.
          </p>
        </div>

        {/* Connected flow — light panel with dark green strips */}
        <div
          className="max-w-6xl mx-auto bg-white rounded-[28px] relative overflow-hidden border border-[#D9E8F0] shadow-[0_50px_90px_-45px_rgba(4,59,44,0.3)]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >

          {/* Dark green header strip */}
          <div className="relative bg-[linear-gradient(90deg,#03291F_0%,#064E3B_55%,#0E7A5C_100%)] px-5 sm:px-9 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
              <span className="text-sm font-bold text-white">
                One unified data stream
              </span>
            </div>
            <span className="text-xs text-emerald-200/90 hidden sm:flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              Real-time sync across your entire business
            </span>
          </div>

          {/* Middle content — soft blue gradient like the reference */}
          <div className="relative p-5 sm:p-9 bg-[linear-gradient(180deg,#CFEAF9_0%,#E9F5FB_42%,#FFFFFF_100%)]">
            <div className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-[#D7EDF8]/70 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-[#DCF5EA]/70 blur-3xl" />

          {/* Live automation funnel — synced with the step cards below */}
          <AutomationHubHero
            headline="Lead → Reply → Payment"
            description="Every message, reply and payment moves through one CRM 360 stream — automatically."
            activeRuleId={RULE_IDS[activeStep]}
            onRuleChange={(rule) => {
              const i = RULE_IDS.indexOf(rule.id);
              if (i >= 0) setActiveStep(i);
            }}
            autoCycle={false}
            pulseDuration={2.2}
            showCornerGlow={false}
          />

          {/* Live-synced stage cards */}
          <div className="relative mt-2 pt-5 border-t border-[#DCE9E4]">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-[#BFE3D4] bg-white px-3.5 py-1 text-[10px] font-bold tracking-[0.25em] text-[#0E7A5C] uppercase shadow-sm">
              Live pipeline
            </span>
          </div>
          <div className="flex flex-col lg:flex-row gap-3 lg:gap-4 relative">
            {steps.map((st, idx) => {
              const Icon = st.icon;
              const isCurrent = activeStep === idx;
              return (
                <div
                  key={st.id}
                  onClick={() => setActiveStep(idx)}
                  onMouseEnter={() => setActiveStep(idx)}
                  className={`group cursor-pointer rounded-2xl border overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent
                      ? "lg:flex-[2.6]"
                      : "lg:flex-[0.8] hover:shadow-md"
                  }`}
                  style={{
                    backgroundColor: st.bg,
                    borderColor: isCurrent ? st.accent : st.edge,
                    boxShadow: isCurrent
                      ? `0 0 0 1px ${st.accent}40, 0 20px 40px -24px rgba(4,59,44,0.3)`
                      : "0 10px 28px -18px rgba(4,59,44,0.15)",
                  }}
                >
                  <div className="p-5 flex flex-col h-full lg:min-h-[235px]">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-white border flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" style={{ borderColor: st.edge }}>
                        <Icon className="w-7 h-7 shrink-0" />
                      </div>
                      <span
                        className="text-[11px] font-black tracking-[0.2em]"
                        style={{ color: st.accent }}
                      >
                        {st.step}
                      </span>
                    </div>

                    {/* Expanded content */}
                    <div className={`flex-col flex-1 ${isCurrent ? "flex" : "flex lg:hidden"}`}>
                      <div className="text-sm font-bold text-white mb-1 whitespace-nowrap">
                        {st.label}
                      </div>

                      <div
                        className="text-[13px] font-semibold mb-1.5 whitespace-nowrap"
                        style={{ color: st.accent }}
                      >
                        {st.action}
                      </div>

                      <p className="text-xs text-white/85 leading-relaxed">
                        {st.desc}
                      </p>

                      <div className="mt-auto pt-3 border-t border-white/25 flex items-center justify-between text-[11px]">
                        <span className="text-white/80 font-medium flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ background: st.accent }}
                          />
                          Instant sync
                        </span>
                        <CheckCircle2
                          className="w-4 h-4"
                          strokeWidth={2}
                          style={{ color: st.accent }}
                        />
                      </div>
                    </div>

                    {/* Collapsed label (desktop accordion) */}
                    <div className={`${isCurrent ? "hidden" : "hidden lg:flex"} flex-1 items-end justify-center`}>
                      <span className="text-[11px] font-semibold text-white/75 whitespace-nowrap">
                        {st.label}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          </div>

          {/* Dark green footer strip */}
          <div className="relative bg-[linear-gradient(90deg,#03291F_0%,#064E3B_55%,#0E7A5C_100%)] border-t border-white/10 px-5 sm:px-9 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/10 ring-1 ring-white/15 flex items-center justify-center p-1.5 shrink-0">
                <Image
                  src="/logo_withot text.png"
                  alt="CODIIC Symbol"
                  width={22}
                  height={22}
                  className="object-contain brightness-0 invert"
                />
              </div>
              <span className="text-sm font-semibold text-emerald-50">
                Lead aayi, AI ne baat ki, aur payment bhi ho gayi — single database, zero duplicate entries.
              </span>
            </div>

            <button
              onClick={onOpenGetStarted}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-white text-[#043B2C] hover:bg-[#34D399] text-[13px] font-bold transition-all shadow-md cursor-pointer active:scale-95 shrink-0"
            >
              <span>See it in action</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
