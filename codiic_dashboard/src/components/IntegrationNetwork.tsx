"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Lock } from "lucide-react";
import GhostCursor from "@/components/ui/GhostCursor";
import { GoogleWorkspaceLogo, RazorpayLogo, ShopifyLogo, WebhooksLogo } from "./BrandLogos";

interface IntegrationNetworkProps {
  onOpenGetStarted: () => void;
}

type LogoComponent = React.FC<{ className?: string }>;

interface Integration {
  name: string;
  logo: LogoComponent | string;
}

const INTEGRATIONS = {
  whatsapp: {
    name: "WhatsApp Business",
    logo: "/integrations/whatsapp-business.png",
  },
  instagram: {
    name: "Instagram",
    logo: "/integrations/instagram.svg",
  },
  facebook: {
    name: "Facebook (Meta)",
    logo: "/integrations/facebook.svg",
  },
  telegram: {
    name: "Telegram",
    logo: "/integrations/telegram.svg",
  },
  google: { name: "Google (Calendar / Sheets / Contacts)", logo: GoogleWorkspaceLogo },
  shopify: { name: "Shopify", logo: ShopifyLogo },
  woocommerce: {
    name: "WooCommerce",
    logo: "/integrations/woocommerce.webp",
  },
  phonepe: { name: "PhonePe", logo: "/integrations/phonepe.svg" },
  razorpay: { name: "Razorpay", logo: RazorpayLogo },
  openai: {
    name: "OpenAI (ChatGPT)",
    logo: "/integrations/openai.svg",
  },
  webhooks: { name: "Webhooks / REST API", logo: WebhooksLogo },
} satisfies Record<string, Integration>;

const LOGO_ROW = Object.values(INTEGRATIONS);

function IntegrationLogo({ logo: Logo, className }: { logo: Integration["logo"]; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {typeof Logo === "string" ? (
        // Render brand assets at the same size in the diagram and marquee.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={Logo} alt="" className="h-full w-full object-contain" />
      ) : (
        <Logo className="h-full w-full" />
      )}
    </span>
  );
}

interface TilePos {
  id: keyof typeof INTEGRATIONS;
  cx: number;
  cy: number;
}

const HUB_D = { x: 72, y: 240 };
const HUB_M = { x: 44, y: 170 };

const TILES_DESKTOP: TilePos[] = [
  { id: "whatsapp",    cx: 250, cy: 40 },
  { id: "google",      cx: 430, cy: 80 },
  { id: "telegram",    cx: 640, cy: 60 },
  { id: "facebook",    cx: 760, cy: 140 },
  { id: "instagram",   cx: 310, cy: 175 },
  { id: "razorpay",    cx: 530, cy: 200 },
  { id: "shopify",     cx: 730, cy: 250 },
  { id: "woocommerce", cx: 420, cy: 310 },
  { id: "openai",      cx: 620, cy: 360 },
  { id: "phonepe",     cx: 260, cy: 390 },
  { id: "webhooks",    cx: 760, cy: 410 },
];

const TILES_MOBILE: TilePos[] = [
  { id: "whatsapp",    cx: 160, cy: 32 },
  { id: "google",      cx: 295, cy: 78 },
  { id: "telegram",    cx: 320, cy: 155 },
  { id: "facebook",    cx: 185, cy: 148 },
  { id: "razorpay",    cx: 305, cy: 238 },
  { id: "shopify",     cx: 162, cy: 252 },
  { id: "openai",      cx: 148, cy: 328 },
  { id: "woocommerce", cx: 285, cy: 315 },
];


function cubicPath(hub: { x: number; y: number }, tile: { cx: number; cy: number }) {
  const dx = tile.cx - hub.x;
  return `M ${hub.x} ${hub.y} C ${hub.x + dx * 0.52} ${hub.y}, ${tile.cx - dx * 0.28} ${tile.cy}, ${tile.cx} ${tile.cy}`;
}

interface NetworkSVGProps {
  tiles: TilePos[];
  hub: { x: number; y: number };
  vw: number;
  vh: number;
  tileSize: number;
  hubSize: number;
  isInView: boolean;
  reducedMotion: boolean;
}

const NetworkSVG: React.FC<NetworkSVGProps> = ({
  tiles, hub, vw, vh, tileSize, hubSize, isInView, reducedMotion,
}) => {
  const paths = tiles.map((t) => cubicPath(hub, t));
  const iconPad = tileSize * 0.22;
  const iconSize = tileSize - iconPad * 2;
  const r = tileSize * 0.28;

  return (
    <svg
      viewBox={`0 0 ${vw} ${vh}`}
      aria-hidden="true"
      className="w-full h-full overflow-visible"
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id="intHubGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Base connector paths */}
      {paths.map((d, i) => (
        <path
          key={`base-${tiles[i].id}`}
          d={d}
          fill="none"
          stroke="#BDD0E8"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity={isInView ? 0.7 : 0}
          style={{ transition: reducedMotion ? "none" : `opacity 0.7s ease ${i * 90}ms` }}
        />
      ))}

      {/* Animated dashed flow paths */}
      {!reducedMotion && paths.map((d, i) => (
        <path
          key={`flow-${tiles[i].id}`}
          d={d}
          fill="none"
          stroke="#064E3B"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity={isInView ? 0.5 : 0}
          className="animate-connector-flow"
          style={{
            animationDelay: `${i * 0.32}s`,
            transition: `opacity 0.5s ease ${i * 80}ms`,
          }}
        />
      ))}

      {/* Hub glow */}
      <circle cx={hub.x} cy={hub.y} r={hubSize + 18} fill="url(#intHubGlow)"
        opacity={isInView ? 1 : 0}
        style={{ transition: reducedMotion ? "none" : "opacity 0.8s ease" }} />
      <circle cx={hub.x} cy={hub.y} r={hubSize + 5} fill="none" stroke="#064E3B"
        strokeWidth="1" opacity={isInView ? 0.28 : 0}
        style={{ transition: reducedMotion ? "none" : "opacity 0.8s ease 0.2s" }} />
      <circle cx={hub.x} cy={hub.y} r={hubSize} fill="white" stroke="#E4E2D8"
        strokeWidth="1.5" filter="drop-shadow(0 4px 14px rgba(0,0,0,0.11))"
        opacity={isInView ? 1 : 0}
        style={{ transition: reducedMotion ? "none" : "opacity 0.6s ease 0.1s" }} />

      {/* CODIIC logo inside hub */}
      <foreignObject
        x={hub.x - hubSize * 0.58} y={hub.y - hubSize * 0.58}
        width={hubSize * 1.16} height={hubSize * 1.16}
        opacity={isInView ? 1 : 0}
        style={{ transition: reducedMotion ? "none" : "opacity 0.5s ease 0.35s" }}
      >
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo_withot text.png" alt="CODIIC"
            style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
      </foreignObject>

      {/* Integration icon tiles */}
      {tiles.map((t, i) => (
        <g key={t.id} opacity={isInView ? 1 : 0}
          style={{ transition: reducedMotion ? "none" : `opacity 0.5s cubic-bezier(0.22,1,0.36,1) ${280 + i * 80}ms` }}>
          <rect
            x={t.cx - tileSize / 2} y={t.cy - tileSize / 2}
            width={tileSize} height={tileSize}
            rx={r} ry={r}
            fill="white" stroke="#E4E2D8" strokeWidth="1.1"
            filter="drop-shadow(0 3px 10px rgba(0,0,0,0.08))"
          />
          <foreignObject
            x={t.cx - iconSize / 2} y={t.cy - iconSize / 2}
            width={iconSize} height={iconSize}
          >
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <IntegrationLogo logo={INTEGRATIONS[t.id].logo} className="block w-full h-full" />
            </div>
          </foreignObject>
        </g>
      ))}
    </svg>
  );
};

/* ─── Cursor color-reveal CSS ─────────────────────────────────────────────── */
/* Logos sit dimmed (grayscale); a radial spotlight centred on the cursor      */
/* reveals the full-colour clone. --mx/--my live on the grid (grid coords),    */
/* --tx/--ty on each icon box (its offset within the grid).                    */
const REVEAL_CSS = `
.int-icon .int-icon-dim { filter: grayscale(1); opacity: .3; }
.int-icon .int-icon-color { opacity: 0; }
@keyframes int-marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(calc(-100% / 3)); }
}
.int-marquee { animation: int-marquee 24.75s linear infinite; will-change: transform; }
.int-marquee-rev { animation-direction: reverse; }
@media (prefers-reduced-motion: reduce) {
  .int-marquee { animation: none; }
}
`;

/* ─── Main Section ─────────────────────────────────────────────────────────── */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export const IntegrationNetwork: React.FC<IntegrationNetworkProps> = ({ onOpenGetStarted }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView]       = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );

  useEffect(() => {
    if (!sectionRef.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (!e.isIntersecting) return; setIsInView(true); obs.disconnect(); },
      { threshold: 0.06 }
    );
    obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  // Cursor spotlight over the travelling marquee: each frame, every colour
  // clone's opacity is set from its distance to the cursor (gaussian falloff),
  // so logos light up in colour as they travel under the pointer.
  useEffect(() => {
    const el = marqueeRef.current;
    if (!el) return;
    const SIGMA = 95;
    let mx = -1e5;
    let my = -1e5;
    let raf = 0;
    const paint = () => {
      const gr = el.getBoundingClientRect();
      el.querySelectorAll<HTMLElement>(".int-icon-color").forEach((ic) => {
        const r = ic.getBoundingClientRect();
        const cx = r.left - gr.left + r.width / 2;
        const cy = r.top - gr.top + r.height / 2;
        const dx = mx - cx;
        const dy = my - cy;
        ic.style.opacity = Math.exp(-(dx * dx + dy * dy) / (2 * SIGMA * SIGMA)).toFixed(3);
      });
    };
    const loop = () => {
      paint();
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => {
      mx = -1e5;
      my = -1e5;
      paint();
      cancelAnimationFrame(raf);
      raf = 0;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="integrations"
      aria-labelledby="integrations-heading"
      className="relative bg-white py-14 sm:py-24 overflow-hidden"
    >
      <style>{REVEAL_CSS}</style>
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" aria-hidden />

      {/* Subtle emerald ghost trail following the cursor over the logo wall */}
      <GhostCursor
        color="#0B6B4F"
        theme="light"
        size={60}
        trailLength={38}
        inertia={0.5}
        turbulence={0.4}
        drift={0.2}
        detail={0.8}
        grainIntensity={0.04}
        bloomStrength={0.35}
        brightness={0.9}
        clickPuff
        intro
        zIndex={30}
        fadeDelayMs={900}
        fadeDurationMs={1400}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ─────────────────────────────────── */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E4E2D8] bg-[#F7F7F2] text-xs font-semibold text-[#4B5563] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B] animate-pulse-green" />
              Integrations
            </div>
            <h2
              id="integrations-heading"
              className="text-[26px] sm:text-[40px] lg:text-[50px] font-bold text-[#111827] tracking-[-0.03em] leading-[1.1]"
            >
              Works with the tools{" "}
              <em className="font-serif italic font-normal text-[#043B2C] not-italic">
                you already use.
              </em>
            </h2>
          </div>

          <div className="flex flex-col lg:pt-3">
            <p className="text-[15px] sm:text-[17px] text-[#4B5563] leading-relaxed">
              Messages, payments, leads, orders and files flow into one CODIIC
              workspace — automatically, in real time. Connect once, and
              everything stays in sync.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenGetStarted}
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111827] hover:bg-[#064E3B] text-white text-sm font-bold transition-all duration-200 active:scale-[0.97] cursor-pointer shadow-lg shadow-black/10 hover:shadow-[#064E3B]/25"
              >
                Connect your tools
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <p className="text-[13px] font-semibold text-[#4B5563]">
                All included — <span className="text-[#043B2C] font-extrabold">start free</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── SVG Network — Desktop ──────────────────── */}
        <div
          className="hidden sm:block mt-12 lg:mt-14 w-full select-none"
          style={{ height: "clamp(300px, 40vw, 460px)" }}
          aria-hidden="true"
        >
          <NetworkSVG
            tiles={TILES_DESKTOP} hub={HUB_D}
            vw={860} vh={480} tileSize={62} hubSize={34}
            isInView={isInView} reducedMotion={reducedMotion}
          />
        </div>

        {/* ── SVG Network — Mobile (tight height) ────── */}
        <div
          className="sm:hidden mt-6 w-full select-none"
          style={{ height: "260px" }}
          aria-hidden="true"
        >
          <NetworkSVG
            tiles={TILES_MOBILE} hub={HUB_M}
            vw={370} vh={340} tileSize={44} hubSize={22}
            isInView={isInView} reducedMotion={reducedMotion}
          />
        </div>

        {/* ══════════════════════════════════════════════
            Multi-row logo marquee — alternating directions;
            cursor spotlight reveals each logo in colour
        ══════════════════════════════════════════════ */}
        <div
          ref={marqueeRef}
          id="integrations-list"
          className="relative mt-12 sm:mt-14 overflow-hidden select-none"
          aria-label="All integrations"
        >
          <div className="flex flex-col gap-3 sm:gap-4">
            {[
              { items: LOGO_ROW, cls: "int-marquee" },
              { items: [...LOGO_ROW.slice(5), ...LOGO_ROW.slice(0, 5)], cls: "int-marquee int-marquee-rev" },
            ].map((row, ri) => (
              <div key={ri} className={`${row.cls} flex w-max`}>
                {[0, 1, 2].map((copy) => (
                  <div key={copy} className="flex" aria-hidden={ri > 0 || copy > 0 || undefined}>
                    {row.items.map((item) => {
                      return (
                        <div
                          key={`${ri}-${copy}-${item.name}`}
                          title={item.name}
                          aria-label={item.name}
                          className="group flex items-center justify-center w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0 mr-3 sm:mr-4 rounded-2xl sm:rounded-[20px] bg-[#D8EEF9] hover:bg-[#CEEAF7] border border-[#BCE1F5] hover:border-[#9FD4F1] transition-all duration-300 hover:shadow-[0_12px_32px_-8px_rgba(17,24,39,0.15)]"
                        >
                          <span className="int-icon relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white ring-1 ring-black/[0.08] flex items-center justify-center shadow-xs group-hover:shadow-md transition-all duration-300">
                            <IntegrationLogo logo={item.logo} className="int-icon-dim w-5 h-5 sm:w-6 sm:h-6" />
                            <IntegrationLogo logo={item.logo} className="int-icon-color w-5 h-5 sm:w-6 sm:h-6 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* soft edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-white via-white/70 to-transparent" aria-hidden />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-white via-white/70 to-transparent" aria-hidden />
        </div>

        {/* ── Trust line ─────────────────────────────── */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-[11.5px] text-[#6B7280] text-center">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827]">
            <Lock className="w-3 h-3 text-[#064E3B]" aria-hidden="true" />
            Official Meta Tech Partner · 256-Bit SSL · GDPR &amp; Global Tax Ready · AWS Cloud Hosted
          </span>
          <span className="hidden sm:inline text-[#C9CFC0]">•</span>
          <span>Brand names and logos belong to their respective owners.</span>
        </div>
      </div>
    </section>
  );
};
