"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowRight, Check, CheckCircle2, ChevronDown, Globe2, MessageCircle,
  PackageCheck, Repeat2, ShoppingBag, ShoppingCart, Store, Users, Workflow,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const loginUrl = "https://gateway.codiic.com/login";
const container = "mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12";
const heading = "text-balance text-[clamp(2.15rem,5vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.055em]";
const primaryButton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#103d32] px-6 py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#195944] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]";

const channels = [
  { name: "WhatsApp Business", src: "/integrations/whatsapp-business.png" },
  { name: "Instagram", src: "/integrations/instagram.svg" },
  { name: "Facebook", src: "/integrations/facebook.svg" },
  { name: "Telegram", src: "/integrations/telegram.svg" },
];

const scenarios = [
  {
    name: "Abandoned cart", icon: ShoppingCart, trigger: "Checkout left incomplete",
    timing: "Example schedule · 15 min, 6 hr, 24 hr",
    customer: "Hi Anika, your Everyday Tote is still in your cart. Here’s your checkout link if you’d like to finish your order.",
    action: "Resume checkout", result: "Stop reminders when the shopper checks out or opts out.",
    detail: "Send eligible shoppers a WhatsApp reminder with a direct checkout link. Build a sequence that stops when the customer buys.",
  },
  {
    name: "Product inquiry", icon: MessageCircle, trigger: "“Is cash on delivery available?”",
    timing: "When a shopper sends a message",
    customer: "Hi Anika! Share your PIN code and we’ll check delivery and cash-on-delivery options for your area.",
    action: "See product details", result: "Save the conversation to CRM 360 so your team can pick it up.",
    detail: "Use AI or keyword replies to handle common questions from WhatsApp and Instagram, and route remaining questions to your team.",
  },
  {
    name: "Repeat purchase", icon: Repeat2, trigger: "Refill reminder becomes due",
    timing: "Example schedule · 30 days after delivery",
    customer: "Hi Anika, running low on your Daily Cleanser? Here’s a quick link to restock when you’re ready.",
    action: "View reorder link", result: "Use purchase history to send reminders to the right customer segment.",
    detail: "Schedule relevant reminders after delivery based on the product, purchase date, and customer preferences.",
  },
];

const comparison = [
  ["Shoppers leave with products in their cart.", "A WhatsApp reminder gives eligible shoppers a direct link back to checkout."],
  ["Stock and price questions sit unread in DMs.", "AI and keyword replies can answer common questions while your team is busy."],
  ["Orders, chats, and contact records live in separate tools.", "The storefront, shared inbox, and CRM 360 keep customer context together."],
];

const features = [
  {
    icon: Store, title: "Storefront & product catalog",
    bullets: [
      ["Mobile-first themes", "Showcase products and variants with checkout built for mobile shoppers."],
      ["Your domain and branding", "Add your custom domain, policies, blog, and campaign landing pages."],
      ["Catalog sync", "Use the same product catalog on your storefront and in supported chat channels."],
    ],
  },
  {
    icon: Workflow, title: "Cart & lead follow-ups",
    bullets: [
      ["Cart recovery", "Set a schedule for WhatsApp reminders that bring shoppers straight back to checkout."],
      ["AI follow-up sequences", "Answer common questions about delivery, stock, and cash on delivery."],
      ["Click-to-WhatsApp & Instagram Auto DM", "Share product links after ad clicks or keyword comments and track conversations in CRM 360."],
    ],
  },
  {
    icon: PackageCheck, title: "Order updates & repeat purchases",
    bullets: [
      ["Order notifications", "Send confirmations and updates when orders ship or are delivered."],
      ["Drips and reorder reminders", "Schedule refill reminders, review requests, and loyalty offers after purchase."],
      ["Segmented broadcasts", "Target first-time buyers, VIP customers, or inactive shoppers with relevant offers."],
    ],
  },
  {
    icon: Users, title: "Shared inbox & Retail CRM 360",
    bullets: [
      ["One inbox for your team", "Manage WhatsApp, Instagram, Facebook, Telegram, and email conversations together."],
      ["Customer details beside every chat", "Review previous orders, cart value, labels, and deal stage before replying."],
    ],
  },
];

const steps = [
  { icon: Store, title: "Build your store", text: "Pick a retail theme, add products and branding, configure payment or COD options, then publish on your custom domain." },
  { icon: Globe2, title: "Connect your channels", text: "Link WhatsApp Business and Instagram to bring conversations and supported catalog activity into your workspace." },
  { icon: Workflow, title: "Turn on follow-up flows", text: "Set the triggers, timing, and templates for cart reminders, order alerts, and repeat-buyer campaigns." },
];

const categories = [
  { name: "Fashion & apparel", trigger: "A shopper asks about the fit", followUp: "Send a size guide, share a link back to their outfit, or announce the next seasonal drop." },
  { name: "Beauty, skincare & wellness", trigger: "A customer’s cleanser is running low", followUp: "Send a refill reminder 30 days after delivery, with the original product a tap away." },
  { name: "Electronics & gadgets", trigger: "A buyer needs to check compatibility", followUp: "Answer specs questions with AI, then suggest a compatible accessory after checkout." },
  { name: "Local retail & specialty food", trigger: "Your weekly menu is ready", followUp: "Share new stock on WhatsApp and take catalog orders for local delivery or pickup." },
];

const faqs = [
  ["Do I need a developer to build my store?", "You can pick a ready-made theme, upload products, and connect your domain without writing code."],
  ["Can I use my existing WhatsApp Business number?", "Connect through the WhatsApp Cloud API or use coexistence, where available, to keep your WhatsApp Business app connected alongside automations."],
  ["How do automated follow-ups stay relevant?", "Trigger messages from real shopper actions, like leaving a cart or placing an order. Send marketing reminders to opted-in shoppers, use approved WhatsApp templates where required, and give recipients a clear way to opt out."],
  ["Can I send broadcasts for sales and new launches?", "Use purchase history or customer labels to create a segment, then send a targeted WhatsApp broadcast with product cards and quick-buy buttons where supported."],
];

function FollowUpDemo() {
  const [selected, setSelected] = useState(0);
  const reduceMotion = useReducedMotion();
  const scenario = scenarios[selected];

  return (
    <section id="retail-follow-ups" aria-labelledby="retail-demo-title" className="scroll-mt-28 py-14 sm:py-20">
      <Reveal className={container}>
        <div className="rounded-[1.75rem] bg-[#102e27] p-5 text-white sm:rounded-[2.25rem] sm:p-9 lg:p-12">
          <div className="max-w-2xl">
            <h2 id="retail-demo-title" className={heading}>See how follow-ups <em className="font-serif font-normal text-[#b6eccd]">work.</em></h2>
            <p className="mt-4 text-sm leading-relaxed text-emerald-50/75 sm:text-base">Choose a shopper action to preview the trigger, WhatsApp message, and next step. The examples use sample data.</p>
          </div>
          <fieldset className="mt-7 flex flex-wrap gap-2">
            <legend className="sr-only">Choose a follow-up scenario</legend>
            {scenarios.map(({ name, icon: Icon }, index) => (
              <label key={name} className="cursor-pointer">
                <input className="peer sr-only" type="radio" name="retail-scenario" checked={selected === index} onChange={() => setSelected(index)} />
                <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-white/10 peer-checked:border-[#b6eccd] peer-checked:bg-[#b6eccd] peer-checked:text-[#102e27] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white sm:text-sm">
                  <Icon aria-hidden className="size-4" />{name}
                </span>
              </label>
            ))}
          </fieldset>
          <div aria-live="polite" className="mt-6">
            <AnimatePresence initial={false} mode="wait">
              <motion.div key={scenario.name} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -5 }} transition={{ duration: 0.18 }} className="grid min-w-0 gap-3 lg:grid-cols-[0.85fr_1.2fr_0.85fr]">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
                  <p className="text-xs font-semibold text-[#b6eccd]">Trigger</p>
                  <p className="mt-3 text-lg font-semibold">{scenario.trigger}</p>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{scenario.timing}</p>
                  <p className="mt-4 text-sm leading-relaxed text-emerald-50/75">{scenario.detail}</p>
                </div>
                <div className="rounded-2xl bg-[#e9f4eb] p-4 text-[#122f28] sm:p-5">
                  <div className="flex items-center gap-2.5 text-sm font-semibold">
                    <Image src="/integrations/whatsapp-business.png" alt="" width={24} height={24} className="size-6 object-contain" />
                    WhatsApp message preview
                  </div>
                  <div className="mt-4 rounded-2xl rounded-tl-sm bg-white p-4 shadow-sm">
                    <p className="text-sm leading-relaxed">{scenario.customer}</p>
                    <p className="mt-3 border-t border-emerald-900/10 pt-3 text-sm font-semibold text-[#146047]">{scenario.action} <ArrowRight aria-hidden className="inline size-3.5" /></p>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
                  <CheckCircle2 aria-hidden className="size-5 text-[#b6eccd]" />
                  <p className="mt-3 text-sm font-semibold">What happens next</p>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{scenario.result}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function RetailD2CSections() {
  return (
    <div>
      <section className={container + " pb-12 pt-32 sm:pb-16 sm:pt-40"}>
        <div className="grid items-center gap-9 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#12533f] sm:text-xs">
              <ShoppingBag aria-hidden className="size-4" /> For retail brands &amp; D2C stores
            </div>
            <h1 className="mt-6 text-balance text-[clamp(2.6rem,5.55vw,5.05rem)] font-semibold leading-[0.99] tracking-[-0.065em] text-[#122a23]">
              Sell online with a storefront that <em className="font-serif font-normal text-[#12533f]">follows up for you.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#436057] sm:text-lg">
              Launch a mobile-ready store connected to WhatsApp, Instagram, and CRM 360. Set up follow-ups for abandoned carts, product questions, and repeat purchases.
            </p>
            <div className="mt-7 flex flex-col flex-wrap gap-3 min-[480px]:flex-row">
              <a href={loginUrl} className={primaryButton}>Launch Your Store Free <ArrowRight aria-hidden className="size-4" /></a>
              <a href="#retail-follow-ups" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white/50 px-5 py-3 text-center text-sm font-semibold text-[#153e32] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287c62]">
                See How Follow-Ups Work <ArrowDown aria-hidden className="size-4" />
              </a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#436057]">
              {["No coding required", "Publish from a theme", "WhatsApp & AI follow-ups"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5"><Check aria-hidden className="size-3.5 text-[#267256]" />{item}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="group relative isolate flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#13362b] p-4 text-white shadow-[0_22px_50px_-30px_#123b2e] sm:min-h-[445px] sm:rounded-[2.25rem] sm:p-6">
              <Image src="/images/industries/retail.jpg" alt="Clothing displayed in a retail store" fill preload sizes="(max-width: 1023px) 90vw, 530px" className="-z-20 object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#102720]/75 via-[#102720]/10 to-[#102720]/85" />
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-[#102720]/65 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm"><Store aria-hidden className="size-4" /> Storefront workflow example</p>
              <div className="w-full max-w-[23rem] rounded-2xl border border-white/30 bg-white/95 p-4 text-[#16362c] shadow-lg backdrop-blur-sm sm:p-5">
                <p className="text-xs font-semibold text-[#41665a]">Shopper activity</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e5f1e9]"><ShoppingCart aria-hidden className="size-4" /></span>
                  <div><p className="text-sm font-semibold">Everyday Tote left in cart</p><p className="mt-0.5 text-xs text-[#41665a]">Checkout link ready for the reminder</p></div>
                </div>
                <div className="mt-3 flex items-center gap-3 border-t border-emerald-900/10 pt-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e5f1e9]"><Image src="/integrations/whatsapp-business.png" alt="" width={20} height={20} className="size-5 object-contain" /></span>
                  <div><p className="text-sm font-semibold">WhatsApp follow-up queued</p><p className="mt-0.5 text-xs text-[#41665a]">Example rule · 15 minutes after checkout is left</p></div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-label="Connected retail channels" className="border-y border-emerald-900/10 bg-white/45 py-5">
        <div className={container + " flex flex-wrap items-center gap-x-6 gap-y-4"}>
          <p className="text-sm font-semibold text-[#16362c]">Stay in touch where your customers shop</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:gap-x-6">
            {channels.map(({ name, src }) => (
              <li key={name} className="flex items-center gap-2 text-xs font-medium text-[#436057] sm:text-sm">
                <Image src={src} alt="" width={20} height={20} className="size-5 object-contain" />{name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FollowUpDemo />

      <section aria-labelledby="retail-comparison-title" className={container + " py-8 sm:py-12"}>
        <Reveal>
          <h2 id="retail-comparison-title" className={heading}>Keep the sale moving <em className="font-serif font-normal text-[#12533f]">after the first visit.</em></h2>
          <div className="mt-7 grid gap-3">
            {comparison.map(([problem, solution]) => (
              <div key={problem} className="grid gap-3 rounded-2xl border border-emerald-900/10 bg-white/75 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5">
                <p className="text-sm leading-relaxed text-[#436057]"><span className="mb-1 block text-xs font-semibold text-[#153e32]">What gets in the way</span>{problem}</p>
                <p className="flex items-start gap-2 text-sm leading-relaxed text-[#153e32]"><CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-[#267256]" /><span>{solution}</span></p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="retail-features-title" className={container + " py-12 sm:py-20"}>
        <Reveal>
          <h2 id="retail-features-title" className={heading}>From first checkout <em className="font-serif font-normal text-[#12533f]">to the next order.</em></h2>
        </Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {features.map(({ icon: Icon, title, bullets }, index) => (
            <Reveal key={title} delay={(index % 2) * 80} className="h-full">
              <article className="h-full rounded-[1.5rem] border border-emerald-900/10 bg-white/80 p-5 transition-colors hover:bg-white sm:p-7">
                <span className="grid size-11 place-items-center rounded-xl bg-[#e3f1e8] text-[#12533f]"><Icon aria-hidden className="size-5" /></span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#16362c] sm:text-2xl">{title}</h3>
                <dl className="mt-4 space-y-4">
                  {bullets.map(([name, desc]) => (
                    <div key={name}><dt className="text-sm font-semibold text-[#153e32]">{name}</dt><dd className="mt-0.5 text-sm leading-relaxed text-[#436057]">{desc}</dd></div>
                  ))}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="retail-setup-title" className="border-y border-emerald-900/10 bg-[#edf5ed]/80 py-12 sm:py-16">
        <Reveal className={container}>
          <h2 id="retail-setup-title" className={heading}>Get your store running <em className="font-serif font-normal text-[#12533f]">in three steps.</em></h2>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="rounded-2xl border border-emerald-900/10 bg-white/85 p-5 sm:p-6">
                <div className="flex items-center gap-3 text-[#12533f]"><Icon aria-hidden className="size-5" /><span className="text-xs font-semibold">Step {index + 1}</span></div>
                <h3 className="mt-3 text-lg font-semibold text-[#16362c]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#436057]">{text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section aria-labelledby="retail-categories-title" className={container + " py-12 sm:py-20"}>
        <Reveal>
          <h2 id="retail-categories-title" className={heading}>Follow-ups that fit <em className="font-serif font-normal text-[#12533f]">what you sell.</em></h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {categories.map(({ name, trigger, followUp }) => (
              <article key={name} className="rounded-2xl border border-emerald-900/10 bg-white/75 p-5 transition-colors hover:bg-white sm:p-6">
                <h3 className="text-lg font-semibold text-[#153e32]">{name}</h3>
                <p className="mt-3 inline-flex items-start gap-2 text-sm font-semibold text-[#17654c]"><ArrowRight aria-hidden className="mt-0.5 size-4 shrink-0" />{trigger}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#436057]">{followUp}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="retail-faq-title" className={container + " pb-14 sm:pb-20"}>
        <Reveal className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-12">
          <h2 id="retail-faq-title" className={heading}>Retail &amp; D2C <em className="font-serif font-normal text-[#12533f]">FAQs.</em></h2>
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

      <section aria-labelledby="retail-cta-title" className={container + " pb-16 sm:pb-24"}>
        <Reveal className="rounded-[1.75rem] bg-[#dff0e4] px-5 py-12 text-center sm:rounded-[2.25rem] sm:px-12 sm:py-16">
          <h2 id="retail-cta-title" className={heading + " mx-auto max-w-3xl text-[#123229]"}>Stop letting warm shoppers <em className="font-serif font-normal text-[#12533f]">walk away.</em></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#436057] sm:text-base">Give shoppers an easy way to resume checkout, get an answer in chat, or reorder their favourite product.</p>
          <a href={loginUrl} className={primaryButton + " mt-6"}>Create Your Store Now <ArrowRight aria-hidden className="size-4" /></a>
          <p className="mt-3 text-xs font-medium text-[#436057]">Start on the Free Plan · Upgrade as you scale</p>
        </Reveal>
      </section>
    </div>
  );
}
