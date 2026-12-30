"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, BriefcaseBusiness, CalendarDays, Check, CheckCircle2,
  ChevronDown, Clock3, Globe2, LayoutGrid, MessageCircle, Users, Workflow,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const gateway = "https://gateway.codiic.com/login";
const wrapper = "mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12";
const title = "text-balance text-[clamp(2rem,5vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.055em] text-[#122f26]";
const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#103d32] px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#195944] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]";
const card = "rounded-2xl border border-emerald-900/10 bg-white/80 p-5 sm:p-6";

const outcomes = [
  { icon: MessageCircle, name: "Respond sooner", detail: "Reply when inquiries are fresh with WhatsApp and AI responses." },
  { icon: CalendarDays, name: "Keep appointments on track", detail: "Give clients reminders and a way to reschedule." },
  { icon: Workflow, name: "Follow up on quotes", detail: "Send a proposal reminder when a prospect hasn’t replied." },
];

const problems = [
  ["An inquiry arrives while you’re with a client.", "A configured reply can acknowledge the request, collect context, and share a booking link."],
  ["Booking a short call takes a string of messages.", "Clients pick an available time themselves, then get a confirmation and a way to reschedule."],
  ["Quotes, missed calls, and renewals are scattered across chats.", "Track each client in CRM 360 and set a follow-up based on their stage or last service."],
];

const features = [
  {
    icon: Globe2, title: "Service website & portfolio",
    items: [
      ["Show what you do", "Present packages, case studies, testimonials, and credentials on a mobile-ready site."],
      ["Capture the right inquiries", "Connect your domain and add service menus, lead forms, and quote requests."],
      ["Update your site yourself", "Edit pricing, add services, or publish articles without writing code."],
    ],
  },
  {
    icon: CalendarDays, title: "Booking & reminders",
    items: [
      ["Let clients book anytime", "Share open slots on your site or send a booking link in WhatsApp."],
      ["Send scheduled reminders", "Set reminders on configured channels, such as WhatsApp and email, 24 hours and 1 hour before a visit or call."],
      ["Make rescheduling easy", "Include confirmation and rescheduling links so clients can change their booking."],
    ],
  },
  {
    icon: MessageCircle, title: "Lead capture & AI follow-ups",
    items: [
      ["Respond when inquiries arrive", "Configure replies for website forms, Click-to-WhatsApp ads, and Instagram DMs, including after hours."],
      ["Qualify leads and answer FAQs", "Use AI to answer common questions about rates, coverage, and what’s included, then guide prospects to booking."],
      ["Follow up on open proposals", "Schedule a nudge after a quote request or discovery call when the prospect hasn’t signed."],
    ],
  },
  {
    icon: LayoutGrid, title: "Client CRM 360 & Pipeline Board",
    items: [
      ["See where each client stands", "Move leads from New Inquiry to Call Booked, Proposal Sent, and Won on a visual pipeline."],
      ["Manage chats in one inbox", "Keep WhatsApp, Instagram, Facebook, Telegram, and email conversations together."],
      ["Ask for reviews and repeat bookings", "After completing a service, send a Google review link and schedule a check-in or renewal reminder."],
    ],
  },
];

const setup = [
  { icon: Globe2, title: "Launch your service website", copy: "Pick a theme, list your services or packages, and publish on your custom domain." },
  { icon: CalendarDays, title: "Connect your calendar & WhatsApp", copy: "Set your availability and connect WhatsApp Business and social channels so inquiries can reach CRM 360." },
  { icon: Workflow, title: "Activate booking & follow-up flows", copy: "Choose templates for lead replies, reminders, and post-call messages. Adjust the timing and tone to suit your business." },
];

const industries = [
  { title: "Consultants, coaches & freelancers", copy: "Showcase case studies, qualify discovery calls, and send a follow-up after a strategy session." },
  { title: "Marketing, design & IT agencies", copy: "Collect project briefs, track opportunities on the Pipeline Board, and follow up on pending proposals." },
  { title: "Home, repair & local services", copy: "Book inspections or site visits through WhatsApp, share technician arrival updates, and schedule annual maintenance reminders." },
  { title: "Legal, financial & tax advisors", copy: "Share document checklists before consultations, send appointment reminders, and schedule seasonal filing alerts." },
];

const faqs = [
  ["Can clients book through my website and WhatsApp?", "Yes. Clients can choose an open time on your website or use a booking link shared in a WhatsApp flow. With calendar and CRM connections in place, your team can see the booking alongside the client’s details."],
  ["Do I need a new number for WhatsApp automation?", "You can connect a WhatsApp Cloud API number. If your existing WhatsApp Business number is eligible for coexistence, you can keep using it with the Business app while connecting it to automation."],
  ["Can I customise the follow-up messages for my services?", "Yes. Start with a service template or adjust the copy, delay, and AI responses to reflect your offerings, pricing, and tone."],
  ["Can I automate review requests and repeat bookings?", "Yes. Use a completed service as a trigger to send a review link, then schedule later check-ins or renewal reminders where appropriate."],
];

const slots = ["10:00 AM", "11:30 AM", "3:00 PM"];

function ServiceHeading({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className={title}>{children}</h2>;
}

function BookingPreview() {
  const [slot, setSlot] = useState(slots[0]);
  const [confirmed, setConfirmed] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <section id="service-booking" aria-labelledby="service-booking-title" className={wrapper + " scroll-mt-28 py-14 sm:py-20"}>
      <Reveal>
        <div className="rounded-[1.75rem] bg-[#102e27] p-5 text-white sm:rounded-[2.25rem] sm:p-9 lg:p-12">
          <h2 id="service-booking-title" className={title + " max-w-3xl !text-white"}>
            From a new inquiry to a <em className="font-serif font-normal text-[#b6eccd]">booked consultation.</em>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/75 sm:text-base">
            Pick a sample time to see how CODIIC can confirm a booking, schedule reminders, and update the client’s CRM stage.
          </p>
          <div className="mt-7 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl bg-[#f7fbf7] p-4 text-[#153e32] sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dff0e4]"><CalendarDays aria-hidden className="size-5" /></span>
                <div>
                  <h3 className="font-semibold">Discovery call</h3>
                  <p className="mt-1 text-xs text-[#436057]">15 min · Sample schedule · IST</p>
                </div>
              </div>
              <fieldset className="mt-5 flex flex-wrap gap-2" disabled={confirmed}>
                <legend className="mb-2 text-sm font-semibold">Choose a time</legend>
                {slots.map((time) => (
                  <label key={time} className={confirmed ? "cursor-default" : "cursor-pointer"}>
                    <input type="radio" name="service-demo-time" checked={slot === time} onChange={() => setSlot(time)} className="peer sr-only" />
                    <span className="inline-flex min-h-11 items-center rounded-xl border border-emerald-900/20 bg-white px-3 text-xs font-semibold transition-colors peer-checked:border-[#17654c] peer-checked:bg-[#dff0e4] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#17654c] sm:px-4 sm:text-sm">{time}</span>
                  </label>
                ))}
              </fieldset>
              <button type="button" onClick={() => setConfirmed(!confirmed)} className={primary + " mt-5 w-full sm:w-auto"}>
                {confirmed ? "Try another time" : "Preview confirmation"}
                {confirmed ? <CalendarDays aria-hidden className="size-4" /> : <ArrowRight aria-hidden className="size-4" />}
              </button>
              <p className="mt-3 text-xs text-[#436057]">Demo only. No booking is created or message sent.</p>
            </div>
            <div aria-live="polite" className="rounded-2xl border border-white/15 bg-white/6 p-4 sm:p-6">
              <motion.div key={confirmed ? "confirmed" : "preview"} initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Image src="/integrations/whatsapp-business.png" alt="" width={23} height={23} className="object-contain" />
                    WhatsApp confirmation
                  </div>
                  <span className="rounded-full bg-[#b6eccd] px-2.5 py-1 text-xs font-semibold text-[#102e27]">{confirmed ? "Confirmed in demo" : "Message preview"}</span>
                </div>
                <p className="mt-3 rounded-2xl rounded-tl-sm bg-[#e8f4ec] px-4 py-3 text-sm leading-relaxed text-[#153e32]">
                  Hi Maya, your discovery call is booked for {slot} IST. Open your confirmation to see the meeting details or choose another time.
                </p>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#b6eccd]"><Clock3 aria-hidden className="size-3.5" /> Example reminders</dt>
                    <dd className="mt-1 text-sm text-emerald-50/80">24 hours and 1 hour before</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#b6eccd]"><LayoutGrid aria-hidden className="size-3.5" /> CRM 360 stage</dt>
                    <dd className="mt-1 text-sm text-emerald-50/80">{confirmed ? "Call Booked" : "New Inquiry"}</dd>
                  </div>
                </dl>
              </motion.div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function ServiceBusinessSections() {
  return (
    <>
      <section className={wrapper + " pb-12 pt-32 sm:pb-16 sm:pt-40"}>
        <div className="grid items-center gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#12533f] sm:text-xs">
              <BriefcaseBusiness aria-hidden className="size-4 shrink-0" /> For service businesses, agencies &amp; consultants
            </p>
            <h1 className="mt-5 text-balance text-[clamp(2.55rem,5.35vw,4.9rem)] font-semibold leading-[1.01] tracking-[-0.065em] text-[#122f26]">
              Win more clients with a website that <em className="font-serif font-normal text-[#12533f]">books &amp; follows up for you.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#436057] sm:text-lg">
              Showcase your work, capture qualified inquiries, and let clients book appointments. CODIIC connects your calendar, CRM, and WhatsApp follow-ups while you serve clients.
            </p>
            <div className="mt-7 flex flex-col flex-wrap gap-3 sm:flex-row">
              <a href={gateway} className={primary}>Build Your Service Site Free <ArrowRight aria-hidden className="size-4 shrink-0" /></a>
              <a href="#service-booking" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white/60 px-4 py-3 text-center text-sm font-semibold text-[#153e32] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]">
                See How Automated Booking Works <ArrowDown aria-hidden className="size-4 shrink-0" />
              </a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#436057]">
              {["No coding required", "Ready-to-publish templates", "Calendar, CRM & WhatsApp"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5"><Check aria-hidden className="size-3.5 text-[#267256]" />{item}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="group relative isolate flex min-h-[320px] items-end overflow-hidden rounded-[1.75rem] bg-[#16382f] p-4 shadow-[0_22px_50px_-30px_#123b2e] sm:min-h-[420px] sm:rounded-[2.25rem] sm:p-6 lg:min-h-[470px]">
              <Image src="/images/industries/services.jpg" alt="" fill preload sizes="(max-width: 1023px) 90vw, 520px" className="-z-20 object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#102720]/85 via-[#102720]/10 to-transparent" />
              <div className="w-full max-w-[22rem] rounded-2xl border border-white/30 bg-white/95 p-4 text-[#153e32] shadow-xl backdrop-blur-sm sm:p-5">
                <p className="text-xs font-semibold text-[#41665a]">Consultation workflow example</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e3f1e8]"><CalendarDays aria-hidden className="size-5" /></span>
                  <div><p className="text-sm font-semibold">Discovery call booked</p><p className="mt-0.5 text-xs text-[#41665a]">CRM stage updated to Call Booked</p></div>
                </div>
                <div className="mt-3 flex items-center gap-2.5 border-t border-emerald-900/10 pt-3 text-xs font-medium">
                  <Image src="/integrations/whatsapp-business.png" alt="" width={20} height={20} className="object-contain" />
                  WhatsApp reminder scheduled
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="service-outcomes-title" className="border-y border-emerald-900/10 bg-white/55 py-7">
        <div className={wrapper}>
          <h2 id="service-outcomes-title" className="text-base font-semibold text-[#153e32]">Built for consultants, agencies, and local service providers</h2>
          <ul className="mt-4 grid gap-x-5 gap-y-4 md:grid-cols-3">
            {outcomes.map(({ icon: Icon, name, detail }) => (
              <li key={name} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-4" /></span>
                <div><h3 className="text-sm font-semibold text-[#153e32]">{name}</h3><p className="mt-1 text-xs leading-relaxed text-[#436057] sm:text-sm">{detail}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingPreview />

      <section aria-labelledby="service-problems-title" className={wrapper + " pb-12 sm:pb-16"}>
        <Reveal>
          <ServiceHeading id="service-problems-title">Spend less time chasing <em className="font-serif font-normal text-[#12533f]">the next booking.</em></ServiceHeading>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#436057] sm:text-base">Your website can handle the first reply, scheduling, and the next follow-up while you’re with a client.</p>
          <div className="mt-6 grid gap-3">
            {problems.map(([problem, solution]) => (
              <div key={problem} className="grid gap-2.5 rounded-2xl border border-emerald-900/10 bg-white/75 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5">
                <p className="text-sm font-medium leading-relaxed text-[#436057]">{problem}</p>
                <p className="flex items-start gap-2 text-sm leading-relaxed text-[#153e32]"><CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-[#267256]" />{solution}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="service-features-title" className={wrapper + " pb-14 sm:pb-20"}>
        <Reveal><ServiceHeading id="service-features-title">From first inquiry <em className="font-serif font-normal text-[#12533f]">to repeat client.</em></ServiceHeading></Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {features.map(({ icon: Icon, title, items }, index) => (
            <Reveal key={title} delay={(index % 2) * 75} className="h-full">
              <article className={card + " h-full transition-colors hover:bg-white"}>
                <span className="grid size-11 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-5" /></span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#153e32] sm:text-2xl">{title}</h3>
                <dl className="mt-4 space-y-3.5">
                  {items.map(([name, copy]) => (
                    <div key={name}><dt className="text-sm font-semibold text-[#153e32]">{name}</dt><dd className="mt-1 text-sm leading-relaxed text-[#436057]">{copy}</dd></div>
                  ))}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="service-setup-title" className="border-y border-emerald-900/10 bg-[#edf5ed]/80 py-12 sm:py-16">
        <Reveal className={wrapper}>
          <ServiceHeading id="service-setup-title">Get ready to take bookings <em className="font-serif font-normal text-[#12533f]">in three steps.</em></ServiceHeading>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {setup.map(({ icon: Icon, title, copy }, index) => (
              <li key={title} className={card}>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#12533f]"><Icon aria-hidden className="size-5" />Step {index + 1}</div>
                <h3 className="mt-3 text-lg font-semibold text-[#153e32]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{copy}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section aria-labelledby="service-industries-title" className={wrapper + " py-14 sm:py-20"}>
        <Reveal>
          <ServiceHeading id="service-industries-title">Make it work <em className="font-serif font-normal text-[#12533f]">for your practice.</em></ServiceHeading>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {industries.map(({ title, copy }) => (
              <article key={title} className={card}>
                <h3 className="flex items-start gap-2 text-lg font-semibold text-[#153e32]"><Users aria-hidden className="mt-1 size-4 shrink-0 text-[#267256]" />{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{copy}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="service-faq-title" className={wrapper + " pb-14 sm:pb-20"}>
        <Reveal className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
          <ServiceHeading id="service-faq-title">Booking &amp; follow-up <em className="font-serif font-normal text-[#12533f]">FAQs.</em></ServiceHeading>
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/80">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group border-b border-emerald-900/10 last:border-b-0">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-semibold text-[#153e32] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#287c62] sm:px-5 [&::-webkit-details-marker]:hidden">
                  {question}<ChevronDown aria-hidden className="size-4 shrink-0 motion-safe:transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-[#436057] sm:px-5">{answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="service-cta-title" className={wrapper + " pb-16 sm:pb-24"}>
        <Reveal className="rounded-[1.75rem] bg-[#dff0e4] px-5 py-12 text-center sm:rounded-[2.25rem] sm:px-12 sm:py-16">
          <h2 id="service-cta-title" className={title + " mx-auto max-w-3xl"}>Stop chasing leads manually. <em className="font-serif font-normal text-[#12533f]">Start filling your calendar.</em></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#436057] sm:text-base">Launch your service website with self-serve bookings, automated WhatsApp follow-ups, and a built-in CRM.</p>
          <a href={gateway} className={primary + " mt-6"}>Create Your Service Site Free <ArrowRight aria-hidden className="size-4 shrink-0" /></a>
          <p className="mt-3 text-xs font-medium text-[#436057]">Free plan available · No credit card required</p>
        </Reveal>
      </section>
    </>
  );
}
