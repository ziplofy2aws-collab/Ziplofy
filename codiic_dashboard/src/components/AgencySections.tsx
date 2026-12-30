"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown,
  ClipboardList, FileText, Globe2, LayoutGrid, MessageCircle, Palette, Users,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const gateway = "https://gateway.codiic.com/login";
const container = "mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12";
const heading = "text-balance text-[clamp(2rem,5vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.055em]";
const card = "rounded-2xl border border-emerald-900/10 bg-white/80 p-5 sm:p-6";
const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#103d32] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#195944] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62] sm:px-6";

const demo = [
  {
    label: "Qualify a brief", icon: ClipboardList, trigger: "A prospect requests a paid-media audit",
    stage: "Brief Qualified", timing: "When a brief arrives",
    message: "Hi Nisha, thanks for reaching out about a paid-media audit. Could you share your website, monthly ad budget, and the main goal for your next campaign?",
    detail: "Capture the company, URL, budget, and campaign goals so the account team can prepare a useful first call.",
  },
  {
    label: "Book a discovery call", icon: CalendarDays, trigger: "The brief is ready for review",
    stage: "Discovery Call", timing: "Example reminders · 24 hours and 1 hour before",
    message: "Hi Nisha, we’ve reviewed your brief. Pick an available strategy call so we can discuss your ad account, goals, and next steps.",
    detail: "Share available times from your team calendar. Send a confirmation and configured WhatsApp or email reminders after booking.",
  },
  {
    label: "Follow up on a proposal", icon: FileText, trigger: "A proposal is sent and awaiting a reply",
    stage: "Proposal Sent", timing: "Example sequence · 2, 5, and 10 days after sending",
    message: "Hi Nisha, have you had a chance to review the proposal? I’m happy to walk through the deliverables or adjust the scope around your launch date.",
    detail: "Schedule check-ins and configure exit rules so the sequence stops when the prospect replies or the deal stage changes.",
  },
];

const outcomes = [
  { icon: MessageCircle, title: "Acknowledge new inquiries", text: "Reply with service details while your team is delivering client work." },
  { icon: CalendarDays, title: "Book calls with context", text: "Collect budget and goals before the calendar invite goes out." },
  { icon: FileText, title: "Keep proposals moving", text: "Set follow-up timing and see outstanding decisions in CRM 360." },
];

const problems = [
  ["Client deadlines push new inquiries down the inbox.", "A configured first reply acknowledges the request and gathers the details your team needs."],
  ["Prospects ask for a price before anyone understands the scope.", "Send a relevant case study or rate card, collect goals and budget, then share a discovery-call link."],
  ["Proposals and past project clients go quiet.", "Schedule a check-in after the pitch or re-engage eligible clients when a relevant campaign opportunity comes up."],
];

const features = [
  { icon: Palette, title: "Agency portfolio & service pages", items: [
    ["Show your work", "Present results, creative reels, brand transformations, and testimonials on a mobile-ready website."],
    ["Make packages clear", "List retainers, audits, and project packages on your own domain, with forms for custom quotes."],
    ["Publish pages yourself", "Create landing pages, lead magnets, or service pages without pulling your delivery team off client work."],
  ] },
  { icon: CalendarDays, title: "Discovery calls & pre-call briefs", items: [
    ["Share live availability", "Let qualified prospects book strategy calls through your site or a WhatsApp booking link."],
    ["Capture the brief first", "Collect the company name, website, monthly budget, and project goals before the call."],
    ["Send reminders", "Configure WhatsApp and email reminders, for example 24 hours and 1 hour before the pitch."],
  ] },
  { icon: MessageCircle, title: "Lead qualification & proposal follow-ups", items: [
    ["Reply across connected channels", "Respond to website forms, Click-to-WhatsApp inquiries, or an Instagram keyword such as AGENCY."],
    ["Qualify scope and budget with AI", "Answer service questions, share a credentials deck or rate card, and pass qualified briefs to your team."],
    ["Follow up on open proposals", "Schedule WhatsApp or email check-ins, for example at 2, 5, and 10 days after sending the pitch."],
  ] },
  { icon: LayoutGrid, title: "Agency CRM 360 & team inbox", items: [
    ["Track deals from inquiry to retainer", "Move opportunities through New Inquiry, Brief Qualified, Discovery Call, Proposal Sent, and Retainer Won."],
    ["Share conversation history", "Assign and review leads from WhatsApp, Instagram, Facebook, Telegram, and email in one inbox."],
    ["Re-engage past clients", "Send targeted updates to eligible contacts about seasonal campaigns, Q4 spend audits, and new services."],
  ] },
];

const setup = [
  { icon: Globe2, title: "Launch your agency website", text: "Choose a template, add your strongest case studies and packages, and connect your custom domain." },
  { icon: CalendarDays, title: "Connect WhatsApp, socials & calendar", text: "Link your WhatsApp Business number, Instagram DMs, ad lead forms, and team booking calendar." },
  { icon: ClipboardList, title: "Turn on follow-up & pitch flows", text: "Set up first replies, qualification questions, discovery-call reminders, and proposal follow-ups." },
];

const agencies = [
  { title: "Performance & paid ads agencies", text: "Capture Meta or Google Ads inquiries through connected sources or landing pages, qualify ad budgets, and book strategy audits." },
  { title: "Social media & content studios", text: "Turn reel comments and DMs into relevant portfolio links, package decks, and discovery calls." },
  { title: "Web design, branding & development agencies", text: "Collect detailed briefs, follow up on quotes, and offer maintenance retainers after launch." },
  { title: "PR, influencer & video production houses", text: "Share showreels over WhatsApp, route brand inquiries to account directors, and stay in touch between campaigns." },
];

const faqs = [
  ["Can multiple account managers use the same inbox and CRM?", "Yes. Invite your business development and account teams, assign leads, and share conversation history and pipeline stages across the workspace."],
  ["Can we send a credentials deck automatically on WhatsApp?", "Yes. Configure a flow to share a PDF deck, showreel link, or calendar link after a form submission or a supported keyword message."],
  ["Can we connect Meta and Instagram lead sources?", "Yes. Connect supported Click-to-WhatsApp campaigns, Facebook Lead Forms, and Instagram Auto DMs to capture leads and trigger configured replies."],
  ["Can we customise AI replies to match our agency’s voice?", "Yes. Add your service details, packages, case studies, and tone guidelines to the knowledge base. Use your agency’s terminology and route complex questions to your team."],
];

function AgencyDemo() {
  const [selected, setSelected] = useState(0);
  const reducedMotion = useReducedMotion();
  const step = demo[selected];

  return (
    <section id="agency-automation" aria-labelledby="agency-demo-title" className={container + " scroll-mt-28 py-14 sm:py-20"}>
      <Reveal>
        <div className="rounded-[1.75rem] bg-[#102e27] p-5 text-white sm:rounded-[2.25rem] sm:p-9 lg:p-12">
          <h2 id="agency-demo-title" className={heading}>From inbound brief <em className="font-serif font-normal text-[#b6eccd]">to proposal follow-up.</em></h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/75 sm:text-base">Choose a stage to see the trigger, example WhatsApp message, and CRM update. This preview uses sample data.</p>
          <div className="mt-7 grid gap-4 lg:grid-cols-[0.72fr_1.28fr]">
            <fieldset className="grid min-w-0 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              <legend className="sr-only">Choose an agency workflow stage</legend>
              {demo.map(({ label, icon: Icon }, index) => (
                <label key={label} className="cursor-pointer">
                  <input className="peer sr-only" type="radio" name="agency-demo-stage" checked={selected === index} onChange={() => setSelected(index)} />
                  <span className="flex h-full min-h-12 items-center gap-2 rounded-xl border border-white/20 px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10 peer-checked:border-[#b6eccd] peer-checked:bg-[#b6eccd] peer-checked:text-[#102e27] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
                    <Icon aria-hidden className="size-4 shrink-0" />{label}
                  </span>
                </label>
              ))}
            </fieldset>
            <div aria-live="polite" className="min-w-0 rounded-2xl bg-[#e8f4ec] p-4 text-[#153e32] sm:p-6">
              <motion.div key={step.label} initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{step.trigger}</h3>
                  <p className="w-fit rounded-full bg-[#cfe8d9] px-2.5 py-1 text-xs font-semibold">{step.stage}</p>
                </div>
                <p className="mt-2 text-xs font-medium text-[#436057]">{step.timing}</p>
                <div className="mt-3 rounded-2xl rounded-tl-sm bg-white p-3.5 sm:p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold"><Image src="/integrations/whatsapp-business.png" alt="" width={19} height={19} className="object-contain" />WhatsApp message preview</p>
                  <p className="mt-2 text-sm leading-relaxed">{step.message}</p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#436057]">{step.detail}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function AgencySections() {
  return (
    <div className="text-[#122f26]">
      <section className={container + " pb-12 pt-24 sm:pb-16 sm:pt-28"}>
        <div className="grid items-center gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.095em] text-[#12533f] sm:text-xs"><Palette aria-hidden className="size-4 shrink-0" /> For creative, digital &amp; performance marketing agencies</p>
            <h1 className="mt-5 text-balance text-[clamp(2.35rem,4.65vw,4.4rem)] font-semibold leading-[1.01] tracking-[-0.065em]">
              Close more retainers with an agency website that <em className="font-serif font-normal text-[#12533f]">follows up for you.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#436057] sm:text-lg">Showcase your best work, collect project briefs, and automate discovery calls and WhatsApp follow-ups while your team delivers client campaigns.</p>
            <div className="mt-7 flex flex-col flex-wrap gap-3 sm:flex-row">
              <a href={gateway} className={primary}>Build Your Agency Site Free <ArrowRight aria-hidden className="size-4 shrink-0" /></a>
              <a href="#agency-automation" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white/60 px-4 py-3 text-center text-sm font-semibold text-[#153e32] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]">
                See How Agency Automation Works <ArrowDown aria-hidden className="size-4 shrink-0" />
              </a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#436057]">
              {["No coding required", "Ready-to-publish portfolio pages", "Booking calendar & WhatsApp CRM"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5"><Check aria-hidden className="size-3.5 text-[#267256]" />{item}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="group relative isolate flex min-h-[320px] items-end overflow-hidden rounded-[1.75rem] bg-[#15382f] p-4 shadow-[0_22px_50px_-30px_#123b2e] sm:min-h-[420px] sm:rounded-[2.25rem] sm:p-6 lg:min-h-[445px]">
              <Image src="/images/industries/agencies.jpg" alt="" fill preload sizes="(max-width: 1023px) 90vw, 520px" className="-z-20 object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#102720]/85 via-[#102720]/10 to-transparent" />
              <div className="w-full max-w-[23rem] rounded-2xl border border-white/30 bg-white/95 p-4 shadow-xl backdrop-blur-sm sm:p-5">
                <p className="text-xs font-semibold text-[#41665a]">Example opportunity · Paid-media audit</p>
                <p className="mt-3 flex items-center gap-2.5 text-sm font-semibold"><CalendarDays aria-hidden className="size-5 text-[#267256]" />Discovery call booked</p>
                <p className="mt-3 flex items-center gap-2.5 border-t border-emerald-900/10 pt-3 text-sm"><ClipboardList aria-hidden className="size-5 shrink-0 text-[#267256]" />Brief shared with the account team</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="agency-outcomes-title" className="border-y border-emerald-900/10 bg-white/55 py-7">
        <div className={container}>
          <h2 id="agency-outcomes-title" className="text-base font-semibold">Built for creative studios, performance marketers, and full-service agencies</h2>
          <ul className="mt-4 grid gap-x-5 gap-y-4 md:grid-cols-3">
            {outcomes.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-4" /></span>
                <div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-relaxed text-[#436057] sm:text-sm">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AgencyDemo />

      <section aria-labelledby="agency-problems-title" className={container + " pb-12 sm:pb-16"}>
        <Reveal>
          <h2 id="agency-problems-title" className={heading}>Keep your pipeline moving <em className="font-serif font-normal text-[#12533f]">during client delivery.</em></h2>
          <div className="mt-6 grid gap-3">
            {problems.map(([problem, solution]) => (
              <div key={problem} className="grid gap-2.5 rounded-2xl border border-emerald-900/10 bg-white/75 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5">
                <p className="text-sm font-medium leading-relaxed text-[#436057]">{problem}</p>
                <p className="flex items-start gap-2 text-sm leading-relaxed"><CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-[#267256]" />{solution}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="agency-features-title" className={container + " pb-14 sm:pb-20"}>
        <Reveal><h2 id="agency-features-title" className={heading}>Show the work. <em className="font-serif font-normal text-[#12533f]">Win the next brief.</em></h2></Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {features.map(({ icon: Icon, title, items }, index) => (
            <Reveal key={title} delay={(index % 2) * 75} className="h-full">
              <article className={card + " h-full transition-colors hover:bg-white"}>
                <span className="grid size-11 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-5" /></span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
                <dl className="mt-4 space-y-3.5">
                  {items.map(([label, text]) => <div key={label}><dt className="text-sm font-semibold">{label}</dt><dd className="mt-1 text-sm leading-relaxed text-[#436057]">{text}</dd></div>)}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="agency-setup-title" className="border-y border-emerald-900/10 bg-[#edf5ed]/80 py-12 sm:py-16">
        <Reveal className={container}>
          <h2 id="agency-setup-title" className={heading}>Get ready for new briefs <em className="font-serif font-normal text-[#12533f]">in three steps.</em></h2>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {setup.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className={card}>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#12533f]"><Icon aria-hidden className="size-5" />Step {index + 1}</div>
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section aria-labelledby="agency-types-title" className={container + " py-14 sm:py-20"}>
        <Reveal>
          <h2 id="agency-types-title" className={heading}>Make it work <em className="font-serif font-normal text-[#12533f]">for your agency.</em></h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {agencies.map(({ title, text }) => (
              <article key={title} className={card}>
                <h3 className="flex items-start gap-2 text-lg font-semibold"><Users aria-hidden className="mt-1 size-4 shrink-0 text-[#267256]" />{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{text}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="agency-faq-title" className={container + " pb-14 sm:pb-20"}>
        <Reveal className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
          <h2 id="agency-faq-title" className={heading}>Agency <em className="font-serif font-normal text-[#12533f]">FAQs.</em></h2>
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/80">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group border-b border-emerald-900/10 last:border-b-0">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#287c62] sm:px-5 [&::-webkit-details-marker]:hidden">
                  {question}<ChevronDown aria-hidden className="size-4 shrink-0 motion-safe:transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-[#436057] sm:px-5">{answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="agency-cta-title" className={container + " pb-16 sm:pb-24"}>
        <Reveal className="rounded-[1.75rem] bg-[#dff0e4] px-5 py-12 text-center sm:rounded-[2.25rem] sm:px-12 sm:py-16">
          <h2 id="agency-cta-title" className={heading + " mx-auto max-w-3xl"}>Stop letting warm client leads <em className="font-serif font-normal text-[#12533f]">go cold.</em></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#436057] sm:text-base">Build an agency site that qualifies briefs, books discovery calls, and follows up on proposals through one workspace.</p>
          <a href={gateway} className={primary + " mt-6"}>Create Your Agency Site Free <ArrowRight aria-hidden className="size-4 shrink-0" /></a>
          <p className="mt-3 text-xs font-medium text-[#436057]">Free plan available · Built for creative &amp; marketing agencies</p>
        </Reveal>
      </section>
    </div>
  );
}
