"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, ChevronDown, ChevronRight, ExternalLink, SlidersHorizontal } from "lucide-react";
import { AD_CAPABILITIES, AD_FAQ, AD_TOOLS, AD_WORKFLOW, CTAS, FORMATS, NICHES, RADAR_SAMPLES } from "@/data/ad-intelligence";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const TITLE = "text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d6e5db] bg-white px-5 py-2.5 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#eef7ee]";
const SELECT = "mt-1 min-h-10 w-full min-w-0 rounded-xl border border-white/15 bg-[#173d31] px-2 text-xs font-semibold text-white";
const DEMO_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const DEMO_URL = DEMO_NUMBER.length >= 10 && DEMO_NUMBER.length <= 15
  ? "https://wa.me/" + DEMO_NUMBER + "?text=" + encodeURIComponent("Hi CODIIC, I’d like to request an early-access demo of Ad & Product Intelligence.")
  : null;
type Sample = (typeof RADAR_SAMPLES)[number];

function CreativeCard({ sample }: { sample: Sample }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22 }} className="group min-w-0 overflow-hidden rounded-2xl border border-[#dde9dd] bg-white text-[#142c23]">
      <div className="relative isolate flex min-h-44 flex-col justify-between gap-6 overflow-hidden bg-[#163529] p-3.5 text-white sm:min-h-48 sm:p-4">
        <Image src={sample.image} alt="" fill sizes="(max-width: 640px) 94vw, (max-width: 1024px) 47vw, 390px"
          className="absolute -z-20 object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.04]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#081a14] via-[#081a14]/65 to-[#081a14]/25" />
        <div className="flex flex-wrap items-start justify-between gap-1.5">
          <span className="rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-[#234c39]">{sample.format}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-1.5" aria-label="Example Meta placement">
            <Image src="/integrations/facebook.svg" alt="Facebook" width={14} height={14} />
            <Image src="/integrations/instagram.svg" alt="Instagram" width={14} height={14} />
          </span>
        </div>
        <div>
          <p className="max-w-[18ch] text-balance text-xl font-bold leading-[1.12] tracking-tight sm:text-[1.65rem]">{sample.headline}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1.5 text-[11px] font-bold text-[#183b2d]">
            {sample.cta === "Send WhatsApp Message" && <Image src="/integrations/whatsapp-business.png" alt="" width={14} height={14} />}
            {sample.cta}
          </span>
        </div>
      </div>
      <div className="p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span className="rounded-full bg-[#e7f3e4] px-2 py-1 text-[#0d5b40]">{sample.indicator}</span>
          <span className="rounded-full bg-[#eef3ed] px-2 py-1 text-[#486356]">{sample.days >= 60 ? "60+ days active" : sample.days + " days active"}</span>
        </div>
        <h3 className="mt-2.5 text-base font-bold tracking-tight">{sample.title}</h3>
        <dl className="mt-2 space-y-1.5">
          {sample.metrics.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[0.85fr_1.15fr] gap-2 border-b border-[#ecf2eb] pb-1.5 text-xs">
              <dt className="leading-snug text-[#496657]">{label}</dt><dd className="min-w-0 text-right font-bold leading-snug">{value}</dd>
            </div>
          ))}
        </dl>
        <details className="group/funnel mt-2.5 rounded-xl border border-[#dce8dc] bg-[#f4f8f3]">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 p-2.5 text-xs font-bold text-[#08745a] [&::-webkit-details-marker]:hidden">
            Inspect funnel <ChevronDown aria-hidden size={16} className="shrink-0 motion-safe:transition-transform group-open/funnel:rotate-180" />
          </summary>
          <div className="border-t border-[#e5eee4] p-2.5">
            <ol aria-label="Post-click path" className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#274737]">
              {sample.route.map((step, index) => <li key={step} className="flex items-center gap-1.5">{index > 0 && <ChevronRight aria-hidden size={12} />}{step}</li>)}
            </ol>
            <p className="mt-2 text-xs leading-relaxed text-[#496657]">{sample.breakdown}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#496657]">{sample.next}</p>
          </div>
        </details>
        <a href={sample.action.href} className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[#08745a] hover:underline">{sample.action.name} <ExternalLink aria-hidden size={13} className="shrink-0" /></a>
      </div>
    </motion.article>
  );
}

function CreativeRadar() {
  const [niche, setNiche] = useState<(typeof NICHES)[number]>(NICHES[0]);
  const [format, setFormat] = useState("all");
  const [age, setAge] = useState(0);
  const [cta, setCta] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const filtersActive = niche !== NICHES[0] || format !== "all" || age > 0 || cta !== "all";
  const matches = RADAR_SAMPLES.filter((sample) =>
    (niche === NICHES[0] || sample.niche === niche) &&
    (format === "all" || sample.format === format) &&
    sample.days >= age &&
    (cta === "all" || sample.cta === cta),
  );
  const visible = showAll || filtersActive ? matches : matches.slice(0, 3);

  function resetFilters() {
    setNiche(NICHES[0]);
    setFormat("all");
    setAge(0);
    setCta("all");
    setShowAll(false);
  }

  return (
    <section id="creative-radar" aria-labelledby="radar-title" className="relative isolate scroll-mt-24 rounded-[1.75rem] border border-[#1c493b] bg-[#102f29] p-3 text-white shadow-[0_32px_70px_-26px_#064e3b80] ring-4 ring-white/70 sm:p-5 lg:p-6">
      <div aria-hidden className="absolute inset-0 -z-10 rounded-[inherit] bg-[radial-gradient(ellipse_at_top_right,#2b634e,transparent_62%)]" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="radar-title" className="flex items-center gap-2.5 text-lg font-bold tracking-tight sm:text-2xl">
          <Image src="/icons/ad-library.svg" alt="" width={28} height={28} className="shrink-0 rounded-lg bg-white p-1" /> Creative &amp; Product Radar
        </h2>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">Illustrative data</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[#c7e0d0] sm:text-sm">Try the filters and inspect the path after the click. Creatives and metrics are examples.</p>
      <div role="group" aria-label="Filter by niche" className="mt-3 flex flex-wrap gap-1.5">
        {NICHES.map((item) => (
          <button key={item} type="button" aria-pressed={niche === item} onClick={() => setNiche(item)}
            className="min-h-9 rounded-full border border-white/20 px-2.5 py-1.5 text-xs font-bold text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7] aria-pressed:bg-[#d6f5a7] aria-pressed:text-[#102f29] sm:px-3.5">
            {item}
          </button>
        ))}
      </div>
      <div className="mt-3 grid min-w-0 grid-cols-2 gap-2 rounded-xl border border-white/12 bg-white/5 p-2.5 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto] sm:items-end">
        <label className="min-w-0 text-[11px] font-bold text-[#c7e0d0]">Format<select className={SELECT} value={format} onChange={(event) => setFormat(event.currentTarget.value)}><option value="all">All formats</option>{FORMATS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="min-w-0 text-[11px] font-bold text-[#c7e0d0]">Days active<select className={SELECT} value={age} onChange={(event) => setAge(Number(event.currentTarget.value))}><option value={0}>Any duration</option>{[14, 30, 60].map((days) => <option key={days} value={days}>{days}+ days</option>)}</select></label>
        <label className="min-w-0 text-[11px] font-bold text-[#c7e0d0]">Call to action<select className={SELECT} value={cta} onChange={(event) => setCta(event.currentTarget.value)}><option value="all">All CTAs</option>{CTAS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <button type="button" onClick={resetFilters} className="inline-flex min-h-10 items-center justify-center gap-1.5 self-end rounded-xl px-2 text-xs font-bold text-[#d6f5a7] hover:bg-white/10"><SlidersHorizontal aria-hidden size={14} /> Reset filters</button>
      </div>
      <p role="status" className="mt-2.5 text-[11px] font-semibold text-[#c7e0d0]">
        {visible.length === 0 ? "No matching examples" : "Showing " + visible.length + " of " + matches.length + " examples"}
      </p>
      {visible.length > 0 ? (
        <div className="mt-2.5 grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((sample) => <CreativeCard key={sample.id} sample={sample} />)}
        </div>
      ) : (
        <div className="mt-2.5 rounded-xl border border-dashed border-white/20 p-5 text-sm text-[#c7e0d0]">
          Try a broader niche, a shorter duration, or a different format.
        </div>
      )}
      {!filtersActive && !showAll && matches.length > visible.length && (
        <button type="button" onClick={() => setShowAll(true)} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 px-3.5 text-xs font-bold text-[#d6f5a7] hover:bg-white/10">Show all {matches.length} examples <ArrowDown aria-hidden size={14} /></button>
      )}
    </section>
  );
}

function AdHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_60%_23%,#d6edda,transparent_66%),linear-gradient(180deg,#f8fbf4,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_at_54%_34%,black,transparent_70%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#496657]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <Link href="/#tools" className="hover:underline">Platform</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page">Ad &amp; Product Intelligence</span>
        </nav>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="mx-auto my-8 max-w-5xl text-center sm:my-10">
          <p className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-[#d0e4d4] bg-white/85 px-3 py-1.5 text-xs font-bold text-[#075940]">
            <Image src="/icons/ad-library.svg" alt="" width={19} height={19} /> Ad &amp; Product Intelligence
          </p>
          <h1 className="text-balance text-[clamp(2rem,6.2vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.058em] text-[#142c23]">
            Find products and ads worth testing. <em className="font-serif font-normal text-[#08745a]">See what happens after the click.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[67ch] text-[15px] leading-relaxed text-[#365447] sm:text-lg">
            Compare Meta and Click-to-WhatsApp creatives, study offers and product saturation, then build your own landing page, store, or WhatsApp funnel in CODIIC.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-[359px]:grid">
            <a href={DEMO_URL ?? "#ad-early-access"} className={PRIMARY}>{DEMO_URL ? "Request an early-access demo" : "Explore early access"} <ArrowRight aria-hidden size={16} /></a>
            <a href="#creative-radar" className={SECONDARY}>Try Product Radar <ArrowDown aria-hidden size={16} /></a>
          </div>
          <p className="mt-3 text-xs font-semibold text-[#496657]">Early-access preview · Meta &amp; CTWA · Product saturation · Funnel destinations</p>
        </motion.div>
        <CreativeRadar />
      </div>
    </section>
  );
}


function IntelligenceCapabilities() {
  return (
    <section aria-labelledby="ad-capabilities-title" className="py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="ad-capabilities-title" className={TITLE}>Know what to look for in an ad.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Review the creative, product, and funnel together before putting budget behind a test.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AD_CAPABILITIES.map(({ title, detail, icon }, index) => (
            <Reveal key={title} delay={(index % 3) * 55}>
              <article className="h-full rounded-2xl border border-[#dce8dc] bg-white p-4 transition-colors hover:border-[#8aba9e] sm:p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-[#edf5ec]"><Image src={icon} alt="" width={27} height={27} /></span>
                <h3 className="mt-3 font-bold tracking-tight text-[#142c23]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#496657]">{detail}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ResearchWorkflow() {
  const [active, setActive] = useState(0);
  const step = AD_WORKFLOW[active];
  const reduceMotion = useReducedMotion();
  return (
    <section aria-labelledby="ad-workflow-title" className="pb-14 sm:pb-20">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#102f29] p-5 text-white sm:p-9 lg:p-11">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#27614b,transparent_65%)]" />
          <h2 id="ad-workflow-title" className={TITLE}>From shortlist to launch in three steps.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#c5dfd0] sm:text-base">Use the radar to decide what to test, then open the tools that build and track your own campaign.</p>
          <div className="mt-6 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <ol className="space-y-1.5">
              {AD_WORKFLOW.map(({ title }, index) => (
                <li key={title}>
                  <button type="button" onClick={() => setActive(index)} aria-pressed={index === active}
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left text-xs font-semibold leading-snug text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7]/60 aria-pressed:bg-[#d6f5a7]/14 sm:text-sm">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/12 text-[11px] font-bold text-[#d6f5a7]">{index + 1}</span>
                    <span className="min-w-0 flex-1">{title}</span><ChevronRight aria-hidden size={15} className="shrink-0 text-[#d6f5a7]" />
                  </button>
                </li>
              ))}
            </ol>
            <div aria-live="polite" className="min-w-0 rounded-2xl border border-white/15 bg-[#1b4236] p-4 sm:p-6">
              <motion.div key={step.title} initial={reduceMotion ? false : { opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}>
                <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#d6e7dd]">{step.detail}</p>
                {step.links.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {step.links.map(({ name, href }) => <a key={href} href={href} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-[#d6f5a7] hover:bg-white/10">{name} <ExternalLink aria-hidden size={12} /></a>)}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const COMPARISON = [
  { title: "Ad research tools", icon: "/icons/advertiser-tracker.svg", points: ["Browse creatives and compare advertisers, offers, and formats.", "Carry your shortlist into a page builder, messaging workspace, or CRM when it’s time to test."] },
  { title: "CODIIC’s connected workflow", icon: "/icons/integrations.svg", points: ["Explore examples for Indian D2C, Click-to-WhatsApp, and service funnels.", "Build the next step in CODIIC using the Website Builder, catalog, WhatsApp Inbox, and CRM 360. Research access is in preview."] },
];

function ResearchComparison() {
  return (
    <section aria-labelledby="ad-comparison-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER}>
        <h2 id="ad-comparison-title" className={TITLE}>What happens after the research?</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {COMPARISON.map(({ title, icon, points }, index) => (
            <article key={title} className={"rounded-2xl border p-4 sm:p-6 " + (index === 0 ? "border-[#e0e8df] bg-white" : "border-[#b7d5bf] bg-[#e7f3e5]")}>
              <h3 className="flex items-center gap-2 text-lg font-bold"><Image src={icon} alt="" width={25} height={25} /> {title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#365447]">{points.map((point) => <li key={point}>{point}</li>)}</ul>
            </article>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className={SECONDARY} href={AD_TOOLS.website}>Open Website Builder <ExternalLink aria-hidden size={14} /></a>
          <a className={SECONDARY} href={AD_TOOLS.whatsapp}>Open WhatsApp Inbox <ExternalLink aria-hidden size={14} /></a>
        </div>
      </div>
    </section>
  );
}

function IntelligenceFaq() {
  return (
    <section aria-labelledby="ad-faq-title" className="py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-12"}>
        <h2 id="ad-faq-title" className={TITLE}>Common questions.</h2>
        <div className="space-y-2.5">
          {AD_FAQ.map(([question, answer]) => (
            <details key={question} className="group rounded-2xl border border-[#dce8dc] bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown aria-hidden size={17} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
              </summary>
              <p className="border-t border-[#e5eee3] px-4 py-3 text-sm leading-relaxed text-[#496657]">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AdIntelligenceSections() {
  return (
    <>
      <AdHero />
      <IntelligenceCapabilities />
      <ResearchWorkflow />
      <ResearchComparison />
      <IntelligenceFaq />
      <section id="ad-early-access" aria-labelledby="ad-access-title" className="scroll-mt-24 border-t border-emerald-950/10 bg-[#e6f2df] py-10 sm:py-14">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-5"}>
          <div>
            <h2 id="ad-access-title" className={TITLE}>Ad &amp; Product Intelligence early access.</h2>
            <p className="mt-2 max-w-xl text-[#496657]">{DEMO_URL ? "Tell the CODIIC team which niche or funnel you want to explore." : "Try the sample radar, then see how to build a landing page or storefront in CODIIC."}</p>
          </div>
          {DEMO_URL
            ? <a className={PRIMARY} href={DEMO_URL}>Request an early-access demo <ArrowRight aria-hidden size={16} /></a>
            : <Link className={PRIMARY} href="/platform/website-builder">Explore Website Builder <ArrowRight aria-hidden size={16} /></Link>}
        </div>
      </section>
    </>
  );
}
