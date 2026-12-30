"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import FlexCarousel from "@/components/ui/FlexCarousel";

/* ─── Carousel media — CODIIC industries ──────────────────────────────────── */
const CAROUSEL_ITEMS = [
  {
    src: "/images/industries/retail.jpg",
    alt: "Retail storefront",
    title: "Retail & D2C eCommerce",
    subtitle: "Storefronts, checkout & WhatsApp tracking",
  },
  {
    src: "/images/industries/services.jpg",
    alt: "Service professionals at work",
    title: "Services & Consultants",
    subtitle: "Booking, assignment & reminders",
  },
  {
    src: "/images/industries/real-estate.jpg",
    alt: "Modern property exterior",
    title: "Real Estate & Developers",
    subtitle: "Property pages, leads & site visits",
  },
  {
    src: "/images/website-builder-studio.jpg",
    alt: "Website builder studio interface",
    title: "Website Studio",
    subtitle: "Drag-and-drop themes & instant publish",
  },
  {
    src: "/images/industries/agencies.jpg",
    alt: "Creative agency team",
    title: "Creative Agencies",
    subtitle: "Client launches, inbox & invoicing",
  },
  {
    src: "/images/industries/education.jpg",
    alt: "Education and coaching",
    title: "Education & Coaching",
    subtitle: "Admissions, courses & fee reminders",
  },
  {
    src: "/images/industries/hospitality.jpg",
    alt: "Hospitality and cafe",
    title: "Hospitality & Cafes",
    subtitle: "QR menus, reservations & loyalty",
  },
];

interface OlearisIndustrySectionProps {
  onOpenGetStarted: () => void;
}

/* ─── Main Section ────────────────────────────────────────────────────────── */
export const OlearisIndustrySection: React.FC<OlearisIndustrySectionProps> = ({
  onOpenGetStarted,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setIsInView(true); obs.disconnect(); } },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="solutions"
      aria-labelledby="solutions-heading"
      className="relative py-14 sm:py-24 bg-white overflow-hidden"
    >
      {/* Subtle dot grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" aria-hidden />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F1F0EA] border border-[#064E3B]/20 text-[#043B2C] text-[11px] font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3 h-3" />
            Industry Workflows
          </div>
          <h2
            id="solutions-heading"
            className="text-[26px] sm:text-[42px] lg:text-[50px] font-extrabold text-[#111827] tracking-[-0.03em] leading-[1.08] mb-3"
          >
            Made for the way your{" "}
            <em className="font-serif italic font-normal text-[#043B2C] not-italic">
              business works.
            </em>
          </h2>
          <p className="text-[14px] sm:text-[16px] text-[#4B5563] leading-relaxed">
            Whether you run a retail shop, advisory practice, or agency anywhere in the world, CODIIC connects your daily customer operations.
          </p>
        </div>
      </div>

      {/* ══ Liquid-glass flex carousel — drag, wheel, tap to focus ══ */}
      <div
        className="relative h-[400px] sm:h-[540px] transition-opacity duration-700"
        style={{ opacity: isInView ? 1 : 0 }}
      >
        <FlexCarousel
          items={CAROUSEL_ITEMS}
          preset="liquid"
          intro="rise"
          fit="landscape"
          cardHeight={0.52}
          gap={14}
          radius={18}
          squeeze={0.2}
          focusOnClick
          captions
          autoplay
          interval={0.7}
          captureWheel={false}
        />
      </div>

      {/* CTA */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center mt-6">
          <button
            type="button"
            onClick={onOpenGetStarted}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#111827] hover:bg-[#064E3B] text-white text-[14px] font-bold shadow-lg shadow-black/10 hover:shadow-[#064E3B]/25 transition-all duration-200 active:scale-[0.97]"
          >
            Start free — works for any industry
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
