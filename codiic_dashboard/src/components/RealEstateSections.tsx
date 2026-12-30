"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, Building2, CalendarDays, Check, CheckCircle2, ChevronDown,
  FileText, Globe2, LayoutGrid, MapPin, MessageCircle, Users, Warehouse,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const gateway = "https://gateway.codiic.com/login";
const container = "mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12";
const heading = "text-balance text-[clamp(2rem,5vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.055em]";
const card = "rounded-2xl border border-emerald-900/10 bg-white/80 p-5 sm:p-6";
const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#103d32] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#195944] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62] sm:px-6";

const workflow = [
  {
    label: "Share brochure", icon: FileText, stage: "Brochure Sent",
    event: "A buyer asks about a 3BHK",
    detail: "A project form or connected Click-to-WhatsApp conversation triggers a reply with the relevant brochure and floor plan.",
    message: "Hi Aditi, here’s the brochure for the 3BHK at Cedar Heights. It includes the layout, amenities, and payment plan.",
  },
  {
    label: "Qualify buyer", icon: MessageCircle, stage: "Brochure Sent",
    event: "The buyer replies with their preferences",
    detail: "Collect the buyer’s budget, preferred configuration, and intended use. Route the inquiry to the agent who handles that project.",
    message: "Are you looking for a home or an investment? Share your budget range and preferred move-in date so we can suggest a unit.",
  },
  {
    label: "Book a visit", icon: CalendarDays, stage: "Site Visit Scheduled",
    event: "The buyer chooses a time",
    detail: "Offer a physical site visit or virtual walkthrough. A confirmed time can be added to the assigned agent’s calendar.",
    message: "Choose a time for your Cedar Heights visit. Your confirmation includes the project’s map pin and relationship manager’s contact.",
  },
  {
    label: "Follow up", icon: Users, stage: "Visit Done",
    event: "Your agent marks the visit complete",
    detail: "Send a relevant follow-up after the walkthrough, or schedule future project updates for buyers who have opted in.",
    message: "Thanks for touring Cedar Heights, Aditi. Would you like the latest unit availability or a breakdown of the payment plan?",
  },
];

const visitTimes = ["11:00 AM", "3:30 PM"];
const pipeline = ["New Lead", "Brochure Sent", "Site Visit Scheduled", "Visit Done", "Negotiating", "Booked"];

const outcomes = [
  { icon: MessageCircle, label: "Reply while the buyer is looking", text: "Answer new inquiries with project details on WhatsApp." },
  { icon: CalendarDays, label: "Keep site visits on track", text: "Send calendar confirmations and reminders with directions." },
  { icon: Users, label: "Stay in touch until buyers are ready", text: "Follow up with relevant updates over a longer buying cycle." },
];

const problems = [
  ["Portal and ad inquiries wait while agents are showing properties.", "Connected lead sources can trigger a project-specific reply and bring the conversation into CRM 360."],
  ["Agents send the same brochures, floor plans, and map pins repeatedly.", "Share the right project materials when a buyer requests them and include directions in the visit confirmation."],
  ["Buyers who need more time disappear into spreadsheets.", "Keep their preferences and stage in the pipeline, then follow up with construction milestones or availability."],
];

const features = [
  {
    icon: Building2, title: "Property & project showcase",
    items: [
      ["Dedicated listing pages", "Present galleries, floor plans, amenities, location maps, payment plans, and applicable RERA details on a mobile-ready page."],
      ["Custom domain and project microsites", "Give new towers, plots, villas, and commercial spaces their own landing pages."],
      ["Brochure and price-sheet requests", "Capture buyer details with a short form and send the requested documents through a configured WhatsApp flow."],
    ],
  },
  {
    icon: CalendarDays, title: "Site-visit booking & reminders",
    items: [
      ["Self-serve scheduling", "Let buyers choose a physical site visit or virtual walkthrough from your website or a booking link in WhatsApp."],
      ["Timed visit reminders", "Schedule WhatsApp reminders, for example 24 hours and 2 hours before arrival, with a map pin and agent contact."],
      ["Easy rescheduling", "Include a link so buyers can choose another available time and keep the agent calendar up to date."],
    ],
  },
  {
    icon: MessageCircle, title: "Buyer qualification & AI follow-ups",
    items: [
      ["Project-specific replies", "Send brochures and pricing overviews to inquiries from your website, Click-to-WhatsApp ads, or connected Instagram messages."],
      ["AI buyer qualification", "Ask about 2BHK or 3BHK preference, budget, and investment goals, then assign the inquiry to the appropriate agent."],
      ["Longer-term follow-ups", "Share construction milestones, pre-launch offers, or price changes with buyers who want updates."],
    ],
  },
  {
    icon: LayoutGrid, title: "Real estate CRM 360 & team inbox",
    items: [
      ["Visual sales pipeline", "Track buyers from New Lead and Brochure Sent through Site Visit Scheduled, Visit Done, Negotiating, and Booked."],
      ["One inbox for the sales team", "Manage WhatsApp, Instagram, Facebook, and email conversations, with manual or configured automatic assignment."],
      ["Targeted project broadcasts", "Segment opted-in buyers by budget, property type, or stage to share relevant launches, offers, and inventory updates."],
    ],
  },
];

const setup = [
  { icon: Globe2, title: "Publish your property website", text: "Pick a template, add projects, floor plans and brochures, then connect your custom domain." },
  { icon: MessageCircle, title: "Connect WhatsApp & lead sources", text: "Link WhatsApp Business, Instagram, and Meta lead ads to bring connected inquiries into CRM 360." },
  { icon: CalendarDays, title: "Turn on site-visit & nurture flows", text: "Configure brochure replies, qualification questions, booking availability, and reminders." },
];

const segments = [
  { icon: Building2, title: "Residential developers & builders", text: "Create launch pages for new towers and townships, send brochures to Meta leads, and let buyers book project visits." },
  { icon: Users, title: "Brokers & channel partners", text: "Organise inventory from multiple developers, qualify budgets, and track agent ownership, pipeline stages, and commission details." },
  { icon: Warehouse, title: "Commercial & industrial leasing", text: "Present offices, retail units, and warehouses, share floor plans, and schedule inspections." },
  { icon: MapPin, title: "Plots, villas & holiday homes", text: "Send location pins, drone videos, and instalment plans to out-of-city and NRI buyers, then offer a virtual walkthrough." },
];

const faqs = [
  ["Can I create a landing page for each property launch?", "Yes. Create separate project pages or microsites with dedicated galleries, brochures, and WhatsApp follow-up flows."],
  ["Can I send brochures, floor plans, and map pins automatically?", "Yes. Configure a WhatsApp flow to send PDFs, images, videos, or a Google Maps link once a buyer submits an inquiry or messages you from a Click-to-WhatsApp ad."],
  ["How does lead assignment work for a sales team?", "Add your sales agents and route inquiries automatically based on your workflow, or assign them manually. The shared inbox and CRM show the current owner and deal stage."],
  ["Can I broadcast new launches and price updates?", "Yes. Segment eligible, opted-in buyers by their budget, property type, or stage. Use approved WhatsApp templates where required, with quick replies where supported."],
];

function PropertyWorkflow() {
  const [selected, setSelected] = useState(0);
  const [visitTime, setVisitTime] = useState<string>();
  const reducedMotion = useReducedMotion();
  const step = workflow[selected];
  const isBooking = step.label === "Book a visit";
  const currentStage = isBooking && !visitTime ? "Brochure Sent" : step.stage;

  return (
    <section id="site-visit-automation" aria-labelledby="property-workflow" className={container + " scroll-mt-28 py-14 sm:py-20"}>
      <Reveal>
        <div className="rounded-[1.75rem] bg-[#102e27] p-5 text-white sm:rounded-[2.25rem] sm:p-9 lg:p-12">
          <h2 id="property-workflow" className={heading + " max-w-3xl"}>From property inquiry <em className="font-serif font-normal text-[#b6eccd]">to site visit.</em></h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/75 sm:text-base">Explore the steps a buyer goes through, then choose a sample visit time to see the confirmation and CRM update.</p>
          <fieldset className="mt-6 flex flex-wrap gap-2">
            <legend className="sr-only">Choose a buyer journey step</legend>
            {workflow.map(({ label, icon: Icon }, index) => (
              <label key={label} className="cursor-pointer">
                <input type="radio" name="property-workflow-step" checked={selected === index} onChange={() => setSelected(index)} className="peer sr-only" />
                <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/10 peer-checked:border-[#b6eccd] peer-checked:bg-[#b6eccd] peer-checked:text-[#102e27] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white sm:px-4 sm:text-sm">
                  <Icon aria-hidden className="size-4" />{label}
                </span>
              </label>
            ))}
          </fieldset>
          <motion.div key={step.label} initial={reducedMotion ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
              <h3 className="text-lg font-semibold">{step.event}</h3>
              <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{step.detail}</p>
              {isBooking && (
                <fieldset className="mt-4 flex flex-wrap gap-2">
                  <legend className="mb-2 text-xs font-semibold text-emerald-50/80">Sample times · Saturday · IST</legend>
                  {visitTimes.map((time) => (
                    <label className="cursor-pointer" key={time}>
                      <input type="radio" name="property-visit-time" checked={visitTime === time} onChange={() => setVisitTime(time)} className="peer sr-only" />
                      <span className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-3 text-sm font-semibold peer-checked:bg-[#b6eccd] peer-checked:text-[#102e27] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">{time}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <p className="mt-4 text-xs text-emerald-50/70">Sample data. This demo does not create a booking or send a message.</p>
            </div>
            <div className="rounded-2xl bg-[#e8f4ec] p-4 text-[#153e32] sm:p-5">
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <Image src="/integrations/whatsapp-business.png" alt="" width={22} height={22} className="object-contain" /> WhatsApp message preview
              </div>
              <div className="mt-3 rounded-2xl rounded-tl-sm bg-white p-3.5 text-sm leading-relaxed" aria-live="polite">
                {isBooking && visitTime
                  ? `Hi Aditi, your Cedar Heights visit is booked for Saturday at ${visitTime} IST. Your confirmation includes the project map pin and your agent’s contact. Reminders are set for 24 hours and 2 hours before the visit.`
                  : step.message}
              </div>
            </div>
          </motion.div>
          <div className="mt-5" aria-live="polite">
            <p className="text-xs font-semibold text-[#b6eccd]">CRM 360 pipeline</p>
            <ol className="mt-2.5 flex flex-wrap gap-2 text-xs">
              {pipeline.map((stage) => (
                <li key={stage} aria-current={stage === currentStage ? "step" : undefined} className={stage === currentStage
                  ? "inline-flex items-center gap-1 rounded-full bg-[#b6eccd] px-3 py-1.5 font-semibold text-[#102e27]"
                  : "rounded-full border border-white/20 px-3 py-1.5 text-emerald-50/75"}>
                  {stage === currentStage && <Check aria-hidden className="size-3" />}{stage}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function RealEstateSections() {
  return (
    <div className="text-[#122f26]">
      <section className={container + " pb-12 pt-24 sm:pb-16 sm:pt-28"}>
        <div className="grid items-center gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.095em] text-[#12533f] sm:text-xs">
              <Building2 aria-hidden className="size-4 shrink-0" /> For real estate developers, brokers &amp; property agencies
            </p>
            <h1 className="mt-5 text-balance text-[clamp(2.35rem,4.65vw,4.4rem)] font-semibold leading-[1.01] tracking-[-0.065em]">
              Sell &amp; lease properties faster with a website that <em className="font-serif font-normal text-[#12533f]">books site visits for you.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#436057] sm:text-lg">
              Showcase residential and commercial listings, qualify buyers, and turn inquiries from your site and connected lead sources into WhatsApp conversations and scheduled property visits.
            </p>
            <div className="mt-7 flex flex-col flex-wrap gap-3 sm:flex-row">
              <a href={gateway} className={primary}>Launch Your Property Site Free <ArrowRight aria-hidden className="size-4 shrink-0" /></a>
              <a href="#site-visit-automation" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white/60 px-4 py-3 text-center text-sm font-semibold text-[#153e32] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]">
                See How Site-Visit Automation Works <ArrowDown aria-hidden className="size-4 shrink-0" />
              </a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#436057]">
              {["No coding required", "Ready-to-publish property pages", "WhatsApp CRM & visit reminders"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5"><Check aria-hidden className="size-3.5 text-[#267256]" />{item}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="group relative isolate flex min-h-[325px] flex-col justify-between gap-14 overflow-hidden rounded-[1.75rem] bg-[#15382f] p-4 shadow-[0_22px_50px_-30px_#123b2e] sm:min-h-[420px] sm:rounded-[2.25rem] sm:p-6 lg:min-h-[475px]">
              <Image src="/images/industries/real-estate.jpg" alt="" fill preload sizes="(max-width: 1023px) 90vw, 520px" className="-z-20 object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#102720]/85 via-transparent to-[#102720]/45" />
              <p className="w-fit rounded-full border border-white/30 bg-[#102720]/80 px-3 py-1.5 text-xs font-semibold text-white">Example buyer journey</p>
              <div className="w-full max-w-[22rem] rounded-2xl border border-white/30 bg-white/95 p-4 shadow-xl backdrop-blur-sm sm:p-5">
                <p className="flex items-center gap-2 text-xs font-semibold text-[#41665a]"><MapPin aria-hidden className="size-3.5" /> Cedar Heights · 3BHK inquiry</p>
                <ul className="mt-3 space-y-2.5 text-sm font-semibold text-[#153e32]">
                  <li className="flex items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#e3f1e8]"><Image src="/integrations/whatsapp-business.png" alt="" width={19} height={19} className="object-contain" /></span>Brochure shared on WhatsApp</li>
                  <li className="flex items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#e3f1e8]"><CalendarDays aria-hidden className="size-4" /></span>Site visit on the agent’s calendar</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="property-outcomes" className="border-y border-emerald-900/10 bg-white/55 py-7">
        <div className={container}>
          <h2 id="property-outcomes" className="text-base font-semibold">Built for developers, channel partners, and property consultants</h2>
          <ul className="mt-4 grid gap-x-5 gap-y-4 md:grid-cols-3">
            {outcomes.map(({ icon: Icon, label, text }) => (
              <li key={label} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-4" /></span>
                <div><h3 className="text-sm font-semibold">{label}</h3><p className="mt-1 text-xs leading-relaxed text-[#436057] sm:text-sm">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PropertyWorkflow />

      <section aria-labelledby="property-problems" className={container + " pb-12 sm:pb-16"}>
        <Reveal>
          <h2 id="property-problems" className={heading}>Keep buyers moving <em className="font-serif font-normal text-[#12533f]">between inquiries and visits.</em></h2>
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

      <section aria-labelledby="property-features" className={container + " pb-14 sm:pb-20"}>
        <Reveal><h2 id="property-features" className={heading}>One place for your listings, <em className="font-serif font-normal text-[#12533f]">buyers, and bookings.</em></h2></Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {features.map(({ icon: Icon, title, items }, index) => (
            <Reveal key={title} delay={(index % 2) * 75} className="h-full">
              <article className={card + " h-full transition-colors hover:bg-white"}>
                <span className="grid size-11 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-5" /></span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
                <dl className="mt-4 space-y-3.5">
                  {items.map(([label, text]) => (
                    <div key={label}><dt className="text-sm font-semibold">{label}</dt><dd className="mt-1 text-sm leading-relaxed text-[#436057]">{text}</dd></div>
                  ))}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="property-setup" className="border-y border-emerald-900/10 bg-[#edf5ed]/80 py-12 sm:py-16">
        <Reveal className={container}>
          <h2 id="property-setup" className={heading}>Start scheduling visits <em className="font-serif font-normal text-[#12533f]">in three steps.</em></h2>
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

      <section aria-labelledby="property-segments" className={container + " py-14 sm:py-20"}>
        <Reveal>
          <h2 id="property-segments" className={heading}>A workflow for <em className="font-serif font-normal text-[#12533f]">the properties you sell.</em></h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {segments.map(({ icon: Icon, title, text }) => (
              <article key={title} className={card}>
                <h3 className="flex items-start gap-2 text-lg font-semibold"><Icon aria-hidden className="mt-1 size-4 shrink-0 text-[#267256]" />{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{text}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="property-faq" className={container + " pb-14 sm:pb-20"}>
        <Reveal className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
          <h2 id="property-faq" className={heading}>Real estate <em className="font-serif font-normal text-[#12533f]">FAQs.</em></h2>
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

      <section aria-labelledby="property-cta" className={container + " pb-16 sm:pb-24"}>
        <Reveal className="rounded-[1.75rem] bg-[#dff0e4] px-5 py-12 text-center sm:rounded-[2.25rem] sm:px-12 sm:py-16">
          <h2 id="property-cta" className={heading + " mx-auto max-w-3xl"}>Turn property inquiries <em className="font-serif font-normal text-[#12533f]">into booked site visits.</em></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#436057] sm:text-base">Give buyers one place to explore your listings, request a brochure, and choose a visit time. Keep every follow-up in WhatsApp and CRM 360.</p>
          <a href={gateway} className={primary + " mt-6"}>Create Your Property Website Free <ArrowRight aria-hidden className="size-4 shrink-0" /></a>
          <p className="mt-3 text-xs font-medium text-[#436057]">Free plan available · Built for developers, brokers &amp; agencies</p>
        </Reveal>
      </section>
    </div>
  );
}
