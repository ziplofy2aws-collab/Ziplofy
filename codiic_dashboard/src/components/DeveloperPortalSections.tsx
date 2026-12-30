"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, ChevronDown, ChevronRight, Clipboard, KeyRound, ShieldCheck, Terminal, Webhook } from "lucide-react";
import {
  API_BASE, API_CAPABILITIES, API_FAQ, API_LANGUAGES, API_LOGIN, API_RESOURCES, API_RESPONSE,
  API_SNIPPETS, QUICKSTART, SIGNATURE_EXAMPLE, TEMPLATE_ENDPOINT, WEBHOOK_EVENTS, WEBHOOK_SIGNATURE_HEADER, type ApiLanguage,
} from "@/data/developer-portal";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const TITLE = "text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d6e5db] bg-white px-5 py-2.5 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#eef7ee]";

function CodePanel({ label, code, copy = false }: { label: string; code: string; copy?: boolean }) {
  const [notice, setNotice] = useState("");
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setNotice("Copied");
    } catch {
      setNotice("Select and copy the code manually.");
    }
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/12 bg-[#0b271f]">
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 bg-white/5 px-3 py-2">
        <p className="min-w-0 break-words text-xs font-bold text-[#d6e7dd]">{label}</p>
        {copy && (
          <button type="button" onClick={copyCode} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-[#d6f5a7] hover:bg-white/10" aria-label={"Copy " + label}>
            <Clipboard aria-hidden size={14} /> Copy
          </button>
        )}
      </div>
      <pre tabIndex={0} aria-label={label + " code"} className="max-h-[25rem] max-w-full overflow-auto p-3 text-[11px] leading-relaxed text-[#d2f2c5] outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-[#d6f5a7] sm:text-xs"><code>{code}</code></pre>
      {copy && <p role="status" className={notice ? "border-t border-white/10 px-3 py-2 text-xs text-[#d6f5a7]" : "sr-only"}>{notice}</p>}
    </div>
  );
}

function RequestShowcase() {
  const [language, setLanguage] = useState<ApiLanguage>("cURL");
  return (
    <section id="api-example" aria-labelledby="api-example-title" className="relative isolate scroll-mt-24 rounded-[1.75rem] border border-[#1c493b] bg-[#102f29] p-3 text-white shadow-[0_32px_70px_-26px_#064e3b80] ring-4 ring-white/70 sm:p-5 lg:p-6">
      <div aria-hidden className="absolute inset-0 -z-10 rounded-[inherit] bg-[radial-gradient(ellipse_at_top_right,#2b634e,transparent_62%)]" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="api-example-title" className="flex items-center gap-2 text-lg font-bold tracking-tight sm:text-2xl"><Terminal aria-hidden size={23} className="shrink-0 text-[#d6f5a7]" /> Send a template and sync CRM</h2>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">Example request</span>
      </div>
      <p className="mt-2 max-w-[80ch] text-xs leading-relaxed text-[#c7e0d0] sm:text-sm">This example shows a WhatsApp order confirmation with CRM contact and stage fields. Verify the endpoint and payload in your workspace, and use an approved template and a test number you control.</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Request language" className="flex flex-wrap gap-1.5">
          {API_LANGUAGES.map((item) => (
            <button key={item} type="button" aria-pressed={language === item} onClick={() => setLanguage(item)}
              className="min-h-9 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-[#e3f0e8] transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7] aria-pressed:bg-[#d6f5a7] aria-pressed:text-[#102f29]">{item}</button>
          ))}
        </div>
        <p className="min-w-0 break-all font-mono text-[11px] font-semibold text-[#d6f5a7]">POST {TEMPLATE_ENDPOINT}</p>
      </div>
      <div className="mt-3 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
        <CodePanel key={language} label={language + " request"} code={API_SNIPPETS[language]} copy />
        <CodePanel label="Illustrative response · 200 OK" code={API_RESPONSE} />
      </div>
    </section>
  );
}

function DeveloperHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_60%_23%,#d6edda,transparent_66%),linear-gradient(180deg,#f8fbf4,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_at_54%_34%,black,transparent_70%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#496657]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page">API &amp; Developers</span>
        </nav>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="mx-auto my-8 max-w-5xl text-center sm:my-10">
          <p className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-[#d0e4d4] bg-white/85 px-3 py-1.5 text-xs font-bold text-[#075940]">
            <Image src="/icons/integrations.svg" alt="" width={19} height={19} /> CODIIC REST API · v1
          </p>
          <h1 className="text-balance text-[clamp(2rem,6.2vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.058em] text-[#142c23]">
            Build integrations for <em className="font-serif font-normal text-[#08745a]">WhatsApp, CRM, and commerce.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[67ch] text-[15px] leading-relaxed text-[#365447] sm:text-lg">
            Connect your websites, mobile apps, ERPs, and payment workflows to CRM 360, WhatsApp, Order Management, and Appointments using JSON requests and event webhooks.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-[359px]:grid">
            <a href={API_LOGIN} className={PRIMARY}>Manage API keys <KeyRound aria-hidden size={16} /></a>
            <a href="#api-reference" className={SECONDARY}>Read the v1 guide <ArrowDown aria-hidden size={16} /></a>
          </div>
          <p className="mt-3 text-xs font-semibold text-[#496657]">Reference preview · Scoped Bearer keys · HTTPS and JSON · Signed webhook examples</p>
        </motion.div>
        <RequestShowcase />
      </div>
    </section>
  );
}

function ApiCapabilities() {
  return (
    <section aria-labelledby="api-capabilities-title" className="py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="api-capabilities-title" className={TITLE}>Connect the tools your team already uses.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Work with customer, commerce, and booking workflows from your own backend.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {API_CAPABILITIES.map(({ title, icon, detail }, index) => (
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


const METHOD_COLOURS: Record<string, string> = {
  GET: "bg-[#e4f3e5] text-[#136043]",
  POST: "bg-[#e7efff] text-[#254e83]",
  PATCH: "bg-[#f6edd9] text-[#785828]",
  DELETE: "bg-[#f9e4e2] text-[#8a3e39]",
};

function EndpointMethods({ methods }: { methods: string[] }) {
  return <div className="flex flex-wrap gap-1">{methods.map((method) => <span key={method} className={"rounded px-1.5 py-1 font-mono text-[10px] font-bold " + METHOD_COLOURS[method]}>{method}</span>)}</div>;
}

function EndpointPaths({ paths }: { paths: string[] }) {
  return <div className="space-y-1">{paths.map((path) => <code key={path} className="block break-all text-xs font-semibold text-[#08745a]">{path}</code>)}</div>;
}

function EndpointReference() {
  return (
    <section id="api-reference" aria-labelledby="api-reference-title" className="scroll-mt-24 border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER}>
        <h2 id="api-reference-title" className={TITLE}>REST API v1 resource reference.</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-[#496657]">The preview uses <code className="break-all text-sm font-semibold text-[#08745a]">{API_BASE}</code>. Confirm paths, methods, scopes, and payloads for individual operations in your workspace’s API reference.</p>
        <div className="mt-5 grid gap-2.5 md:hidden">
          {API_RESOURCES.map(({ resource, paths, methods, module, detail }) => (
            <article key={resource} className="rounded-xl border border-[#dce8dc] bg-white p-3">
              <h3 className="font-bold text-[#142c23]">{resource}</h3>
              <p className="mt-1 text-xs text-[#496657]">{module}</p>
              <div className="mt-2"><EndpointPaths paths={paths} /></div>
              <div className="mt-2"><EndpointMethods methods={methods} /></div>
              <p className="mt-2 text-xs leading-relaxed text-[#496657]">{detail}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 hidden overflow-hidden rounded-2xl border border-[#dce8dc] bg-white md:block">
          <table className="w-full table-fixed border-collapse text-left text-sm">
            <thead className="bg-[#eaf3e8] text-xs text-[#3b5e4c]">
              <tr><th scope="col" className="w-[24%] p-3">Resource</th><th scope="col" className="w-[29%] p-3">Example routes</th><th scope="col" className="w-[19%] p-3">Method group</th><th scope="col" className="w-[28%] p-3">CODIIC module</th></tr>
            </thead>
            <tbody>
              {API_RESOURCES.map(({ resource, paths, methods, module, detail }) => (
                <tr key={resource} className="border-t border-[#e7efe6] align-top">
                  <th scope="row" className="p-3 font-bold text-[#142c23]">{resource}</th>
                  <td className="p-3"><EndpointPaths paths={paths} /></td>
                  <td className="p-3"><EndpointMethods methods={methods} /></td>
                  <td className="p-3"><p className="text-xs font-bold text-[#254437]">{module}</p><p className="mt-1 text-xs leading-relaxed text-[#496657]">{detail}</p></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function WebhookGuide() {
  const [selected, setSelected] = useState(0);
  const [event, description] = WEBHOOK_EVENTS[selected];
  const output = JSON.stringify({ id: "evt_example", event, workspace_id: "ws_example", created_at: "2026-12-09T15:20:00Z" }, null, 2);
  return (
    <section id="api-webhooks" aria-labelledby="api-webhook-title" className="scroll-mt-24 py-14 sm:py-20">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#102f29] p-4 text-white sm:p-8 lg:p-10">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#27614b,transparent_65%)]" />
          <h2 id="api-webhook-title" className={TITLE}>Subscribe to workspace events.</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#c5dfd0]">Register an HTTPS callback and select the events your backend needs. Use your workspace’s event names and delivery schema to verify the incoming request.</p>
          <div className="mt-5 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div role="group" aria-label="Webhook event examples" className="grid min-w-0 grid-cols-1 gap-1.5 min-[400px]:grid-cols-2 lg:grid-cols-1">
              {WEBHOOK_EVENTS.map(([name], index) => (
                <button key={name} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
                  className="flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-left text-xs font-semibold text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7]/60 aria-pressed:bg-[#d6f5a7]/14">
                  <Webhook aria-hidden size={15} className="shrink-0 text-[#d6f5a7]" /><code className="break-all">{name}</code>
                </button>
              ))}
            </div>
            <div className="min-w-0 rounded-xl border border-white/15 bg-[#1b4236] p-3 sm:p-4">
              <p aria-live="polite" className="mb-2 text-sm leading-relaxed text-[#d6e7dd]">{description}</p>
              <CodePanel label="Illustrative event" code={output} />
            </div>
          </div>
          <details className="group mt-3 rounded-xl border border-white/15 bg-white/5">
            <summary className="flex cursor-pointer list-none items-center gap-2.5 p-3 text-sm font-bold text-[#d6f5a7] [&::-webkit-details-marker]:hidden">
              <ShieldCheck aria-hidden size={18} /> Verify an HMAC-SHA256 signature <ChevronDown aria-hidden size={16} className="ml-auto shrink-0 motion-safe:transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-white/10 p-3 sm:p-4">
              <p className="mb-3 text-sm leading-relaxed text-[#d6e7dd]">Read the signature header described in your workspace. The preview calls it <code className="break-all">{WEBHOOK_SIGNATURE_HEADER}</code>. This helper assumes plain hexadecimal HMAC-SHA256 over the raw request bytes. Confirm the encoding and signed fields before using it. Process the event only after verification and deduplicate deliveries where an event ID is provided.</p>
              <CodePanel label="Node.js signature helper" code={SIGNATURE_EXAMPLE} copy />
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}

function QuickstartGuide() {
  return (
    <section id="api-quickstart" aria-labelledby="api-quickstart-title" className="scroll-mt-24 pb-14 sm:pb-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12"}>
        <div>
          <h2 id="api-quickstart-title" className={TITLE}>Make your first integration.</h2>
          <p className="mt-3 max-w-md leading-relaxed text-[#496657]">Start with a scoped key, a test request, and one verified webhook event.</p>
        </div>
        <ol className="space-y-2.5">
          {QUICKSTART.map(({ title, detail }, index) => (
            <li key={title}>
              <details open={index === 0} className="group rounded-2xl border border-[#dce8dc] bg-white open:border-[#aacbb5]">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 sm:p-4 [&::-webkit-details-marker]:hidden">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e6f2df] text-xs font-bold text-[#08745a]">{index + 1}</span>
                  <span className="min-w-0 flex-1 text-sm font-bold">{title}</span>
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

function DeveloperFaq() {
  return (
    <section aria-labelledby="api-faq-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:gap-12"}>
        <h2 id="api-faq-title" className={TITLE}>Developer questions.</h2>
        <div className="space-y-2.5">
          {API_FAQ.map(([question, answer]) => (
            <details key={question} className="group rounded-2xl border border-[#dce8dc] bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown aria-hidden size={17} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
              </summary>
              <p className="break-words border-t border-[#e5eee3] px-4 py-3 text-sm leading-relaxed text-[#496657]">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DeveloperPortalSections() {
  return (
    <>
      <DeveloperHero />
      <ApiCapabilities />
      <EndpointReference />
      <WebhookGuide />
      <QuickstartGuide />
      <DeveloperFaq />
      <section aria-labelledby="api-access-title" className="bg-[#e6f2df] py-10 sm:py-14">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-5"}>
          <div>
            <h2 id="api-access-title" className={TITLE}>Open your developer workspace.</h2>
            <p className="mt-2 max-w-xl text-[#496657]">Find API &amp; Developers under Help &amp; Resources to review the endpoints and permissions available to your team.</p>
          </div>
          <a className={PRIMARY} href={API_LOGIN}>Sign in to CODIIC <ArrowRight aria-hidden size={16} /></a>
        </div>
      </section>
    </>
  );
}
