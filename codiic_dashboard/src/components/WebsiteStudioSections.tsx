"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, ArrowUp, Check, ChevronDown, ChevronRight, ExternalLink,
  GraduationCap, Globe, LockKeyhole, Monitor, Plus, Smartphone, Sparkles, Tablet, Utensils,
} from "lucide-react";
import { BUILDER_LOGIN, MODULES, STUDIO_BLOCKS, THEMES, VISITOR_FLOWS, WORKFLOW } from "@/data/website-builder";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const HEADING = "text-3xl font-bold tracking-[-0.045em] leading-[1.07] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d9e3d9] bg-white px-5 py-3 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#f1f7f1]";
const DEVICES = [
  { name: "Desktop", icon: Monitor, width: "max-w-full", columns: "grid-cols-3" },
  { name: "Tablet", icon: Tablet, width: "max-w-[78%]", columns: "grid-cols-2" },
  { name: "Mobile", icon: Smartphone, width: "max-w-[14rem] sm:max-w-[58%]", columns: "grid-cols-1" },
];
const DEFAULT_BLOCKS = [0, 1, 2];

const SECTION_LINKS = [
  { href: "#themes", label: "Themes & AI", icon: "/icons/shop-library.svg" },
  { href: "#workflow", label: "Build & publish", icon: "/icons/website-builder.svg" },
  { href: "#visitor-activity", label: "Leads, orders & bookings", icon: "/icons/workflow-automation.svg" },
  { href: "#website-modules", label: "Dashboard modules", icon: "/icons/integrations.svg" },
];

const FLOW_ARTWORK = [
  ["/icons/website-builder.svg", "/icons/customer-crm.svg", "/icons/workflow-automation.svg"],
  ["/icons/product-library.svg", "/icons/sales-tracker.svg", "/integrations/whatsapp-business.png"],
  ["/icons/website-builder.svg", "/icons/professional-services.svg", "/integrations/whatsapp-business.png"],
];

function StudioPreview() {
  const [device, setDevice] = useState(0);
  const [blocks, setBlocks] = useState(DEFAULT_BLOCKS);
  const [selectedBlock, setSelectedBlock] = useState<number | null>(0);
  const { width, columns } = DEVICES[device];
  const selectedPosition = blocks.findIndex((block) => block === selectedBlock);

  function toggleBlock(index: number) {
    const active = blocks.includes(index);
    const next = active ? blocks.filter((block) => block !== index) : [...blocks, index];
    setBlocks(next);
    setSelectedBlock(active ? (next[0] ?? null) : index);
  }

  function moveBlock(direction: -1 | 1) {
    const nextPosition = selectedPosition + direction;
    if (selectedPosition < 0 || nextPosition < 0 || nextPosition >= blocks.length) return;
    const next = [...blocks];
    [next[selectedPosition], next[nextPosition]] = [next[nextPosition], next[selectedPosition]];
    setBlocks(next);
  }

  return (
    <div id="studio-demo" className="relative min-w-0 scroll-mt-24 rounded-[1.65rem] border border-[#174538] bg-[#102f29] p-2 text-white shadow-[0_32px_75px_-26px_#064e3b80] ring-4 ring-white/65 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-3 pt-2 sm:px-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Image src="/codiic-icon.png" alt="" width={24} height={24} className="rounded-md" />
          Studio preview
        </div>
        <div role="group" aria-label="Preview device" className="flex gap-1 rounded-full bg-black/25 p-1">
          {DEVICES.map(({ name, icon: Icon }, index) => (
            <button key={name} type="button" aria-label={name} title={name} aria-pressed={device === index} onClick={() => setDevice(index)}
              className={"flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2 transition-colors xl:px-2.5 " + (device === index ? "bg-[#d6f5a7] text-[#102f29]" : "text-emerald-100/75 hover:bg-white/10 hover:text-white")}>
              <Icon aria-hidden size={16} />
              <span aria-hidden className="hidden text-[11px] font-bold xl:inline">{name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid min-w-0 overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-[minmax(9rem,0.75fr)_minmax(0,2fr)]">
        <div className="min-w-0 bg-[#173b33] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-emerald-100">Page blocks</p>
            <button type="button" className="text-[11px] text-emerald-200 underline-offset-4 hover:underline" onClick={() => { setBlocks(DEFAULT_BLOCKS); setSelectedBlock(0); }}>Reset demo</button>
          </div>
          <div className="mt-2 flex max-w-full flex-wrap gap-1.5 sm:flex-col">
            {STUDIO_BLOCKS.map(({ name, icon: Icon }, index) => {
              const active = blocks.includes(index);
              const Indicator = active ? Check : Plus;
              return (
                <button key={name} type="button" aria-pressed={active} onClick={() => toggleBlock(index)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/10 px-2 py-1 text-left text-[11px] leading-snug text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-emerald-300/45 aria-pressed:bg-emerald-300/10 sm:min-h-9">
                  <Icon aria-hidden size={13} className="shrink-0 text-emerald-200" />
                  <span className="flex-1">{name}</span>
                  <Indicator aria-hidden size={12} className="shrink-0 text-emerald-200" />
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-emerald-100/75">Toggle a block to add or remove it.</p>
        </div>
        <div className="min-w-0 bg-[#edf2eb] px-2 py-3 text-[#172b23] sm:px-3">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <p className="min-w-0 truncate text-[11px] font-semibold">
              {selectedBlock === null ? "Select a block to reorder" : STUDIO_BLOCKS[selectedBlock].name}
            </p>
            <div role="group" aria-label="Move selected block" className="flex shrink-0 gap-1">
              <button type="button" title="Move block up" aria-label="Move block up" disabled={selectedPosition <= 0} onClick={() => moveBlock(-1)} className="rounded-md bg-white p-1.5 hover:bg-emerald-100 disabled:opacity-35"><ArrowUp aria-hidden size={13} /></button>
              <button type="button" title="Move block down" aria-label="Move block down" disabled={selectedPosition < 0 || selectedPosition >= blocks.length - 1} onClick={() => moveBlock(1)} className="rounded-md bg-white p-1.5 hover:bg-emerald-100 disabled:opacity-35"><ArrowDown aria-hidden size={13} /></button>
            </div>
          </div>
          <div className="h-[280px] overflow-y-auto rounded-xl bg-[#dce7db] bg-[radial-gradient(#a7beaa_1px,transparent_1px)] bg-size-[12px_12px] p-2 sm:h-[340px] sm:p-3">
            <div className={"mx-auto w-full overflow-hidden rounded-lg bg-white shadow-sm motion-safe:transition-[max-width] motion-safe:duration-300 " + width}>
              <div className="flex items-center gap-1.5 border-b border-emerald-950/10 px-2.5 py-2 text-[10px] font-bold">
                <LockKeyhole aria-hidden size={12} className="shrink-0 text-[#0b7255]" /> <span className="truncate">Fieldwork Supply</span>
              </div>
              <div className="grid gap-2 p-2">
                {blocks.map((index) => {
                  const { name, detail, icon: Icon } = STUDIO_BLOCKS[index];
                  return (
                    <button key={name} type="button" aria-label={"Select " + name} aria-pressed={selectedBlock === index} onClick={() => setSelectedBlock(index)}
                      className="min-w-0 overflow-hidden rounded-md border border-[#dfe8de] text-left transition-colors hover:border-[#08745a] aria-pressed:border-[#08745a] aria-pressed:ring-1 aria-pressed:ring-[#08745a]">
                      {index === 0 ? (
                        <span className="relative flex min-h-32 items-end bg-[#19352a] p-3 text-white">
                          <Image src="/images/industries/retail.jpg" alt="" fill sizes="(max-width: 640px) 80vw, 460px" className="object-cover" />
                          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0a1c15] via-[#0a1c15]/55 to-transparent" />
                          <span className="relative text-sm font-bold leading-tight sm:text-lg">Everyday pieces,<br /> made to last.</span>
                        </span>
                      ) : (
                        <span className="block px-2.5 py-2">
                          <span className="flex items-center gap-1.5 text-[11px] font-bold"><Icon aria-hidden size={12} className="shrink-0 text-[#08745a]" />{name}</span>
                          <span className="mt-1 block text-[10px] leading-snug text-[#466458]">{detail}</span>
                          {index === 1 && <span className={"mt-2 grid gap-1.5 " + columns}>{["Jackets", "Shirts", "Accessories"].map((item) => <span key={item} className="truncate rounded bg-[#eaf3e8] p-1 text-[9px] font-semibold">{item}</span>)}</span>}
                        </span>
                      )}
                    </button>
                  );
                })}
                {blocks.length === 0 && <p className="p-2 text-xs text-[#466458]">Add a block to see it here.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BuilderHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-6 pt-6 sm:pb-9 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_30%,#d6f1dd_0%,transparent_62%),linear-gradient(180deg,#f9fbf5,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-30 [mask-image:radial-gradient(ellipse_at_73%_35%,black,transparent_70%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#476455]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <Link href="/#tools" className="hover:underline">Platform</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page" className="text-[#162e24]">Website Builder</span>
        </nav>
        <div className="grid min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.15fr)] lg:gap-12">
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.45 }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#cfe3d4] bg-white/80 px-3 py-1.5 text-sm font-bold text-[#08745a]">
              <Image src="/icons/website-builder.svg" alt="" width={19} height={19} /> CODIIC Website Builder
            </p>
            <h1 className="mt-4 max-w-[17ch] text-balance text-[clamp(2.25rem,7vw,5.1rem)] font-bold leading-[1.01] tracking-[-0.065em] text-[#12261f]">
              Build your website. <em className="font-serif font-normal text-[#08745a]">Run it from CODIIC.</em>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#3c5a4d] sm:text-lg">
              Start with an industry theme or generate a landing page with AI. Edit it visually, publish on your own domain, and manage the leads, orders, and bookings it brings in.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5 max-[359px]:grid">
              <a className={PRIMARY} href={BUILDER_LOGIN}>Start building <ArrowRight aria-hidden size={17} /></a>
              <a className={SECONDARY} href="#workflow">See how it works <ArrowDown aria-hidden size={16} /></a>
            </div>
          </motion.div>
          <StudioPreview />
        </div>
        <nav aria-label="On this page" className="mt-7 grid grid-cols-2 gap-2 sm:mt-10 lg:grid-cols-4">
          {SECTION_LINKS.map(({ href, label, icon }) => (
            <a key={href} href={href} className="group flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl border border-[#dce8dc] bg-white/75 p-2.5 text-xs font-bold leading-tight text-[#254437] transition-colors hover:border-[#8aba9e] hover:bg-white sm:text-sm">
              <Image src={icon} alt="" width={26} height={26} className="shrink-0" />
              <span className="flex-1">{label}</span>
              <ChevronRight aria-hidden size={15} className="hidden shrink-0 text-[#08745a] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 min-[400px]:block" />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

function CreationPaths() {
  const [path, setPath] = useState("theme");
  const [themeIndex, setThemeIndex] = useState(0);
  const theme = THEMES[themeIndex];
  const reduceMotion = useReducedMotion();
  return (
    <section id="themes" aria-labelledby="website-start-title" className="scroll-mt-24 py-14 sm:py-22">
      <div className={CONTAINER}>
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <h2 id="website-start-title" className={HEADING}>Two ways to start.</h2>
              <p className="mt-3 max-w-2xl text-[#496156]">Choose a ready-made site structure or generate the first draft of a campaign page from a brief.</p>
            </div>
            <div role="group" aria-label="Creation path" className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-[#dce8dc] bg-[#eaf2e9] p-1 sm:w-auto">
              <button type="button" aria-pressed={path === "theme"} onClick={() => setPath("theme")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs font-bold leading-tight text-[#254437] transition-colors hover:bg-white/60 aria-pressed:bg-white aria-pressed:shadow-sm sm:px-4 sm:text-sm">
                <Image src="/icons/shop-library.svg" alt="" width={21} height={21} className="shrink-0" /> Start with a theme
              </button>
              <button type="button" aria-pressed={path === "ai"} onClick={() => setPath("ai")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs font-bold leading-tight text-[#254437] transition-colors hover:bg-white/60 aria-pressed:bg-white aria-pressed:shadow-sm sm:px-4 sm:text-sm">
                <Image src="/icons/magic-ai-search.svg" alt="" width={21} height={21} className="shrink-0" /> Generate with AI
              </button>
            </div>
          </div>
        </Reveal>
        <div className="mt-6 overflow-hidden rounded-[1.6rem] border border-emerald-950/10 bg-white shadow-sm">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={path} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}
              className="grid min-w-0 gap-5 p-4 sm:p-6 lg:grid-cols-[0.9fr_1.15fr] lg:items-center lg:p-8">
              {path === "theme" ? (
                <>
                  <div>
                    <div role="group" aria-label="Theme industry" className="flex flex-wrap gap-2">
                      {THEMES.map(({ id, category, artwork }, index) => (
                        <button key={id} type="button" aria-pressed={themeIndex === index} onClick={() => setThemeIndex(index)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dce7dd] px-2.5 py-2 text-xs font-semibold text-[#315145] transition-colors hover:bg-[#eff7ef] aria-pressed:border-[#0b7255] aria-pressed:bg-[#e4f4e7] aria-pressed:text-[#064E3B]">
                          {artwork ? <Image src={artwork} alt="" width={16} height={16} /> : id === "education" ? <GraduationCap aria-hidden size={16} /> : <Utensils aria-hidden size={16} />}
                          {category}
                        </button>
                      ))}
                    </div>
                    <h3 className="mt-5 text-2xl font-bold tracking-tight">{theme.name}</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#496156]">{theme.description} Open Themes in your dashboard to preview the full layout and select Use Theme.</p>
                    <a className={PRIMARY + " mt-5"} href={BUILDER_LOGIN}>Open dashboard <ArrowRight aria-hidden size={16} /></a>
                  </div>
                  <div className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-[#f3f7f1]">
                    <div className="flex items-center gap-2 border-b border-emerald-950/10 px-4 py-2 text-xs font-semibold text-[#496156]">
                      <span aria-hidden className="flex gap-1"><span className="size-1.5 rounded-full bg-[#d69e87]" /><span className="size-1.5 rounded-full bg-[#dfc68d]" /><span className="size-1.5 rounded-full bg-[#97bba0]" /></span>
                      Sample theme preview
                    </div>
                    <motion.div key={theme.id} initial={reduceMotion ? false : { opacity: 0.6 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}
                      className="relative flex min-h-56 items-end overflow-hidden bg-[#163529] px-5 py-6 text-white sm:min-h-64 sm:p-8">
                      <Image src={"/images/industries/" + theme.id + ".jpg"} alt="" fill sizes="(max-width: 1024px) 90vw, 630px" className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]" />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#091a13] via-[#091a13]/55 to-transparent" />
                      <div className="relative">
                        <p className="mb-1 text-xs font-bold text-[#e0efda]">{theme.name}</p>
                        <p className="max-w-[15ch] text-2xl font-bold leading-tight sm:text-4xl">{theme.headline}</p>
                        <span className="mt-3 inline-block rounded-full bg-white px-3 py-2 text-xs font-bold text-[#163529]">{theme.action}</span>
                      </div>
                    </motion.div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">Turn a campaign idea into an editable page.</h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-[#496156]">In AI Landing Page Builder, describe your business, offer, and audience. Review the generated structure in Website and edit the headlines, sections, and calls to action before publishing.</p>
                    <a className={PRIMARY + " mt-5"} href={BUILDER_LOGIN}>Open dashboard <ArrowRight aria-hidden size={16} /></a>
                  </div>
                  <div className="grid gap-3 rounded-2xl bg-[#edf6ed] p-4 sm:grid-cols-2 sm:p-5">
                    <div className="rounded-xl bg-white p-4 ring-1 ring-emerald-950/10">
                      <p className="text-sm font-bold">Example brief</p>
                      <dl className="mt-3 space-y-3 text-xs"><div><dt className="font-bold text-[#08745a]">Business</dt><dd>Local fitness studio</dd></div><div><dt className="font-bold text-[#08745a]">Offer</dt><dd>Free trial class</dd></div><div><dt className="font-bold text-[#08745a]">Audience</dt><dd>Beginners looking for group workouts</dd></div></dl>
                    </div>
                    <div className="rounded-xl bg-[#10382d] p-4 text-white">
                      <p className="flex items-center gap-2 text-sm font-bold"><Sparkles aria-hidden size={16} className="text-[#d6f5a7]" /> Example editable draft</p>
                      <p className="mt-3 text-lg font-bold leading-tight">Try your first group class free.</p>
                      <p className="mt-2 text-xs leading-relaxed text-emerald-100">Hero headline → class benefits → testimonials → trial booking form</p>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}


function WorkflowSection() {
  return (
    <section id="workflow" aria-labelledby="website-workflow-title" className="scroll-mt-24 border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14"}>
        <Reveal className="self-start">
          <h2 id="website-workflow-title" className={HEADING}>From a blank page<br className="hidden lg:block" /> to a live site.</h2>
          <p className="mt-4 max-w-md leading-relaxed text-[#496156]">Follow the same five steps in your dashboard, whether you’re creating a storefront, a service website, or an ad landing page.</p>
          <a href="#website-modules" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#08745a] hover:underline">Find every dashboard module <ArrowDown aria-hidden size={15} /></a>
        </Reveal>
        <ol className="space-y-3">
          {WORKFLOW.map(({ title, location, steps }, index) => (
            <li key={title}>
              <details open={index === 0} className="group rounded-2xl border border-[#dce7dc] bg-white transition-shadow open:border-[#a8c9b6] open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:gap-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf5ea] text-sm font-bold text-[#08745a]">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold tracking-tight">{title}</span>
                    <span className="mt-0.5 block text-xs text-[#537063]">{location}</span>
                  </span>
                  <ChevronDown aria-hidden size={18} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
                </summary>
                <dl className="space-y-3 border-t border-[#eef3ed] px-4 pb-5 pt-4 sm:px-5">
                  {steps.map(([label, detail]) => (
                    <div key={label}>
                      <dt className="text-sm font-bold text-[#20392e]">{label}</dt>
                      <dd className="mt-0.5 text-sm leading-relaxed text-[#486356]">{detail}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function VisitorFlowSection() {
  const [flowIndex, setFlowIndex] = useState(0);
  const flow = VISITOR_FLOWS[flowIndex];
  const reduceMotion = useReducedMotion();
  return (
    <section id="visitor-activity" aria-labelledby="website-flow-title" className="scroll-mt-24 py-14 sm:py-20">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-[1.9rem] bg-[#102f29] px-5 py-8 text-white sm:px-9 sm:py-11 lg:px-12">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#235b47,transparent_58%)]" />
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 id="website-flow-title" className={HEADING}>What happens after you publish?</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-[#c5dfd3]">See where visitor activity goes and where your team picks it up. Automated messages run when the corresponding workflow is configured.</p>
            </div>
            <div role="group" aria-label="Visitor activity" className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
              {VISITOR_FLOWS.map(({ title, icon: Icon }, index) => (
                <button key={title} type="button" aria-pressed={flowIndex === index} onClick={() => setFlowIndex(index)}
                  className="inline-flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-white/20 px-1.5 py-2 text-center text-xs font-bold leading-tight text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7] aria-pressed:bg-[#d6f5a7] aria-pressed:text-[#102f29] sm:min-h-10 sm:flex-row sm:gap-2 sm:rounded-full sm:px-3.5 sm:text-sm">
                  <Icon aria-hidden size={16} className="shrink-0" /> {title}
                </button>
              ))}
            </div>
          </div>
          <div aria-live="polite" className="mt-7">
            <motion.div key={flow.title} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.25 }}>
              <ol className="grid gap-3 md:grid-cols-3">
                {flow.steps.map(([destination, detail], index) => (
                  <li key={destination} className="rounded-2xl border border-white/12 bg-white/6 p-4 sm:p-5">
                    <div className="flex items-center gap-2.5 text-sm font-bold">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white">
                        <Image src={FLOW_ARTWORK[flowIndex][index]} alt="" width={24} height={24} />
                      </span>
                      {destination}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#c5dfd3]">{detail}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-5 flex items-start gap-2 text-sm font-semibold text-[#d6f5a7]"><Check aria-hidden size={17} className="mt-0.5 shrink-0" /> {flow.result}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardModules() {
  return (
    <section id="website-modules" aria-labelledby="website-module-title" className="scroll-mt-24 pb-14 pt-2 sm:pb-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="website-module-title" className={HEADING}>Know where to go in CODIIC.</h2>
          <p className="mt-3 max-w-2xl text-[#496156]">Nine dashboard modules handle everything from the first draft to your live domain.</p>
        </Reveal>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map(({ name, role, detail, artwork, icon: Icon }, index) => (
            <Reveal key={name} delay={(index % 3) * 55}>
              <article className="h-full rounded-2xl border border-[#dce7dc] bg-white p-4 shadow-[0_14px_30px_-27px_#123b2d] transition-colors hover:border-[#89b4a0] sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edf5ec] text-[#08745a]">
                    {artwork ? <Image src={artwork} alt="" width={30} height={30} /> : <Icon aria-hidden size={22} />}
                  </span>
                  <div>
                    <h3 className="font-bold tracking-tight">{name}</h3>
                    <p className="text-xs font-medium text-[#537063]">{role}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#496156]">{detail}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  ["Can I edit a theme or an AI-generated page?", "Yes. Both are starting points for the visual Website editor. You can change the layout, brand colours, fonts, content, and connected blocks before you publish."],
  ["How do I connect my own domain?", "Open Domains, add the address, and follow the DNS instructions shown for your domain. After DNS verification and SSL provisioning, publish from Website and use Open store to confirm the public site."],
  ["Where do leads, orders, and bookings show up?", "Leads go to CRM 360, checkouts go to Order Management, and bookings go to Appointments or Calendar. Set up the relevant automation if you want WhatsApp confirmations or reminders."],
];

function BuilderFaq() {
  return (
    <section aria-labelledby="studio-faq-heading" className="border-t border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-7 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14"}>
        <h2 id="studio-faq-heading" className={HEADING}>Common questions.</h2>
        <div className="space-y-3">
          {FAQS.map(([question, answer]) => (
            <details key={question} className="group rounded-2xl border border-[#dce7dc] bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-bold sm:p-5 [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown aria-hidden size={17} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
              </summary>
              <p className="border-t border-[#eef3ed] px-4 py-4 text-sm leading-relaxed text-[#496156] sm:px-5">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WebsiteStudioSections() {
  return (
    <>
      <BuilderHero />
      <CreationPaths />
      <WorkflowSection />
      <VisitorFlowSection />
      <DashboardModules />
      <BuilderFaq />
      <section aria-labelledby="website-build-cta" className="bg-[#e6f2df] py-12 sm:py-16">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-6"}>
          <div>
            <Globe aria-hidden size={23} className="mb-2.5 text-[#08745a]" />
            <h2 id="website-build-cta" className={HEADING}>Ready to build your site?</h2>
            <p className="mt-2 text-[#496156]">Open your CODIIC workspace and choose a theme or start with an AI brief.</p>
          </div>
          <a className={PRIMARY} href={BUILDER_LOGIN}>Open CODIIC <ExternalLink aria-hidden size={15} /></a>
        </div>
      </section>
    </>
  );
}
