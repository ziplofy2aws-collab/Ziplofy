"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, X } from "lucide-react";
import {
  WarpDialog,
  WarpDialogContent,
  useWarpDialogContext,
} from "@/components/ui/warp-dialog";

const LOGIN_URL = "https://gateway.codiic.com/login";

const FEATURES = [
  { label: "01. Web", name: "Website Builder" },
  { label: "02. Growth", name: "CRM & Leads" },
  { label: "03. Chat", name: "WhatsApp & Inbox" },
  { label: "04. Automation", name: "Daily Use Tools" },
];

const BENEFITS = ["Plans from ₹1 / day", "Quick 2-min Setup", "No Credit Card"];

const PopupCard = () => {
  const { setOpen } = useWarpDialogContext();

  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 14, filter: "blur(5px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <div className="relative w-[min(92vw,450px)]">
      {/* Rotating border beam */}
      <motion.div
        aria-hidden
        className="absolute -inset-[2px] rounded-[30px] overflow-hidden"
      >
        <motion.div
          className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_60deg,#10B981_120deg,#D5AD5C_180deg,transparent_240deg,transparent_360deg)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>

      {/* Card */}
      <div className="relative rounded-[28px] bg-gradient-to-b from-[#FDFCFA] via-[#FAF9F4] to-[#EFF6F1] border border-[#0C1A33]/10 shadow-[0_40px_100px_-24px_rgba(4,47,38,0.45),0_4px_18px_-4px_rgba(4,47,38,0.1)] overflow-hidden text-left">
        {/* Ambient mint + sky glows, dot texture */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[420px] h-[220px] rounded-full bg-[#34D399]/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-16 w-[280px] h-[280px] rounded-full bg-[#D8EEF9]/80 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05] bg-[radial-gradient(#064E3B_1px,transparent_1px)] [background-size:20px_20px]"
        />

        <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold tracking-[0.14em] text-[#065F46]">
              CODIIC ALL-IN-ONE OS
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#0C1A33]/60 transition-colors hover:bg-[#0C1A33]/5 hover:text-[#0C1A33]"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>

          <motion.h2
            {...enter(0.15)}
            id="codiic-welcome-title"
            className="mt-3 text-[25px] font-bold leading-[1.15] tracking-[-0.025em] text-[#0C1A33] sm:text-[32px]"
          >
            Everything your business needs,{" "}
            <span className="bg-gradient-to-r from-[#047857] to-[#0F766E] bg-clip-text text-transparent">
              all in one platform
            </span>
          </motion.h2>

          <motion.p
            {...enter(0.25)}
            className="mt-2.5 text-sm leading-relaxed text-[#0C1A33]/70"
          >
            Stop switching between multiple tools and overpaying. Start growing with Codiic.
          </motion.p>

          <motion.ul {...enter(0.3)} className="mt-4 grid grid-cols-2 gap-2">
            {FEATURES.map(({ label, name }) => (
              <li key={label} className="rounded-xl border border-[#064E3B]/10 bg-white/65 px-3 py-2.5">
                <p className="text-[11px] font-semibold text-[#065F46]">{label}</p>
                <p className="mt-0.5 text-sm font-semibold leading-tight text-[#0C1A33]">{name}</p>
              </li>
            ))}
          </motion.ul>

          <motion.ul
            {...enter(0.35)}
            className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5"
          >
            {BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C1A33]/70"
              >
                <Check aria-hidden className="h-3.5 w-3.5 text-[#059669]" strokeWidth={3} />
                {benefit}
              </li>
            ))}
          </motion.ul>

          {/* CTAs */}
          <motion.div {...enter(0.45)} className="mt-4 flex flex-col items-center gap-2 text-center">
            <a
              href={LOGIN_URL}
              onClick={() => setOpen(false)}
              className="group relative inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-[#065F46] to-[#043B2C] px-4 py-2 text-sm font-bold text-white shadow-[0_16px_36px_-10px_rgba(6,78,59,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-10px_rgba(6,78,59,0.7)] active:scale-[0.97]"
            >
              <span
                aria-hidden
                className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              Create Your Free Workspace
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
            <p className="text-xs leading-relaxed text-[#0C1A33]/70">
              Save up to 80% on software costs • Instant access
            </p>
            <a
              href={LOGIN_URL}
              onClick={() => setOpen(false)}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold text-[#065F46] transition-colors hover:bg-[#065F46]/5 hover:underline"
            >
              See How Codiic Works
            </a>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export const WelcomePopup = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("codiic-welcome-shown")) return;
    } catch {
      /* storage unavailable — still show */
    }
    const t = window.setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem("codiic-welcome-shown", "1");
      } catch {
        /* ignore */
      }
    }, 7000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <WarpDialog open={open} onOpenChange={setOpen}>
      <WarpDialogContent role="dialog" aria-modal="true" aria-labelledby="codiic-welcome-title">
        <PopupCard />
      </WarpDialogContent>
    </WarpDialog>
  );
};
