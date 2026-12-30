"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, AudioLines, Check, ChevronDown, ChevronRight,
  Headphones, PhoneCall, Play, Square,
} from "lucide-react";
import { VOICE_DIRECTIONS, VOICE_FAQ, VOICE_SCENARIOS, VOICE_SETUP, VOICE_SYNC } from "@/data/voice-agents";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const TITLE = "text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d6e5db] bg-white px-5 py-2.5 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#eef7ee]";
const BARS = [18, 30, 24, 42, 52, 34, 26, 46, 60, 40, 24, 38, 56, 48, 30, 24, 44, 32, 20, 34, 24, 18, 30, 20];

const configuredNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const demoMessage = "Hi CODIIC, I’d like to request an early-access demo of AI Voice Agents.";
const DEMO_REQUEST = configuredNumber.length >= 10 && configuredNumber.length <= 15
  ? "https://wa.me/" + configuredNumber + "?text=" + encodeURIComponent(demoMessage)
  : null;

type Scenario = (typeof VOICE_SCENARIOS)[number];

function CallPlayer({ scenario }: { scenario: Scenario }) {
  const [lineIndex, setLineIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");
  const playback = useRef(0);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const lines = useRef<HTMLOListElement>(null);

  useEffect(() => () => {
    playback.current += 1;
    if (utterance.current) window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if (lineIndex === null || !lines.current) return;
    const transcript = lines.current;
    const item = transcript.children[lineIndex] as HTMLElement | undefined;
    if (!item) return;
    const itemBounds = item.getBoundingClientRect();
    const transcriptBounds = transcript.getBoundingClientRect();
    if (itemBounds.bottom > transcriptBounds.bottom) transcript.scrollTop += itemBounds.bottom - transcriptBounds.bottom + 8;
    else if (itemBounds.top < transcriptBounds.top) transcript.scrollTop -= transcriptBounds.top - itemBounds.top + 8;
  }, [lineIndex]);

  function stopPlayback() {
    playback.current += 1;
    if (utterance.current) window.speechSynthesis.cancel();
    utterance.current = null;
    setPlaying(false);
    setMessage("Playback stopped.");
  }

  function playFrom(start: number) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setMessage("Audio playback is unavailable in this browser. You can read the complete transcript below.");
      return;
    }
    const session = ++playback.current;
    const speech = window.speechSynthesis;
    if (utterance.current) speech.cancel();
    const voices = speech.getVoices();
    const englishVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
    const agentVoice = englishVoices.find((voice) => voice.lang.toLowerCase() === "en-in") ?? englishVoices[0];
    const callerVoice = englishVoices.find((voice) => voice.voiceURI !== agentVoice?.voiceURI) ?? agentVoice;

    setPlaying(true);
    setMessage("");

    function speakLine(index: number) {
      if (session !== playback.current) return;
      if (index >= scenario.lines.length) {
        utterance.current = null;
        setPlaying(false);
        setMessage("Sample complete.");
        return;
      }
      const [speaker, text] = scenario.lines[index];
      const next = new SpeechSynthesisUtterance(text);
      const voice = speaker === "Agent" ? agentVoice : callerVoice;
      if (voice) next.voice = voice;
      next.lang = voice?.lang ?? "en-IN";
      next.rate = speaker === "Agent" ? 0.95 : 1;
      next.pitch = speaker === "Agent" ? 1 : 0.88;
      next.onstart = () => {
        if (session === playback.current) setLineIndex(index);
      };
      next.onend = () => speakLine(index + 1);
      next.onerror = () => {
        if (session !== playback.current) return;
        utterance.current = null;
        setPlaying(false);
        setMessage("Your browser could not play this sample. The full transcript is available below.");
      };
      utterance.current = next;
      speech.speak(next);
    }

    speakLine(start);
  }

  return (
    <div className="min-w-0 rounded-2xl border border-white/12 bg-[#173f33] p-3 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold tracking-tight sm:text-xl">{scenario.title}</h3>
          <p className="mt-0.5 text-xs font-semibold text-[#b8dbc8]">{scenario.mode}</p>
        </div>
        <button type="button" onClick={playing ? stopPlayback : () => playFrom(0)}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#d6f5a7] px-3.5 text-xs font-bold text-[#102f29] transition-colors hover:bg-[#e6ffd1]">
          {playing ? <Square aria-hidden size={13} fill="currentColor" /> : <Play aria-hidden size={14} fill="currentColor" />}
          {playing ? "Stop sample" : "Play sample"}
        </button>
      </div>
      <div aria-hidden className="my-3 flex h-[64px] items-center justify-center gap-1 overflow-hidden rounded-xl bg-[#0b2820] px-2 sm:gap-1.5">
        {BARS.map((bar, index) => <span key={index} className={"w-1 shrink rounded-full bg-[#aee874] sm:w-[5px] " + (playing ? "motion-safe:animate-pulse" : "opacity-55")} style={{ height: bar, animationDelay: index * 43 + "ms" }} />)}
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] text-[#c4e0d0]">
        <p className="font-bold">Transcript</p>
        <p>{lineIndex === null ? "Browser-read audio" : "Line " + (lineIndex + 1) + " of " + scenario.lines.length}</p>
      </div>
      <p role="status" className={message ? "mt-2 text-xs leading-snug text-[#d6f5a7]" : "sr-only"}>{message}</p>
      <ol ref={lines} aria-label="Sample call transcript" className="mt-2.5 max-h-56 space-y-1.5 overflow-y-auto">
        {scenario.lines.map(([speaker, text], index) => (
          <li key={text}>
            <button type="button" aria-label={"Play from line " + (index + 1) + ", " + speaker + ": " + text} aria-current={lineIndex === index ? "step" : undefined} onClick={() => playFrom(index)}
              className="grid min-h-11 w-full items-start gap-1 rounded-lg border border-transparent bg-white/5 px-2.5 py-2 text-left text-xs leading-relaxed text-[#e0efe6] transition-colors hover:bg-white/10 aria-[current=step]:border-[#d6f5a7]/55 aria-[current=step]:bg-[#d6f5a7]/12 sm:grid-cols-[3.3rem_minmax(0,1fr)]">
              <span className="font-bold text-[#d6f5a7]">{speaker}</span><span>{text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CallShowcase() {
  const [selected, setSelected] = useState(0);
  const scenario = VOICE_SCENARIOS[selected];
  const reduceMotion = useReducedMotion();
  return (
    <div id="voice-samples" className="relative isolate scroll-mt-24 rounded-[1.75rem] border border-[#1c493b] bg-[#102f29] p-3 text-white shadow-[0_32px_70px_-26px_#064e3b80] ring-4 ring-white/70 sm:p-5 lg:p-6">
      <div aria-hidden className="absolute inset-0 -z-10 rounded-[inherit] bg-[radial-gradient(ellipse_at_top_right,#28604b,transparent_65%)]" />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold sm:text-base"><Headphones aria-hidden size={20} className="text-[#d6f5a7]" /> Hear it in action</h2>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">Simulated calls</span>
      </div>
      <div role="group" aria-label="Sample call scenario" className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {VOICE_SCENARIOS.map(({ id, label, icon }, index) => (
          <button key={id} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
            className="flex min-h-13 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-white/15 px-1 py-2 text-center text-[10px] font-bold leading-tight text-[#e3f0e8] transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7] aria-pressed:bg-[#d6f5a7] aria-pressed:text-[#102f29] min-[400px]:text-xs sm:flex-row sm:gap-2 sm:px-3 sm:text-sm">
            <Image src={icon} alt="" width={22} height={22} className="shrink-0" /><span>{label}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <CallPlayer key={"sample-" + scenario.id} scenario={scenario} />
        <motion.div key={"result-" + scenario.id} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}
          className="grid min-w-0 content-start gap-3 rounded-2xl border border-white/12 bg-[#204a3b] p-3 sm:p-5">
          <div>
            <p className="text-xs font-semibold leading-relaxed text-[#c7e0d0]">{scenario.intro}</p>
          </div>
          <div className="min-w-0 rounded-xl bg-[#f3f8ee] p-3 text-[#122d23] sm:p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#08745a]"><Check aria-hidden size={15} /> Example dashboard result</p>
            <h3 className="mt-1.5 text-lg font-bold tracking-tight">{scenario.outcome}</h3>
            <p className="text-xs font-semibold text-[#496657]">{scenario.destination}</p>
            <dl className="mt-3 space-y-2">
              {scenario.results.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[0.9fr_1.1fr] gap-2 border-t border-[#dce8dc] pt-2 text-xs">
                  <dt className="text-[#496657]">{label}</dt><dd className="min-w-0 text-right font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function VoiceHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_60%_25%,#d6edda,transparent_69%),linear-gradient(180deg,#f8fbf4,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_at_54%_34%,black,transparent_70%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#496657]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <Link href="/#tools" className="hover:underline">Platform</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page">AI Voice Agents</span>
        </nav>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="mx-auto my-8 max-w-5xl text-center sm:my-10">
          <p className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-[#d0e4d4] bg-white/85 px-3 py-1.5 text-xs font-bold text-[#075940]">
            <AudioLines aria-hidden size={17} /> AI Voice Agents <span className="rounded-full bg-[#e8f3df] px-2 py-0.5">Early-access preview</span>
          </p>
          <h1 className="text-balance text-[clamp(2rem,6.2vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.058em] text-[#142c23]">
            Qualify leads, confirm orders, and book appointments. <em className="font-serif font-normal text-[#08745a]">With AI voice.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[65ch] text-[15px] leading-relaxed text-[#365447] sm:text-lg">Preview how inbound calls and outbound campaigns can use your Knowledge Base, update CRM 360, and follow up through WhatsApp.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-[359px]:grid">
            <a href={DEMO_REQUEST ?? "#voice-access"} className={PRIMARY}>{DEMO_REQUEST ? "Request a voice demo" : "Explore early access"} <ArrowRight aria-hidden size={16} /></a>
            <a href="#voice-samples" className={SECONDARY}>Hear sample calls <ArrowDown aria-hidden size={16} /></a>
          </div>
        </motion.div>
        <CallShowcase />
      </div>
    </section>
  );
}


function CallDirections() {
  return (
    <section aria-labelledby="voice-directions-title" className="py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="voice-directions-title" className={TITLE}>Inbound and outbound calling.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Give callers a front desk when your team is busy, and set up outbound calls for the follow-ups your team already makes.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {VOICE_DIRECTIONS.map(({ title, mode, items, icon }) => (
            <article key={title} className="min-w-0 rounded-2xl border border-[#dce8dc] bg-white p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#edf5ec]"><Image src={icon} alt="" width={28} height={28} /></span>
                <div><h3 className="text-lg font-bold tracking-tight">{title}</h3><p className="text-xs font-semibold text-[#08745a]">{mode}</p></div>
              </div>
              <dl className="mt-4 divide-y divide-[#e5eee3]">
                {items.map(([label, detail]) => (
                  <div key={label} className="py-3 first:pt-0 last:pb-0">
                    <dt className="text-sm font-bold text-[#142c23]">{label}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#496657]">{detail}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function VoiceConnections() {
  return (
    <section aria-labelledby="voice-ecosystem-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="voice-ecosystem-title" className={TITLE}>Where call outcomes go in CODIIC.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">See where call details are saved, what can update immediately, and which tools handle the next step.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {VOICE_SYNC.map(({ title, icon, detail }, index) => (
            <Reveal key={title} delay={(index % 3) * 55}>
              <article className="h-full rounded-2xl border border-[#dce8dc] bg-white p-4 transition-colors hover:border-[#8aba9e] sm:p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-[#edf5ec]"><Image src={icon} alt="" width={27} height={27} /></span>
                <h3 className="mt-3 font-bold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#496657]">{detail}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link className={SECONDARY} href="/platform/crm-360">Explore CRM 360 <ArrowRight aria-hidden size={15} /></Link>
          <Link className={SECONDARY} href="/platform/omnichannel-inbox">Explore WhatsApp Inbox <ArrowRight aria-hidden size={15} /></Link>
        </div>
      </div>
    </section>
  );
}

function SetupGuide() {
  return (
    <section aria-labelledby="voice-setup-title" className="py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12"}>
        <Reveal>
          <h2 id="voice-setup-title" className={TITLE}>Set up a voice workflow in three steps.</h2>
          <p className="mt-3 max-w-md leading-relaxed text-[#496657]">Use these steps after voice calling is enabled for your workspace.</p>
        </Reveal>
        <ol className="space-y-2.5">
          {VOICE_SETUP.map(({ title, module, detail }, index) => (
            <li key={title}>
              <details open={index === 0} className="group rounded-2xl border border-[#dce8dc] bg-white open:border-[#aacbb5]">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 sm:p-4 [&::-webkit-details-marker]:hidden">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e6f2df] text-xs font-bold text-[#08745a]">{index + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{title}</span><span className="text-xs text-[#496657]">{module}</span></span>
                  <ChevronDown aria-hidden size={17} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
                </summary>
                <p className="border-t border-[#e5eee3] px-4 py-3 text-sm leading-relaxed text-[#496657]">{detail}</p>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function VoiceFaq() {
  return (
    <section aria-labelledby="voice-faq-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:gap-12"}>
        <h2 id="voice-faq-title" className={TITLE}>Common questions.</h2>
        <div className="space-y-2.5">
          {VOICE_FAQ.map(([question, answer]) => (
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

export function VoiceAgentSections() {
  return (
    <>
      <VoiceHero />
      <CallDirections />
      <VoiceConnections />
      <SetupGuide />
      <VoiceFaq />
      <section id="voice-access" aria-labelledby="voice-access-title" className="scroll-mt-24 bg-[#e6f2df] py-10 sm:py-14">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-5"}>
          <div>
            <h2 id="voice-access-title" className={TITLE}>AI Voice early access.</h2>
            <p className="mt-2 max-w-xl text-[#496657]">
              {DEMO_REQUEST
                ? "Tell the CODIIC team which call workflow you want to test."
                : "Voice calling is in preview. You can explore the sample calls and the CRM workspace they’re designed to connect to."}
            </p>
          </div>
          {DEMO_REQUEST
            ? <a className={PRIMARY} href={DEMO_REQUEST}>Request a voice demo <PhoneCall aria-hidden size={16} /></a>
            : <Link className={PRIMARY} href="/platform/crm-360">Explore CRM 360 <ArrowRight aria-hidden size={16} /></Link>}
        </div>
      </section>
    </>
  );
}
