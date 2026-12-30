"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, CheckCheck, ChevronRight, Inbox, Mail, Send,
  Sparkles, UserRound, UsersRound, Zap,
} from "lucide-react";
import { CHANNELS, INBOX_CAPABILITIES, INBOX_LOGIN, INBOX_WORKFLOW } from "@/data/omnichannel-inbox";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const HEADING = "text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d6e5db] bg-white px-5 py-2.5 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#eef7ee]";
const TEAMS = ["Unassigned", "Sales", "Support", "Billing", "Clinic Desk"];

type Channel = (typeof CHANNELS)[number];
type DemoThread = { team: string; draft: string; replies: string[] };
const NEW_THREAD: DemoThread = { team: TEAMS[0], draft: "", replies: [] };

function ChannelIcon({ channel, size = 20 }: { channel: Channel; size?: number }) {
  return channel.logo ? (
    <Image src={channel.logo} alt="" width={size} height={size} className="shrink-0 rounded-sm object-contain" />
  ) : (
    <Mail aria-hidden size={size} className="shrink-0 text-[#08745a]" />
  );
}

function InboxPreview() {
  const [channelIndex, setChannelIndex] = useState(0);
  const [threads, setThreads] = useState<Partial<Record<number, DemoThread>>>({});
  const channel = CHANNELS[channelIndex];
  const thread = threads[channelIndex] ?? NEW_THREAD;
  const reduceMotion = useReducedMotion();
  const messageLog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = messageLog.current;
    if (log) log.scrollTop = thread.replies.length ? log.scrollHeight : 0;
  }, [channelIndex, thread.replies.length]);

  function updateThread(update: (current: DemoThread) => DemoThread) {
    setThreads((current) => ({ ...current, [channelIndex]: update(current[channelIndex] ?? NEW_THREAD) }));
  }

  function sendPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reply = thread.draft.trim();
    if (!reply) return;
    updateThread((current) => ({ ...current, draft: "", replies: [...current.replies, reply] }));
  }

  return (
    <div id="inbox-preview" className="scroll-mt-24 rounded-[1.6rem] border border-[#1c493b] bg-[#102f29] p-2 text-white shadow-[0_32px_70px_-26px_#064e3b80] ring-4 ring-white/70 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2 pb-3 sm:px-3">
        <div className="flex items-center gap-2.5 text-sm font-bold">
          <Image src="/codiic-icon.png" alt="" width={24} height={24} className="rounded-md" /> CODIIC Team Inbox
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">Interactive demo</span>
      </div>
      <div className="grid min-w-0 overflow-hidden rounded-2xl border border-emerald-100/10 bg-white text-[#142c23] md:grid-cols-[11.5rem_minmax(0,1fr)] lg:grid-cols-[12.5rem_minmax(0,1fr)_13rem] xl:grid-cols-[14rem_minmax(0,1fr)_15rem]">
        <div className="min-w-0 border-b border-[#e1ebe3] bg-[#eff5ef] p-3 md:border-b-0 md:border-r">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#315747]"><Inbox aria-hidden size={15} /> All channels</p>
          <div role="group" aria-label="Demo channels" className="grid grid-cols-4 gap-1 min-[400px]:gap-1.5 md:grid-cols-1">
            {CHANNELS.map((item, index) => (
              <button key={item.name} type="button" onClick={() => setChannelIndex(index)} aria-pressed={channelIndex === index}
                className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-transparent px-1 py-1.5 text-center text-[10px] font-semibold leading-tight text-[#315747] transition-colors hover:bg-white aria-pressed:border-[#a9c8b4] aria-pressed:bg-white aria-pressed:text-[#064e3b] min-[400px]:text-[11px] md:min-h-10 md:flex-row md:justify-start md:gap-2.5 md:px-2.5 md:text-left md:text-xs">
                <ChannelIcon channel={item} size={17} />
                <span>{item.short}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e1ebe3] p-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ddede0] text-xs font-bold text-[#0a583e]">{channel.initials}</span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight">{channel.contact}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-tight text-[#496657]"><ChannelIcon channel={channel} size={12} /> {channel.name}</p>
              </div>
            </div>
            <label className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#dfeae0] bg-[#f7faf7] px-2.5 text-xs text-[#254437]">
              <UsersRound aria-hidden size={14} />
              <span className="sr-only">Assign to team</span>
              <select value={thread.team} onChange={(event) => {
                const team = event.currentTarget.value;
                updateThread((current) => ({ ...current, team }));
              }} className="min-h-9 bg-transparent font-semibold">
                {TEAMS.map((team) => <option key={team}>{team}</option>)}
              </select>
            </label>
          </div>
          <div ref={messageLog} role="log" aria-label="Demo messages" className="max-h-60 min-h-40 space-y-3 overflow-y-auto bg-[radial-gradient(#d6e6d8_1px,transparent_1px)] bg-size-[14px_14px] p-3 sm:p-4">
            <motion.div key={channel.name} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="space-y-3">
              <p className="w-fit max-w-[93%] rounded-2xl rounded-tl-sm border border-[#d9e6db] bg-white px-3 py-2 text-sm leading-relaxed shadow-xs">{channel.message}</p>
              <p className="ml-auto flex w-fit max-w-[93%] items-start gap-2 rounded-2xl rounded-tr-sm bg-[#e4f2e3] px-3 py-2 text-xs leading-relaxed text-[#27523f]">
                <Sparkles aria-hidden size={15} className="mt-0.5 shrink-0 text-[#08745a]" />
                <span><strong className="block text-[#0a583e]">Example AI greeting</strong>Thanks for reaching out. Let me get the right person to help.</span>
              </p>
              {thread.replies.map((reply, index) => (
                <p key={index} className="ml-auto flex w-fit max-w-[93%] items-end gap-2 rounded-2xl rounded-tr-sm bg-[#d5ecd7] px-3 py-2 text-sm leading-relaxed text-[#203e30]">
                  <span className="min-w-0 break-words">{reply}</span><CheckCheck aria-hidden size={15} className="mb-0.5 shrink-0 text-[#08745a]" />
                </p>
              ))}
            </motion.div>
          </div>
          <form onSubmit={sendPreview} className="border-t border-[#e1ebe3] p-3">
            <div className="flex min-w-0 items-stretch gap-1.5 rounded-xl border border-[#dfeae0] bg-[#f7faf7] p-1.5 focus-within:ring-2 focus-within:ring-[#8abb9c]">
              <input aria-label="Demo reply" autoComplete="off" maxLength={500} value={thread.draft} onChange={(event) => {
                const draft = event.currentTarget.value;
                updateThread((current) => ({ ...current, draft }));
              }}
                className="min-w-0 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-[#597063]" placeholder="Write a demo reply…" />
              <button type="submit" disabled={!thread.draft.trim()} aria-label="Send demo reply" title="Send demo reply" className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#064e3b] text-white hover:bg-[#043b2c] disabled:opacity-45"><Send aria-hidden size={15} /></button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
              <button type="button" onClick={() => updateThread((current) => ({ ...current, draft: channel.reply }))} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#eaf5eb] px-3 text-xs font-bold text-[#075940] hover:bg-[#d9eddf]">
                <Zap aria-hidden size={13} /> Insert quick reply
              </button>
              <span className="text-[11px] text-[#516b5d]">Replies stay in this demo.</span>
            </div>
          </form>
        </div>

        <details className="group min-w-0 border-t border-[#e1ebe3] bg-[#f4f8f3] p-3 md:col-span-2 lg:col-span-1 lg:border-l lg:border-t-0" open>
          <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-bold text-[#234c39] [&::-webkit-details-marker]:hidden"><UserRound aria-hidden size={15} /> CRM 360 profile <ChevronRight aria-hidden size={15} className="ml-auto motion-safe:transition-transform group-open:rotate-90" /></summary>
          <dl className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
            <div className="rounded-lg border border-[#e1ebe3] bg-white p-2"><dt className="text-[11px] text-[#516b5d]">Contact</dt><dd className="text-xs font-bold">{channel.contact}</dd></div>
            <div className="rounded-lg border border-[#e1ebe3] bg-white p-2"><dt className="text-[11px] text-[#516b5d]">Assigned team</dt><dd aria-live="polite" className="text-xs font-bold">{thread.team}</dd></div>
            <div className="rounded-lg border border-[#e1ebe3] bg-white p-2"><dt className="text-[11px] text-[#516b5d]">Pipeline stage</dt><dd className="text-xs font-bold">New enquiry</dd></div>
            <div className="rounded-lg border border-[#e1ebe3] bg-white p-2"><dt className="text-[11px] text-[#516b5d]">Example label</dt><dd className="text-xs font-bold">Website lead</dd></div>
          </dl>
        </details>
      </div>
    </div>
  );
}

function InboxHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_60%_24%,#d7efda,transparent_66%),linear-gradient(180deg,#f8fbf4,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_at_50%_34%,black,transparent_68%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#496657]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <Link href="/#tools" className="hover:underline">Platform</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page">Omnichannel Inbox</span>
        </nav>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="mx-auto my-8 max-w-5xl text-center sm:my-10">
          <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-[#d0e4d4] bg-white/85 px-3 py-1.5 text-xs font-bold text-[#075940]">
            <Image src="/icons/customer-crm.svg" alt="" width={20} height={20} /> 7 messaging channels
          </div>
          <h1 className="text-balance text-[clamp(2rem,6.25vw,4.65rem)] font-bold leading-[1.03] tracking-[-0.055em] text-[#142c23]">
            WhatsApp, Instagram, Facebook, Telegram &amp; Email. <em className="font-serif font-normal text-[#08745a]">One team inbox.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[65ch] text-[15px] leading-relaxed text-[#365447] sm:text-lg">Manage every customer chat, DM, and email in one shared workspace. Let AI Follow-ups handle routine enquiries, route conversations to the right team, and keep customer history in CRM 360.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-[359px]:grid">
            <a href={INBOX_LOGIN} className={PRIMARY}>Connect your channels <ArrowRight aria-hidden size={16} /></a>
            <a href="#inbox-preview" className={SECONDARY}>Try the inbox demo <ArrowDown aria-hidden size={16} /></a>
          </div>
        </motion.div>
        <InboxPreview />
      </div>
    </section>
  );
}

const STEPS = [
  { title: "Connect your channels", detail: "Set up the seven channel types in Channel Config.", href: "#inbox-channels", icon: "/icons/integrations.svg" },
  { title: "Let AI and bots respond", detail: "Use your Knowledge Base and workflows to handle routine enquiries.", href: "#inbox-workflow", icon: "/icons/magic-ai-search.svg" },
  { title: "Assign, close, and track", detail: "Route the thread, take action, and update the deal in CRM 360.", href: "#team-inbox-tools", icon: "/icons/sales-pipeline.svg" },
];

function Overview() {
  return (
    <section aria-label="How the team inbox works" className="py-8 sm:py-11">
      <ol className={CONTAINER + " grid gap-2.5 md:grid-cols-3"}>
        {STEPS.map(({ title, detail, href, icon }) => (
          <li key={title}>
            <a href={href} className="group flex h-full items-start gap-3 rounded-2xl border border-[#dbe8dc] bg-white/85 p-4 transition-colors hover:border-[#8aba9e] hover:bg-white">
              <Image src={icon} alt="" width={30} height={30} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-[#142c23]">{title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4b6558]">{detail}</p>
              </div>
              <ChevronRight aria-hidden size={16} className="mt-1 shrink-0 text-[#08745a] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ChannelGuide() {
  const [selected, setSelected] = useState(0);
  const channel = CHANNELS[selected];
  const reduceMotion = useReducedMotion();
  return (
    <section id="inbox-channels" aria-labelledby="inbox-channel-title" className="scroll-mt-24 pb-14 pt-7 sm:pb-20 sm:pt-10">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="inbox-channel-title" className={HEADING}>Seven channels. One shared queue.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Select a channel to see how it connects and what your team can handle from the inbox.</p>
        </Reveal>
        <div className="mt-6 grid min-w-0 gap-3 rounded-[1.6rem] border border-[#dce8dd] bg-[#f2f7f0] p-3 sm:p-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)]">
          <div role="group" aria-label="Explore channel connections" className="grid grid-cols-2 gap-1.5 sm:gap-2">
            {CHANNELS.map((item, index) => (
              <button key={item.name} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
                className="flex min-h-12 min-w-0 items-center gap-1.5 rounded-xl border border-transparent bg-white/70 p-2 text-left text-xs font-semibold leading-snug text-[#254437] transition-colors hover:bg-white aria-pressed:border-[#a6cbb4] aria-pressed:bg-white aria-pressed:shadow-sm sm:gap-2.5 sm:p-3 sm:text-sm">
                <ChannelIcon channel={item} />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="min-w-0 overflow-hidden rounded-2xl border border-[#dce8dd] bg-white p-4 shadow-sm sm:p-6">
            <motion.div key={channel.name} initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.23 }}>
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#eef6ed]"><ChannelIcon channel={channel} size={26} /></div>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-[#142c23] sm:text-2xl">{channel.name}</h3>
              <p className="mt-1 text-sm font-semibold text-[#08745a]">{channel.connection}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#496657]">{channel.description}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function WorkflowGuide() {
  const [selected, setSelected] = useState(0);
  const step = INBOX_WORKFLOW[selected];
  const reduceMotion = useReducedMotion();
  return (
    <section id="inbox-workflow" aria-labelledby="inbox-workflow-title" className="scroll-mt-24">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#102f29] p-5 text-white sm:p-9 lg:p-11">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#27614b,transparent_65%)]" />
          <h2 id="inbox-workflow-title" className={HEADING + " text-white"}>What happens when a message arrives?</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#c5dfd0] sm:text-base">Follow the thread from the first message to its next pipeline stage.</p>
          <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <ol className="space-y-1.5">
              {INBOX_WORKFLOW.map(({ title }, index) => (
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
                <span className="grid size-11 place-items-center rounded-xl bg-white"><Image src={step.icon} alt="" width={27} height={27} /></span>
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

function TeamTools() {
  return (
    <section id="team-inbox-tools" aria-labelledby="inbox-tools-title" className="scroll-mt-24 py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="inbox-tools-title" className={HEADING}>Tools your team uses in every shift.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Each capability connects to a dashboard module so your team knows where to set it up.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INBOX_CAPABILITIES.map(({ title, module, detail, icon }, index) => (
            <Reveal key={title} delay={(index % 3) * 55}>
              <article className="h-full rounded-2xl border border-[#dbe8dc] bg-white p-4 transition-colors hover:border-[#8aba9e] sm:p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-[#eef6ed]"><Image src={icon} alt="" width={27} height={27} /></span>
                <h3 className="mt-3 font-bold tracking-tight text-[#142c23]">{title}</h3>
                <p className="mt-0.5 text-xs font-bold text-[#08745a]">{module}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#496657]">{detail}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function OmnichannelInboxSections() {
  return (
    <>
      <InboxHero />
      <Overview />
      <ChannelGuide />
      <WorkflowGuide />
      <TeamTools />
      <section aria-labelledby="inbox-cta-title" className="border-t border-emerald-950/10 bg-[#e6f2df] py-10 sm:py-14">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-5"}>
          <div>
            <h2 id="inbox-cta-title" className={HEADING}>Bring your team into one inbox.</h2>
            <p className="mt-2 text-[#496657]">Open CODIIC, connect a channel, and set up your first team queue.</p>
          </div>
          <a className={PRIMARY} href={INBOX_LOGIN}>Open CODIIC <ArrowRight aria-hidden size={16} /></a>
        </div>
      </section>
    </>
  );
}
