"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown, Globe2, LayoutGrid, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import type { BookingSolutionContent } from "@/data/booking-solutions";

const base = "mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12";
const heading = "text-balance text-[clamp(2rem,5vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.055em]";
const card = "rounded-2xl border border-emerald-900/10 bg-white/80 p-5 sm:p-6";
const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#103d32] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#195944] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]";
const login = "https://gateway.codiic.com/login";
const featureIcons = [Globe2, CalendarDays, MessageCircle, LayoutGrid];
const optionClass = "inline-flex min-h-11 items-center rounded-xl border border-white/20 px-3 py-2 text-sm font-semibold transition-colors hover:bg-white/10 peer-checked:border-[#b6eccd] peer-checked:bg-[#b6eccd] peer-checked:text-[#102e27] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white";

function WhatsAppLogo() {
  return <Image src="/integrations/whatsapp-business.png" alt="" width={20} height={20} className="size-5 shrink-0 object-contain" />;
}

function BookingDemo({ content }: { content: BookingSolutionContent }) {
  const [selected, setSelected] = useState(0);
  const [time, setTime] = useState("");
  const reducedMotion = useReducedMotion();
  const scenario = content.scenarios[selected];
  const isBooking = selected === 1;
  const booked = isBooking && !!time;
  const message = booked ? content.bookingConfirmation.replace("{time}", time) : scenario.message;
  const stage = isBooking && !booked ? "Awaiting booking" : content.stages[selected];

  return (
    <section id="booking-automation" aria-labelledby="booking-demo-title" className={base + " scroll-mt-28 py-14 sm:py-20"}>
      <Reveal>
        <div className="rounded-[1.75rem] bg-[#102e27] p-5 text-white sm:rounded-[2.25rem] sm:p-9 lg:p-12">
          <h2 id="booking-demo-title" className={heading + " max-w-3xl"}>{content.demoTitle}.</h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/75 sm:text-base">Explore the workflow, then choose a time to see the confirmation and CRM update. This preview uses sample data.</p>
          <fieldset className="mt-6 flex flex-wrap gap-2">
            <legend className="sr-only">Choose a workflow stage</legend>
            {content.scenarios.map(({ label }, index) => (
              <label key={label} className="cursor-pointer">
                <input type="radio" name="booking-demo-stage" checked={selected === index} onChange={() => setSelected(index)} className="peer sr-only" />
                <span className={optionClass}>{label}</span>
              </label>
            ))}
          </fieldset>
          <motion.div key={scenario.label} initial={reducedMotion ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mt-5 grid gap-4 md:grid-cols-[0.88fr_1.12fr]">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
              <p className="text-xs font-semibold text-[#b6eccd]">What triggers the message</p>
              <h3 className="mt-2 text-lg font-semibold">{scenario.title}</h3>
              {isBooking && (
                <fieldset className="mt-4 flex flex-wrap gap-2">
                  <legend className="mb-2 text-xs text-emerald-50/80">{content.bookingLabel} · Saturday · IST</legend>
                  {content.times.map((slot) => (
                    <label key={slot} className="cursor-pointer">
                      <input type="radio" name="booking-demo-time" checked={time === slot} onChange={() => setTime(slot)} className="peer sr-only" />
                      <span className={optionClass}>{slot}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <p className="mt-4 text-xs text-emerald-50/70">Demo only. No message is sent or booking created.</p>
            </div>
            <div aria-live="polite" className="rounded-2xl bg-[#e8f4ec] p-4 text-[#153e32] sm:p-5">
              <p className="flex items-center gap-2.5 text-sm font-semibold"><WhatsAppLogo />WhatsApp message preview</p>
              <p className="mt-3 rounded-2xl rounded-tl-sm bg-white p-3.5 text-sm leading-relaxed">{message}</p>
              <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                <div><dt className="font-semibold">CRM stage</dt><dd className="mt-1">{stage}</dd></div>
                {booked && <div><dt className="font-semibold">Reminders</dt><dd className="mt-1">{content.reminders}</dd></div>}
              </dl>
            </div>
          </motion.div>
        </div>
      </Reveal>
    </section>
  );
}

export function BookingSolution({ content }: { content: BookingSolutionContent }) {
  return (
    <div className="text-[#122f26]">
      <section className={base + " pb-12 pt-24 sm:pb-16 sm:pt-28"}>
        <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.09em] text-[#12533f] sm:text-xs"><CalendarDays aria-hidden className="size-4 shrink-0" />{content.audience}</p>
            <h1 className="mt-5 text-balance text-[clamp(2.35rem,4.65vw,4.4rem)] font-semibold leading-[1.01] tracking-[-0.065em]">
              {content.headline[0]} <em className="font-serif font-normal text-[#12533f]">{content.headline[1]}</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#436057] sm:text-lg">{content.description}</p>
            <div className="mt-7 flex flex-col flex-wrap gap-3 sm:flex-row">
              <a href={login} className={primary}>{content.signup}<ArrowRight aria-hidden className="size-4 shrink-0" /></a>
              <a href="#booking-automation" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white/60 px-4 py-3 text-center text-sm font-semibold transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]">{content.demoLink}<ArrowDown aria-hidden className="size-4 shrink-0" /></a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#436057]">
              {content.benefits.map((item) => <li key={item} className="inline-flex items-center gap-1.5"><Check aria-hidden className="size-3.5 shrink-0 text-[#267256]" />{item}</li>)}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="group relative isolate flex min-h-[315px] items-end overflow-hidden rounded-[1.75rem] bg-[#15382f] p-4 shadow-[0_22px_50px_-30px_#123b2e] sm:min-h-[420px] sm:rounded-[2.25rem] sm:p-6">
              <Image src={content.image} alt="" fill preload sizes="(max-width: 1023px) 90vw, 520px" className="-z-20 object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#102720]/85 via-transparent to-transparent" />
              <div className="w-full max-w-[22rem] rounded-2xl border border-white/30 bg-white/95 p-4 shadow-xl backdrop-blur-sm sm:p-5">
                <p className="text-xs font-semibold text-[#41665a]">Booking workflow example</p>
                <p className="mt-2 flex items-center gap-2.5 text-sm font-semibold"><CalendarDays aria-hidden className="size-5 shrink-0 text-[#267256]" />{content.heroExample}</p>
                <p className="mt-3 flex items-center gap-2.5 border-t border-emerald-900/10 pt-3 text-sm"><WhatsAppLogo />WhatsApp reminder scheduled</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="booking-outcomes-title" className="border-y border-emerald-900/10 bg-white/55 py-7">
        <div className={base}>
          <h2 id="booking-outcomes-title" className="text-base font-semibold">{content.audienceTitle}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {content.outcomes.map(([name, copy]) => (
              <li key={name} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><CheckCircle2 aria-hidden className="size-4" /></span>
                <div><h3 className="text-sm font-semibold">{name}</h3><p className="mt-1 text-sm leading-relaxed text-[#436057]">{copy}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingDemo content={content} />

      <section aria-labelledby="booking-comparison-title" className={base + " pb-12 sm:pb-16"}>
        <Reveal>
          <h2 id="booking-comparison-title" className={heading}>{content.comparisonTitle}</h2>
          <div className="mt-6 grid gap-3">
            {content.comparisons.map(([problem, solution]) => (
              <div key={problem} className="grid gap-2.5 rounded-2xl border border-emerald-900/10 bg-white/75 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5">
                <p className="text-sm font-medium leading-relaxed text-[#436057]">{problem}</p>
                <p className="flex items-start gap-2 text-sm leading-relaxed"><CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-[#267256]" />{solution}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="booking-features-title" className={base + " pb-14 sm:pb-20"}>
        <Reveal><h2 id="booking-features-title" className={heading}>{content.featureTitle}</h2></Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {content.features.map(({ title, items }, index) => {
            const Icon = featureIcons[index];
            return (
              <Reveal key={title} delay={(index % 2) * 75} className="h-full">
                <article className={card + " h-full transition-colors hover:bg-white"}>
                  <span className="grid size-11 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-5" /></span>
                  <h3 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
                  <dl className="mt-4 space-y-3.5">
                    {items.map(([label, copy]) => <div key={label}><dt className="text-sm font-semibold">{label}</dt><dd className="mt-1 text-sm leading-relaxed text-[#436057]">{copy}</dd></div>)}
                  </dl>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="booking-setup-title" className="border-y border-emerald-900/10 bg-[#edf5ed]/80 py-12 sm:py-16">
        <Reveal className={base}>
          <h2 id="booking-setup-title" className={heading}>Start taking bookings <em className="font-serif font-normal text-[#12533f]">in three steps.</em></h2>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {content.setup.map(([name, copy], index) => (
              <li key={name} className={card}>
                <p className="text-xs font-semibold text-[#12533f]">Step {index + 1}</p>
                <h3 className="mt-3 text-lg font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{copy}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section aria-labelledby="booking-segments-title" className={base + " py-14 sm:py-20"}>
        <Reveal>
          <h2 id="booking-segments-title" className={heading}>Make the workflow <em className="font-serif font-normal text-[#12533f]">fit your business.</em></h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {content.segments.map(([name, copy]) => (
              <article key={name} className={card}>
                <h3 className="text-lg font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{copy}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="booking-faq-title" className={base + " pb-14 sm:pb-20"}>
        <Reveal className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
          <h2 id="booking-faq-title" className={heading}>Booking &amp; follow-up <em className="font-serif font-normal text-[#12533f]">FAQs.</em></h2>
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/80">
            {content.faqs.map(([question, answer]) => (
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

      <section aria-labelledby="booking-cta-title" className={base + " pb-16 sm:pb-24"}>
        <Reveal className="rounded-[1.75rem] bg-[#dff0e4] px-5 py-12 text-center sm:rounded-[2.25rem] sm:px-12 sm:py-16">
          <h2 id="booking-cta-title" className={heading + " mx-auto max-w-3xl"}>{content.close[0]} <em className="font-serif font-normal text-[#12533f]">{content.close[1]}</em></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#436057] sm:text-base">{content.closeText}</p>
          <a href={login} className={primary + " mt-6"}>{content.closeButton}<ArrowRight aria-hidden className="size-4 shrink-0" /></a>
          <p className="mt-3 text-xs font-medium text-[#436057]">Free plan available</p>
        </Reveal>
      </section>
    </div>
  );
}
