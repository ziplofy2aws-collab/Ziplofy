"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type DragEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, Check, ChevronDown, ChevronRight, GripVertical, UserRound } from "lucide-react";
import { CRM_CAPABILITIES, CRM_LOGIN, CRM_MODULES, CRM_WORKFLOW, DEAL_SOURCES, DEMO_DEALS, PIPELINE_STAGES } from "@/data/crm-360";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const HEADING = "text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d6e5db] bg-white px-5 py-2.5 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#eef7ee]";
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

type Deal = (typeof DEMO_DEALS)[number];
type DealId = Deal["id"];
type PreviewTab = "board" | "profile";
type StageHistory = { stage: number };

const TIMELINE = [
  { title: "Submitted website form", detail: "Lead Gen Forms matched the submission to this contact.", icon: "/icons/website-builder.svg", time: "09:00" },
  { title: "Received an AI WhatsApp greeting", detail: "A configured workflow started the conversation.", icon: "/integrations/whatsapp-business.png", time: "09:01" },
  { title: "Browsed the product catalog", detail: "The customer opened a shared catalog.", icon: "/icons/product-library.svg", time: "09:08" },
  { title: "Booked an appointment", detail: "The booking was added to the contact timeline.", icon: "/icons/professional-services.svg", time: "09:30" },
];

function PipelinePreview() {
  const [tab, setTab] = useState<PreviewTab>("board");
  const [selectedId, setSelectedId] = useState<DealId>(DEMO_DEALS[0].id);
  const [history, setHistory] = useState<Partial<Record<DealId, StageHistory[]>>>({});
  const [dragging, setDragging] = useState<DealId | null>(null);
  const [dropStage, setDropStage] = useState<number | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [status, setStatus] = useState("");
  const reduceMotion = useReducedMotion();
  const selected = DEMO_DEALS.find((deal) => deal.id === selectedId) ?? DEMO_DEALS[0];
  const stageFor = (deal: Deal) => history[deal.id]?.at(-1)?.stage ?? deal.stage;

  function moveDeal(deal: Deal, stage: number) {
    if (!PIPELINE_STAGES[stage] || stageFor(deal) === stage) return;
    setHistory((current) => ({ ...current, [deal.id]: [...(current[deal.id] ?? []), { stage }] }));
    setStatus(deal.name + " moved to " + PIPELINE_STAGES[stage].name + ".");
  }

  function endDrag() {
    setDragging(null);
    setDropStage(null);
  }

  function dropDeal(event: DragEvent<HTMLElement>, stage: number) {
    event.preventDefault();
    const deal = DEMO_DEALS.find((item) => item.id === dragging);
    if (deal) moveDeal(deal, stage);
    endDrag();
  }

  function openProfile(deal: Deal, chat = false) {
    setSelectedId(deal.id);
    setShowChat(chat);
    setTab("profile");
  }

  return (
    <div id="crm-demo" className="scroll-mt-24 rounded-[1.65rem] border border-[#1c493b] bg-[#102f29] p-2 text-white shadow-[0_32px_70px_-26px_#064e3b80] ring-4 ring-white/70 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2 pb-3 sm:px-3">
        <div className="flex items-center gap-2 text-sm font-bold"><Image src="/codiic-icon.png" alt="" width={24} height={24} className="rounded-md" /> CRM 360 workspace</div>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">Interactive demo</span>
      </div>
      <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#f1f6f0] text-[#142c23]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dbe8dd] bg-white p-2.5 sm:p-3">
          <div role="group" aria-label="CRM preview screen" className="grid w-full grid-cols-2 gap-1 rounded-xl bg-[#edf4ec] p-1 sm:w-auto">
            <button type="button" aria-pressed={tab === "board"} onClick={() => setTab("board")} className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-bold leading-tight text-[#254437] aria-pressed:bg-white aria-pressed:shadow-sm sm:px-3">
              <Image src="/icons/sales-pipeline.svg" alt="" width={18} height={18} className="shrink-0" /> Pipeline Board
            </button>
            <button type="button" aria-pressed={tab === "profile"} onClick={() => setTab("profile")} className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-bold leading-tight text-[#254437] aria-pressed:bg-white aria-pressed:shadow-sm sm:px-3">
              <Image src="/icons/customer-crm.svg" alt="" width={18} height={18} className="shrink-0" /> CRM 360 Profile
            </button>
          </div>
          <button type="button" onClick={() => { setHistory({}); setSelectedId(DEMO_DEALS[0].id); setShowChat(false); setStatus("Demo reset."); }} className="min-h-8 rounded-lg px-2 text-xs font-semibold text-[#08745a] hover:underline">Reset demo</button>
        </div>
        <p role="status" className="sr-only">{status}</p>
        <motion.div key={tab} initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}>
          {tab === "board" ? (
            <div className="p-2.5 sm:p-4">
              <p className="mb-3 text-xs text-[#496657]">Drag a deal to another column, or use its stage menu to move it.</p>
              <div className="grid min-w-0 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {PIPELINE_STAGES.map(({ name, accent, dot }, index) => {
                  const deals = DEMO_DEALS.filter((deal) => stageFor(deal) === index);
                  const total = deals.reduce((value, deal) => value + deal.value, 0);
                  return (
                    <section key={name} aria-label={name} onDragOver={(event) => {
                      if (!dragging) return;
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                      setDropStage(index);
                    }} onDrop={(event) => dropDeal(event, index)}
                      className={"min-w-0 rounded-xl border p-2.5 transition-colors " + (dropStage === index ? "border-[#08745a] bg-[#dff0e0]" : "border-[#dbe8dd] bg-[#eaf1e9]")}>
                      <div className="mb-2 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold">
                        <span className={"size-2 shrink-0 rounded-full " + dot} /><h3 className="min-w-0 flex-1 leading-tight">{name}</h3><span className={"rounded-md px-1.5 py-1 tabular-nums " + accent}>{inr.format(total)}</span>
                      </div>
                      <div className="space-y-2">
                        {deals.map((deal) => {
                          const source = DEAL_SOURCES[deal.source];
                          return (
                            <article key={deal.id} className="min-w-0 rounded-lg border border-[#dce8dc] bg-white p-2.5 shadow-xs">
                              <div className="flex min-w-0 items-start justify-between gap-1">
                                <div className="min-w-0">
                                  <button type="button" onClick={() => openProfile(deal)} className="block text-left text-sm font-bold leading-tight text-[#142c23] hover:text-[#08745a] hover:underline">{deal.name}</button>
                                  <p className="mt-0.5 text-[11px] leading-tight text-[#496657]">{deal.organisation}</p>
                                </div>
                                <span title="Drag to move deal" aria-hidden draggable onDragStart={(event) => {
                                  event.dataTransfer.effectAllowed = "move";
                                  event.dataTransfer.setData("text/plain", deal.id);
                                  setDragging(deal.id);
                                }} onDragEnd={endDrag} className="hidden shrink-0 cursor-grab touch-none rounded p-1 text-[#657f70] active:cursor-grabbing sm:block"><GripVertical size={15} /></span>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                                <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-[#edf5ed] px-1.5 py-1 text-[10px] font-semibold text-[#254437]"><Image src={source.icon} alt="" width={13} height={13} /> {source.name}</span>
                                <span className="text-xs font-bold tabular-nums">{inr.format(deal.value)}</span>
                              </div>
                              <div className="mt-2 flex min-w-0 items-center justify-between gap-1.5">
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#496657]"><span aria-hidden className="grid size-5 place-items-center rounded-full bg-[#e8f1e8] text-[9px] font-bold">{deal.initials}</span>{deal.agent}</span>
                                <select aria-label={"Move " + deal.name + " to stage"} value={index} onChange={(event) => moveDeal(deal, Number(event.currentTarget.value))} className="min-h-8 min-w-0 max-w-[8rem] rounded-md border border-[#dce8dc] bg-white px-1 text-[10px] font-semibold text-[#254437]">
                                  {PIPELINE_STAGES.map(({ name: stageName }, stage) => <option key={stageName} value={stage}>{stageName}</option>)}
                                </select>
                              </div>
                              <button type="button" aria-label={"Open sample WhatsApp chat for " + deal.name} onClick={() => openProfile(deal, true)} className="mt-1 flex min-h-8 w-full items-center gap-1.5 text-left text-[11px] font-bold text-[#08745a] hover:underline"><Image src="/integrations/whatsapp-business.png" alt="" width={14} height={14} /> Open WhatsApp chat</button>
                            </article>
                          );
                        })}
                        {deals.length === 0 && <p className="rounded-lg border border-dashed border-[#b8ccbc] px-2.5 py-4 text-xs text-[#496657]">No deals in this stage.</p>}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid min-w-0 gap-3 p-2.5 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)] sm:p-4">
              <div className="min-w-0 rounded-xl border border-[#dce8dc] bg-white p-3 sm:p-4">
                <label className="block text-xs font-bold text-[#496657]">Demo contact
                  <select value={selectedId} onChange={(event) => {
                    const next = DEMO_DEALS.find((deal) => deal.id === event.currentTarget.value);
                    if (next) openProfile(next);
                  }} className="mt-1 min-h-10 w-full rounded-lg border border-[#dce8dc] bg-white px-2 text-sm text-[#142c23]">
                    {DEMO_DEALS.map((deal) => <option key={deal.id} value={deal.id}>{deal.name}</option>)}
                  </select>
                </label>
                <h3 className="mt-3 flex items-center gap-2 text-lg font-bold"><UserRound aria-hidden size={18} className="text-[#08745a]" /> {selected.name}</h3>
                <p className="text-xs text-[#496657]">{selected.organisation} · Assigned to {selected.agent}</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  {[["Budget", inr.format(selected.value)], ["City", selected.city], ["Requirement", selected.requirement], ["Current stage", PIPELINE_STAGES[stageFor(selected)].name]].map(([label, value]) => (
                    <div key={label} className="min-w-0 rounded-lg bg-[#f2f7f1] p-2"><dt className="text-[#496657]">{label}</dt><dd className="mt-0.5 font-bold">{value}</dd></div>
                  ))}
                </dl>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <span className="rounded-full bg-[#e9f3e7] px-2 py-1">Segment · High-Intent Buyer</span><span className="rounded-full bg-[#f7eed7] px-2 py-1">Label · Hot Lead</span>
                </div>
              </div>
              <div className="min-w-0 rounded-xl border border-[#dce8dc] bg-white p-3 sm:p-4">
                {showChat && (
                  <div className="mb-4 rounded-xl border border-[#dce8dc] bg-[#f1f8f0] p-3">
                    <h3 className="flex items-center gap-2 text-sm font-bold"><Image src="/integrations/whatsapp-business.png" alt="" width={19} height={19} /> Sample WhatsApp conversation</h3>
                    <p className="mt-2 text-sm text-[#254437]">Hi, could you share the next steps for getting started?</p>
                    <Link className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#08745a] hover:underline" href="/platform/omnichannel-inbox">Try the team inbox demo <ArrowRight aria-hidden size={14} /></Link>
                  </div>
                )}
                <h3 className="font-bold">Customer timeline</h3>
                <ol className="mt-2 space-y-2.5">
                  {TIMELINE.map(({ title, detail, icon, time }) => (
                    <li key={title} className="flex items-start gap-2.5 border-b border-[#eef3ed] pb-2.5">
                      <Image src={icon} alt="" width={20} height={20} className="mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1"><p className="text-xs font-bold">{title}</p><p className="mt-0.5 text-xs text-[#496657]">{detail}</p></div>
                      <span className="text-[10px] tabular-nums text-[#496657]">{time}</span>
                    </li>
                  ))}
                  {(history[selected.id] ?? []).map(({ stage }, index) => (
                    <li key={index} className="flex items-center gap-2.5 text-xs font-bold"><Check aria-hidden size={17} className="text-[#08745a]" /> Moved to {PIPELINE_STAGES[stage].name}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function CrmHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_55%_25%,#d7efda,transparent_65%),linear-gradient(180deg,#f8fbf4,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_at_50%_34%,black,transparent_68%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#496657]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <Link href="/#tools" className="hover:underline">Platform</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page">CRM 360 &amp; Pipeline</span>
        </nav>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="mx-auto my-8 max-w-5xl text-center sm:my-10">
          <p className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-[#d0e4d4] bg-white/85 px-3 py-1.5 text-xs font-bold text-[#075940]">
            <Image src="/icons/sales-pipeline.svg" alt="" width={20} height={20} /> CRM 360 &amp; Visual Pipeline
          </p>
          <h1 className="text-balance text-[clamp(2rem,6.2vw,4.65rem)] font-bold leading-[1.03] tracking-[-0.06em] text-[#142c23]">
            Every lead, chat, order, and deal stage. <em className="font-serif font-normal text-[#08745a]">One customer view.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[67ch] text-[15px] leading-relaxed text-[#365447] sm:text-lg">Capture leads from your website, messaging channels, and Meta Ads. Track each deal on a visual board and use AI Follow-ups to keep conversations moving.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-[359px]:grid">
            <a href={CRM_LOGIN} className={PRIMARY}>Start free <ArrowRight aria-hidden size={16} /></a>
            <a href="#crm-demo" className={SECONDARY}>Explore the pipeline demo <ArrowDown aria-hidden size={16} /></a>
          </div>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold text-[#365447]">
            {["Automatic lead capture", "Custom fields and stages", "WhatsApp and Instagram sync"].map((item) => <li key={item} className="flex items-center gap-1.5"><Check aria-hidden size={14} className="shrink-0 text-[#08745a]" />{item}</li>)}
          </ul>
        </motion.div>
        <PipelinePreview />
      </div>
    </section>
  );
}


function Capabilities() {
  return (
    <section id="crm-capabilities" aria-labelledby="crm-capabilities-title" className="scroll-mt-24 py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="crm-capabilities-title" className={HEADING}>What your team can do in CRM 360.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Follow a customer from their first enquiry through their next conversation, purchase, or appointment.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CRM_CAPABILITIES.map(({ title, description, icon }, index) => (
            <Reveal key={title} delay={(index % 3) * 55}>
              <article className="h-full rounded-2xl border border-[#dbe8dc] bg-white p-4 shadow-[0_14px_28px_-26px_#184534] transition-colors hover:border-[#8aba9e] sm:p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-[#eef6ed]"><Image src={icon} alt="" width={28} height={28} /></span>
                <h3 className="mt-3 font-bold tracking-tight text-[#142c23]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#496657]">{description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function CrmWorkflow() {
  const [selected, setSelected] = useState(0);
  const step = CRM_WORKFLOW[selected];
  const reduceMotion = useReducedMotion();
  return (
    <section id="crm-workflow" aria-labelledby="crm-workflow-title" className="scroll-mt-24">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#102f29] p-5 text-white sm:p-9 lg:p-11">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#27614b,transparent_65%)]" />
          <h2 id="crm-workflow-title" className={HEADING}>How a new lead moves through CODIIC.</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#c5dfd0] sm:text-base">See what the dashboard does at each stage, from capture and matching to assignment and follow-up.</p>
          <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <ol className="space-y-1.5">
              {CRM_WORKFLOW.map(({ title }, index) => (
                <li key={title}>
                  <button type="button" onClick={() => setSelected(index)} aria-pressed={selected === index}
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left text-xs font-semibold leading-snug text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7]/60 aria-pressed:bg-[#d6f5a7]/14 sm:text-sm">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/12 text-[11px] font-bold text-[#d6f5a7]">{index + 1}</span>
                    <span className="min-w-0 flex-1">{title}</span><ChevronRight aria-hidden size={15} className="shrink-0 text-[#d6f5a7]" />
                  </button>
                </li>
              ))}
            </ol>
            <div aria-live="polite" className="min-w-0 rounded-2xl border border-white/15 bg-[#1b4236] p-4 sm:p-6">
              <motion.div key={step.title} initial={reduceMotion ? false : { opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}>
                <span className="grid size-11 place-items-center rounded-xl bg-white"><Image src="/icons/workflow-automation.svg" alt="" width={27} height={27} /></span>
                <h3 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">{step.title}</h3>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-[#d6f5a7]">{step.module}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#d6e7dd]">{step.description}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardGuide() {
  return (
    <section id="crm-modules" aria-labelledby="crm-modules-title" className="scroll-mt-24 py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-7 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12"}>
        <div>
          <h2 id="crm-modules-title" className={HEADING}>Find the right tool in your dashboard.</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-[#496657]">Explore Contacts, Lead CRM, and Leads &amp; Commerce to see where each part of the customer journey lives.</p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CRM_MODULES.map(({ name, group, detail }) => (
            <article key={name} className="rounded-xl border border-[#dbe8dc] bg-white p-3.5 sm:p-4">
              <p className="text-[11px] font-bold text-[#08745a]">{group}</p>
              <h3 className="mt-1 font-bold tracking-tight text-[#142c23]">{name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#496657]">{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const COMPARISON = [
  { title: "Before CODIIC", icon: "/icons/portfolio.svg", items: ["Leads are spread across spreadsheets, personal WhatsApp chats, and Meta Ads Manager.", "Reps manually check who needs a follow-up and update their own deal lists.", "A CRM, a messaging inbox, and automation connectors each need setup and billing."] },
  { title: "With CODIIC CRM 360", icon: "/icons/customer-crm.svg", items: ["Connected forms, ads, and conversations flow into one customer profile and pipeline.", "Configured AI and WhatsApp follow-ups can run when stages or labels change.", "Your CRM, inbox, and automation tools are in one workspace. Start free, with plans from ₹1/day."] },
];

function Comparison() {
  return (
    <section aria-labelledby="crm-comparison-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-12 sm:py-16">
      <div className={CONTAINER}>
        <h2 id="crm-comparison-title" className={HEADING}>What changes for your sales team?</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {COMPARISON.map(({ title, icon, items }, index) => (
            <article key={title} className={"rounded-2xl border p-4 sm:p-6 " + (index === 0 ? "border-[#e0e8df] bg-white" : "border-[#b7d5bf] bg-[#e7f3e5]")}>
              <h3 className="flex items-center gap-2 text-lg font-bold"><Image src={icon} alt="" width={24} height={24} /> {title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#365447]">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  ["Can I import contacts from Excel or CSV?", "Export your Excel sheet as CSV, upload it in Contact Directory, and map the columns to your contact and custom data fields. Use Import Logs to review what imported and fix any failed rows."],
  ["Can I create multiple pipelines for different teams?", "Yes. Use Stage/Pipeline to create separate funnels for Sales, Customer Onboarding, Admissions, or Clinic OPD. Each funnel can have its own stages and probabilities."],
  ["Does CRM 360 connect to WhatsApp and Instagram?", "Yes. Once the channels are connected, the Omnichannel Inbox shows the linked CRM 360 profile beside the conversation. Agents can review the history and update the deal stage, labels, or notes from the inbox."],
];

function CrmFaq() {
  return (
    <section aria-labelledby="crm-faq-title" className="py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-7 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-12"}>
        <h2 id="crm-faq-title" className={HEADING}>Common questions.</h2>
        <div className="space-y-3">
          {FAQS.map(([question, answer]) => (
            <details key={question} className="group rounded-2xl border border-[#dbe8dc] bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-bold sm:p-5 [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown aria-hidden size={17} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
              </summary>
              <p className="border-t border-[#eef3ed] px-4 py-4 text-sm leading-relaxed text-[#496657] sm:px-5">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Crm360Sections() {
  return (
    <>
      <CrmHero />
      <Capabilities />
      <CrmWorkflow />
      <DashboardGuide />
      <Comparison />
      <CrmFaq />
      <section aria-labelledby="crm-cta-title" className="border-t border-emerald-950/10 bg-[#e6f2df] py-10 sm:py-14">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-5"}>
          <div>
            <h2 id="crm-cta-title" className={HEADING}>Bring your leads into one pipeline.</h2>
            <p className="mt-2 text-[#496657]">Open your workspace, connect a lead source, and build the stages your team uses.</p>
          </div>
          <a className={PRIMARY} href={CRM_LOGIN}>Open CODIIC <ArrowRight aria-hidden size={16} /></a>
        </div>
      </section>
    </>
  );
}
