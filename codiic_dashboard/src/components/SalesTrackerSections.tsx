"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, ChevronDown, ChevronRight, Download, ExternalLink } from "lucide-react";
import {
  FIRST_SAMPLE_DATE, LAST_SAMPLE_DATE, SAMPLE_DATES, SAMPLE_SALES, SALES_CAPABILITIES,
  SALES_CHANNELS, SALES_FAQ, SALES_PRODUCTS, SALES_SETUP, SALES_TOOLS, summarizeSales,
} from "@/data/sales-tracker";
import { Reveal } from "./Reveal";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const TITLE = "text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] sm:text-5xl";
const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#064E3B]/20 transition-colors hover:bg-[#043B2C]";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d6e5db] bg-white px-5 py-2.5 text-sm font-bold text-[#10382d] transition-colors hover:border-[#064E3B]/40 hover:bg-[#eef7ee]";
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 1, minimumFractionDigits: 1 });
const dateLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const PERIODS = [
  { name: "Today", days: 1 }, { name: "7 Days", days: 7 },
  { name: "30 Days", days: 30 }, { name: "Custom", days: 0 },
] as const;

type Sort = "revenue" | "orders" | "margin";

function displayDate(iso: string) {
  return dateLabel.format(new Date(iso + "T00:00:00Z"));
}

function DailySales({ dates, rows }: { dates: string[]; rows: Parameters<typeof summarizeSales>[0] }) {
  const bucketSize = dates.length > 10 ? Math.ceil(dates.length / 8) : 1;
  const groups = dates.filter((_, index) => index % bucketSize === 0).map((start, index) => {
    const end = dates[Math.min((index + 1) * bucketSize - 1, dates.length - 1)];
    return {
      label: displayDate(start),
      range: start === end ? displayDate(start) : displayDate(start) + " to " + displayDate(end),
      revenue: summarizeSales(rows.filter(({ date }) => date >= start && date <= end)).revenue,
    };
  });
  const maxRevenue = Math.max(1, ...groups.map(({ revenue }) => revenue));

  return (
    <section aria-labelledby="sales-trend-title" className="min-w-0 rounded-2xl border border-[#dce8dc] bg-white p-3.5 text-[#142c23] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="sales-trend-title" className="text-sm font-bold">Gross revenue trend</h3>
        <span className="text-[11px] text-[#496657]">{bucketSize === 1 ? "By day" : "Grouped by " + bucketSize + " days"}</span>
      </div>
      {groups.length > 0 ? (
        <ol className="mt-3 flex min-w-0 gap-1 sm:gap-2">
          {groups.map(({ label, range, revenue }) => (
            <li key={range} className="group relative min-w-0 flex-1 text-center">
              <div className="flex h-[86px] items-end justify-center rounded-t-lg bg-[#f0f6ef] px-0.5 sm:px-2">
                <div aria-hidden className="w-full max-w-11 rounded-t bg-[#0d7758] motion-safe:transition-[height]" style={{ height: Math.max(2, revenue / maxRevenue * 78) }} />
              </div>
              <span aria-hidden className="mt-1 block truncate text-[9px] font-semibold leading-tight text-[#496657] sm:text-[10px]">{label}</span>
              <span className="sr-only">{range + ": " + inr.format(revenue)}</span>
              <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#102f29] px-2 py-1 text-[10px] font-bold text-white group-hover:block">{inr.format(revenue)}</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-xs text-[#496657]">Select a valid date range to see revenue.</p>}
    </section>
  );
}

function ProfitDashboard() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[2]);
  const [customStart, setCustomStart] = useState(FIRST_SAMPLE_DATE);
  const [customEnd, setCustomEnd] = useState(LAST_SAMPLE_DATE);
  const [sort, setSort] = useState<Sort>("revenue");
  const custom = period.days === 0;
  const start = custom ? customStart : SAMPLE_DATES[SAMPLE_DATES.length - period.days];
  const end = custom ? customEnd : LAST_SAMPLE_DATE;
  const valid = Boolean(start && end && start <= end && start >= FIRST_SAMPLE_DATE && end <= LAST_SAMPLE_DATE);
  const dates = valid ? SAMPLE_DATES.filter((date) => date >= start && date <= end) : [];
  const rows = valid ? SAMPLE_SALES.filter(({ date }) => date >= start && date <= end) : [];
  const totals = summarizeSales(rows);
  const skuRows = SALES_PRODUCTS.map(({ id, name }) => ({ id, name, ...summarizeSales(rows.filter((row) => row.product === id)) }))
    .sort((a, b) => b[sort] - a[sort]);
  const channels = SALES_CHANNELS.map(({ id, name, icon }) => ({ id, name, icon, ...summarizeSales(rows.filter((row) => row.channel === id)) }));
  const reduceMotion = useReducedMotion();
  const kpis = [
    { title: "Gross revenue", value: inr.format(totals.revenue), detail: totals.orders + " orders · " + inr.format(totals.aov) + " AOV", icon: "/icons/sales-tracker.svg" },
    { title: "COGS, shipping & RTO", value: inr.format(-totals.orderCosts), detail: inr.format(totals.rto) + " in RTO costs", icon: "/icons/product-library.svg" },
    { title: "Ad & broadcast costs", value: inr.format(-totals.marketing), detail: inr.format(totals.adSpend) + " in ad spend", icon: "/icons/advertiser-tracker.svg" },
    { title: "Net profit in this view", value: inr.format(totals.profit), detail: percent.format(totals.margin) + " net margin", icon: "/icons/analytics-reports.svg" },
  ];

  function exportSample() {
    const csv = [
      "SKU,Units,Revenue INR,Order costs INR,Marketing cost INR,Net profit INR,Net margin percent",
      ...skuRows.map((sku) => [sku.name, sku.orders, sku.revenue, sku.orderCosts, sku.marketing, sku.profit, (sku.margin * 100).toFixed(1)].join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "codiic-pnl-sample-" + start + "-to-" + end + ".csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section id="pnl-demo" aria-labelledby="pnl-title" className="relative isolate scroll-mt-24 rounded-[1.75rem] border border-[#1c493b] bg-[#102f29] p-3 text-white shadow-[0_32px_70px_-26px_#064e3b80] ring-4 ring-white/70 sm:p-5 lg:p-6">
      <div aria-hidden className="absolute inset-0 -z-10 rounded-[inherit] bg-[radial-gradient(ellipse_at_top_right,#2b634e,transparent_64%)]" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pnl-title" className="flex items-center gap-2.5 text-lg font-bold tracking-tight sm:text-2xl"><Image src="/icons/sales-tracker.svg" alt="" width={28} height={28} className="shrink-0 rounded-lg bg-white p-1" /> Profit dashboard</h2>
        <p className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">Illustrative data</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Reporting period" className="flex flex-wrap gap-1.5">
          {PERIODS.map((item) => (
            <button key={item.name} type="button" aria-pressed={period === item} onClick={() => setPeriod(item)} className="min-h-9 rounded-full border border-white/20 px-2.5 py-1.5 text-xs font-bold text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7] aria-pressed:bg-[#d6f5a7] aria-pressed:text-[#102f29] sm:px-3.5">{item.name}</button>
          ))}
        </div>
        <p role="status" className="text-xs font-semibold text-[#c7e0d0]">
          {valid ? "Sample period · " + displayDate(start) + (start === end ? "" : " – " + displayDate(end)) : "Choose valid dates within the sample period."}
        </p>
      </div>
      {custom && (
        <div className="mt-3 grid gap-2 rounded-xl border border-white/15 bg-white/5 p-2.5 sm:grid-cols-2">
          <label className="min-w-0 text-xs font-bold text-[#d6e7dd]">From
            <input type="date" min={FIRST_SAMPLE_DATE} max={LAST_SAMPLE_DATE} value={customStart} onChange={(event) => setCustomStart(event.currentTarget.value)} className="mt-1 block min-h-10 w-full min-w-0 rounded-lg bg-white px-2 text-sm text-[#142c23]" />
          </label>
          <label className="min-w-0 text-xs font-bold text-[#d6e7dd]">To
            <input type="date" min={FIRST_SAMPLE_DATE} max={LAST_SAMPLE_DATE} value={customEnd} onChange={(event) => setCustomEnd(event.currentTarget.value)} className="mt-1 block min-h-10 w-full min-w-0 rounded-lg bg-white px-2 text-sm text-[#142c23]" />
          </label>
        </div>
      )}
      <motion.div key={start + ":" + end} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }}>
        <div className="mt-3 grid min-w-0 grid-cols-2 gap-2.5 lg:grid-cols-4">
          {kpis.map(({ title, value, detail, icon }, index) => (
            <article key={title} className={"min-w-0 rounded-xl border p-2.5 sm:p-3.5 " + (index === 3 ? "border-[#cfeb9c] bg-[#e8f7ce]" : "border-[#e0ede0] bg-white")}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold leading-tight text-[#254437] sm:text-xs"><Image src={icon} alt="" width={18} height={18} className="shrink-0" />{title}</div>
              <p className="mt-2 break-words text-[clamp(1rem,3.4vw,1.8rem)] font-bold leading-none tracking-tight text-[#132f23] tabular-nums">{valid ? value : "—"}</p>
              <p className="mt-1.5 text-[10px] leading-snug text-[#496657] sm:text-xs">{valid ? detail : "Select a date range"}</p>
            </article>
          ))}
        </div>
        <div className="mt-3 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <DailySales dates={dates} rows={rows} />
          <section aria-labelledby="sales-payment-title" className="min-w-0 rounded-2xl border border-[#dce8dc] bg-white p-3.5 text-[#142c23] sm:p-4">
            <h3 id="sales-payment-title" className="text-sm font-bold">Payments and cost adjustments</h3>
            <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[#e3ede4]" aria-hidden>
              <span className="bg-[#0d7758] motion-safe:transition-[width]" style={{ width: (totals.orders ? totals.cod / totals.orders * 100 : 0) + "%" }} />
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div><dt className="text-[#496657]">COD orders</dt><dd className="font-bold tabular-nums">{valid ? totals.cod : "—"}</dd></div>
              <div><dt className="text-[#496657]">Prepaid orders</dt><dd className="font-bold tabular-nums">{valid ? totals.orders - totals.cod : "—"}</dd></div>
              <div><dt className="text-[#496657]">RTO costs included</dt><dd className="font-bold tabular-nums">{valid ? inr.format(totals.rto) : "—"}</dd></div>
              <div><dt className="text-[#496657]">Broadcast costs</dt><dd className="font-bold tabular-nums">{valid ? inr.format(totals.broadcast) : "—"}</dd></div>
            </dl>
          </section>
        </div>
        <section aria-labelledby="sku-leaderboard-title" className="mt-3 min-w-0 rounded-2xl border border-[#dce8dc] bg-white p-3.5 text-[#142c23] sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="sku-leaderboard-title" className="text-sm font-bold sm:text-base">SKU margin leaderboard</h3>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#496657]">
                Sort by<select className="min-h-9 rounded-lg border border-[#dce8dc] bg-white px-2 text-xs font-bold text-[#254437]" value={sort} onChange={(event) => setSort(event.currentTarget.value as Sort)}>
                  <option value="revenue">Revenue</option><option value="orders">Units</option><option value="margin">Net margin</option>
                </select>
              </label>
              <button type="button" onClick={exportSample} disabled={!valid} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#dce8dc] bg-[#f4f8f3] px-2.5 text-xs font-bold text-[#08745a] hover:bg-[#e6f2df] disabled:opacity-40"><Download aria-hidden size={14} /> Sample CSV</button>
            </div>
          </div>
          <table className="mt-2.5 w-full table-fixed border-collapse text-left text-[11px] sm:text-xs">
            <thead className="text-[#496657]">
              <tr className="border-b border-[#dce8dc]"><th scope="col" className="w-[34%] py-2 pr-1">Product</th><th scope="col" className="w-[13%] py-2 text-right">Units</th><th scope="col" className="w-[28%] py-2 text-right">Revenue</th><th scope="col" className="w-[25%] py-2 text-right">Net margin</th></tr>
            </thead>
            <tbody>
              {skuRows.map((sku) => (
                <tr key={sku.id} className="border-b border-[#eef3ed] last:border-0">
                  <th scope="row" className="py-2.5 pr-1 font-bold leading-snug">{sku.name}</th>
                  <td className="py-2.5 text-right tabular-nums">{valid ? sku.orders : "—"}</td>
                  <td className="py-2.5 text-right font-semibold tabular-nums">{valid ? inr.format(sku.revenue) : "—"}</td>
                  <td className={"py-2.5 text-right font-bold tabular-nums " + (sku.margin < 0.2 ? "text-[#8c581b]" : "text-[#08745a]")}>{valid && sku.orders ? percent.format(sku.margin) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="sales-by-channel-title" className="mt-3">
          <h3 id="sales-by-channel-title" className="mb-2 px-1 text-sm font-bold">Channel performance</h3>
          <div className="grid min-w-0 grid-cols-2 gap-2 lg:grid-cols-4">
            {channels.map(({ id, name, icon, revenue, profit, adSpend }) => (
              <article key={id} className="min-w-0 rounded-xl border border-white/12 bg-[#1b4236] p-2.5 sm:p-3">
                <h4 className="flex items-center gap-1.5 text-[11px] font-bold leading-tight sm:text-xs"><Image src={icon} alt="" width={17} height={17} className="shrink-0 rounded-sm bg-white p-0.5" />{name}</h4>
                <p className="mt-2 text-sm font-bold text-[#d6f5a7]">{valid ? inr.format(profit) : "—"} <span className="text-[10px] font-semibold">profit</span></p>
                <p className="text-[10px] leading-snug text-[#c5dfd0]">{valid ? inr.format(revenue) + " sales" + (adSpend ? " · " + (revenue / adSpend).toFixed(1) + "× sample ROAS" : "") : "Select a date range"}</p>
              </article>
            ))}
          </div>
        </section>
      </motion.div>
      <details className="mt-3 rounded-xl border border-white/12 bg-white/5">
        <summary className="cursor-pointer px-3 py-2 text-xs font-bold text-[#d6f5a7]">How the sample calculates net profit</summary>
        <p className="px-3 pb-3 text-xs leading-relaxed text-[#c5dfd0]">Gross revenue minus SKU costs, packaging, shipping, recorded return-to-origin (RTO) costs, ad spend, and broadcast costs. This view excludes taxes and operating overhead.</p>
      </details>
    </section>
  );
}


function SalesHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-emerald-950/10 pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_60%_23%,#d6edda,transparent_66%),linear-gradient(180deg,#f8fbf4,transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_at_54%_34%,black,transparent_70%)]" />
      <div className={CONTAINER}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#496657]">
          <Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden size={12} />
          <Link href="/#tools" className="hover:underline">Platform</Link><ChevronRight aria-hidden size={12} />
          <span aria-current="page">Sales &amp; Profit Tracker</span>
        </nav>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="mx-auto my-8 max-w-5xl text-center sm:my-10">
          <p className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-[#d0e4d4] bg-white/85 px-3 py-1.5 text-xs font-bold text-[#075940]">
            <Image src="/icons/sales-tracker.svg" alt="" width={19} height={19} /> Sales &amp; Profit Tracker
          </p>
          <h1 className="text-balance text-[clamp(2rem,6.2vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.058em] text-[#142c23]">
            Track sales and SKU margins. <em className="font-serif font-normal text-[#08745a]">See what you keep.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[67ch] text-[15px] leading-relaxed text-[#365447] sm:text-lg">
            Bring storefront, WhatsApp, and Instagram orders together. Compare revenue with product costs, shipping, returns, and campaign spend for each sales channel.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-[359px]:grid">
            <a href={SALES_TOOLS.analytics} className={PRIMARY}>Explore Analytics <ExternalLink aria-hidden size={15} /></a>
            <a href="#pnl-demo" className={SECONDARY}>Try the P&amp;L demo <ArrowDown aria-hidden size={16} /></a>
          </div>
          <p className="mt-3 text-xs font-semibold text-[#496657]">Tracker preview · SKU-level costs · COD and RTO visibility · Planned 15-minute refresh</p>
        </motion.div>
        <ProfitDashboard />
      </div>
    </section>
  );
}

function ProfitCapabilities() {
  return (
    <section aria-labelledby="sales-capabilities-title" className="py-14 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <h2 id="sales-capabilities-title" className={TITLE}>See what changes your margins.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#496657]">Review sales and the costs behind them, from a single SKU to an entire campaign.</p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SALES_CAPABILITIES.map(({ title, icon, detail }, index) => (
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

const DATA_FLOW = [
  { title: "Collect order activity", tool: "Order Management", href: SALES_TOOLS.orders, icon: "/icons/shop-library.svg", detail: "Bring together connected storefront and messaging orders. Completed, pending, cancelled, and returned statuses stay visible for review." },
  { title: "Map costs to each SKU", tool: "Product Catalogs", href: SALES_TOOLS.catalogs, icon: "/icons/product-library.svg", detail: "Connect order items to their unit costs, packaging, and shipping. Fold recorded RTO charges into the order-cost view." },
  { title: "Refresh reporting", tool: "Analytics", href: SALES_TOOLS.analytics, icon: "/icons/analytics-reports.svg", detail: "The planned tracker refreshes recognised sales, orders, AOV, and payment mix on a 15-minute cadence when enabled." },
  { title: "Connect campaign results", tool: "CTWA Ads", href: SALES_TOOLS.ctwa, icon: "/icons/advertiser-tracker.svg", detail: "Match eligible tracked orders to CTWA, Instagram, organic storefront, or broadcasts. Compare attributed revenue, ad spend, and estimated profit by channel." },
];

function ProfitDataFlow() {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const step = DATA_FLOW[active];
  return (
    <section aria-labelledby="sales-flow-title" className="pb-14 sm:pb-20">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#102f29] p-5 text-white sm:p-9 lg:p-11">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#27614b,transparent_65%)]" />
          <h2 id="sales-flow-title" className={TITLE}>From order to profit, step by step.</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#c5dfd0] sm:text-base">See how order status, SKU costs, and attribution work together.</p>
          <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <ol className="space-y-1.5">
              {DATA_FLOW.map(({ title }, index) => (
                <li key={title}><button type="button" onClick={() => setActive(index)} aria-pressed={index === active}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left text-xs font-semibold text-emerald-50 transition-colors hover:bg-white/10 aria-pressed:border-[#d6f5a7]/60 aria-pressed:bg-[#d6f5a7]/14 sm:text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/12 text-[11px] font-bold text-[#d6f5a7]">{index + 1}</span>
                  <span className="flex-1">{title}</span><ChevronRight aria-hidden size={15} className="shrink-0 text-[#d6f5a7]" />
                </button></li>
              ))}
            </ol>
            <div aria-live="polite" className="min-w-0 rounded-2xl border border-white/15 bg-[#1b4236] p-4 sm:p-6">
              <motion.div key={step.title} initial={reduceMotion ? false : { opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}>
                <span className="grid size-11 place-items-center rounded-xl bg-white"><Image src={step.icon} alt="" width={27} height={27} /></span>
                <h3 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#d6e7dd]">{step.detail}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <a href={step.href} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[#d6f5a7] hover:underline">{step.tool} <ExternalLink aria-hidden size={13} /></a>
                  {active === 2 && <a href={SALES_TOOLS.leads} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[#d6f5a7] hover:underline">Lead Dashboard <ExternalLink aria-hidden size={13} /></a>}
                  {active === 3 && <a href={SALES_TOOLS.shortLinks} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[#d6f5a7] hover:underline">Short Links <ExternalLink aria-hidden size={13} /></a>}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProfitComparison() {
  const example = summarizeSales(SAMPLE_SALES);
  return (
    <section aria-labelledby="sales-comparison-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-12 sm:py-16">
      <div className={CONTAINER}>
        <h2 id="sales-comparison-title" className={TITLE}>A {inr.format(example.revenue)} sales month, broken down.</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <article className="rounded-2xl border border-[#e0e8df] bg-white p-4 sm:p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold"><Image src="/icons/portfolio.svg" alt="" width={24} height={24} /> Revenue report</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#365447]">Gross sales show how much customers bought. Use separate order, cost, and campaign records to see how much it cost to make those sales.</p>
          </article>
          <article className="rounded-2xl border border-[#b7d5bf] bg-[#e7f3e5] p-4 sm:p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold"><Image src="/icons/sales-tracker.svg" alt="" width={24} height={24} /> CODIIC profit view</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#365447]">Subtract {inr.format(example.orderCosts)} in order costs and {inr.format(example.marketing)} in marketing costs. That leaves {inr.format(example.profit)} after the tracked costs, a {percent.format(example.margin)} margin.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function ProfitSetup() {
  return (
    <section aria-labelledby="sales-setup-title" className="py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12"}>
        <Reveal>
          <h2 id="sales-setup-title" className={TITLE}>Prepare your workspace in three steps.</h2>
          <p className="mt-3 max-w-md leading-relaxed text-[#496657]">Start with the dashboard tools that hold your products, orders, and reports.</p>
        </Reveal>
        <ol className="space-y-2.5">
          {SALES_SETUP.map(({ title, module, href, detail }, index) => (
            <li key={title}>
              <details open={index === 0} className="group rounded-2xl border border-[#dce8dc] bg-white open:border-[#aacbb5]">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 sm:p-4 [&::-webkit-details-marker]:hidden">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e6f2df] text-xs font-bold text-[#08745a]">{index + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{title}</span><span className="text-xs text-[#496657]">{module}</span></span>
                  <ChevronDown aria-hidden size={17} className="shrink-0 text-[#08745a] motion-safe:transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t border-[#e5eee3] px-4 py-3">
                  <p className="text-sm leading-relaxed text-[#496657]">{detail}</p>
                  <a className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 text-xs font-bold text-[#08745a] hover:underline" href={href}>Open {module} <ExternalLink aria-hidden size={13} /></a>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ProfitFaq() {
  return (
    <section aria-labelledby="sales-faq-title" className="border-y border-emerald-950/10 bg-[#f3f8f0]/80 py-14 sm:py-20">
      <div className={CONTAINER + " grid gap-6 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:gap-12"}>
        <h2 id="sales-faq-title" className={TITLE}>Common questions.</h2>
        <div className="space-y-2.5">
          {SALES_FAQ.map(([question, answer]) => (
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

export function SalesTrackerSections() {
  return (
    <>
      <SalesHero />
      <ProfitCapabilities />
      <ProfitDataFlow />
      <ProfitComparison />
      <ProfitSetup />
      <ProfitFaq />
      <section aria-labelledby="sales-access-title" className="bg-[#e6f2df] py-10 sm:py-14">
        <div className={CONTAINER + " flex flex-wrap items-center justify-between gap-5"}>
          <div>
            <h2 id="sales-access-title" className={TITLE}>Explore your commerce reports.</h2>
            <p className="mt-2 max-w-xl text-[#496657]">The standalone tracker is in preview. Open CODIIC Analytics or Transactions to see reporting available in your workspace.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className={PRIMARY} href={SALES_TOOLS.analytics}>Open Analytics <ArrowRight aria-hidden size={16} /></a>
            <a className={SECONDARY} href={SALES_TOOLS.transactions}>Open Transactions <ExternalLink aria-hidden size={14} /></a>
          </div>
        </div>
      </section>
    </>
  );
}
