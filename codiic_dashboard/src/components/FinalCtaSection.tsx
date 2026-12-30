"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { SonarGrid } from "./ui/sonar-grid";
import { RupeeOfferPill } from "./RupeeOffer";

interface FinalCtaSectionProps {
  onOpenGetStarted: () => void;
  onOpenSeeHowItWorks: () => void;
  pillLabel?: string;
  headline?: string;
  subheadline?: string;
  ctaLabel?: string;
  subNote?: string;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onOpenGetStarted,
  onOpenSeeHowItWorks,
  pillLabel = "Ab alag-alag apps ka kharcha band! Start at ₹1/day",
  headline = "One Platform. Your Entire Business. Start Today.",
  subheadline = "Drag-and-drop your storefront, connect WhatsApp & Instagram in 2 minutes, and scale with AI automation & ad intelligence — start free today.",
  ctaLabel = "Create Your Free Workspace",
  subNote = "2 minute mein apni dukaan online lao · Free forever plan · No credit card required",
}) => {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative overflow-hidden bg-[#0A0A0A] text-white flex min-h-[max(620px,92svh)] w-full flex-col">
      {/* Sonar dot field — rings pulse out on taps + ambient pings.
          Wrapper owns positioning; SonarGrid fills it (its root is `relative`). */}
      <div className="absolute inset-0 z-0">
        <SonarGrid
          className="size-full"
          color="#E8F5EE"
          spacing={26}
          dotRadius={1.4}
          baseOpacity={0.28}
          ringWidth={90}
          speed={260}
          amplitude={2.2}
          pingEvery={2.4}
          pingArea={[0.22, 0.18, 0.78, 0.82]}
          interactive
        />
      </div>

      {/* Soft dark wash behind the copy keeps it legible while rings pass underneath */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_34%_30%_at_50%_50%,#0A0A0A_0%,transparent_100%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-8 py-24 text-center">
        <div className="flex max-w-3xl flex-col items-center">
          <motion.div {...enter(0)} className="mb-6">
            <RupeeOfferPill dark label={pillLabel} />
          </motion.div>

          {/* Headline */}
          <motion.h2
            {...enter(0.08)}
            className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.05] text-balance"
          >
            {headline}
          </motion.h2>

          {/* Description */}
          <motion.p
            {...enter(0.16)}
            className="mt-6 max-w-xl text-base sm:text-lg text-white/60 text-pretty"
          >
            {subheadline}
          </motion.p>

          {/* CTA Buttons — light primary + ghost secondary like the reference */}
          <motion.div
            {...enter(0.24)}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              onClick={onOpenGetStarted}
              className="group inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#F7F6F0] px-7 text-sm font-semibold text-[#101828] shadow-sm transition-[transform,box-shadow] duration-200 outline-none hover:shadow-lg hover:bg-white focus-visible:ring-[3px] focus-visible:ring-white/30 active:scale-[0.98]"
            >
              {ctaLabel}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>

            <button
              onClick={onOpenSeeHowItWorks}
              className="inline-flex h-12 cursor-pointer items-center rounded-full border border-white/15 bg-white/5 px-7 text-sm font-medium text-white backdrop-blur transition-[background-color,transform] duration-200 outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/30 active:scale-[0.98]"
            >
              See how it works
            </button>
          </motion.div>

          <motion.p {...enter(0.32)} className="mt-6 text-xs text-white/40">
            {subNote}
          </motion.p>
        </div>
      </div>
    </section>
  );
};
