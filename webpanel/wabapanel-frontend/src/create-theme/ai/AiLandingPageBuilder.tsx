'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ArrowUpIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CloudIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  DocumentIcon,
  EyeIcon,
  PencilSquareIcon,
  PlusIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
  Squares2X2Icon,
  Square2StackIcon,
  EllipsisHorizontalIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useStore } from '../../contexts/store.context';
import { useStoreCustomThemes } from '../../contexts/store-custom-themes.context';
import { AiThemeWizard } from './AiThemeWizard';
import { aiThemeGenerate, aiThemeRefine } from './ai-theme-builder.client';
import { formApi, appointmentApi, informaticThemesApi, informaticThemeConfigApi } from '@/lib/api';
import { informaticPackToBlueprint, htmlToBlueprint, jsonToBlueprint } from './ai-theme-import';
import { storePageApi, type StorePageItem } from '@/lib/store-page';
import type {
  AiThemeBlueprint,
  AiThemeBlueprintPage,
  AiThemeBlueprintSection,
  AiThemeGenInputs,
} from './ai-theme-builder.types';

const GREEN = '#00896F';

/** Font choices for the element toolbar — Google Fonts loaded once into the editor head. */
const AI_FONT_OPTIONS: { label: string; stack: string }[] = [
  { label: 'Inter', stack: "'Inter', system-ui, sans-serif" },
  { label: 'Instrument Sans', stack: "'Instrument Sans', system-ui, sans-serif" },
  { label: 'Outfit', stack: "'Outfit', system-ui, sans-serif" },
  { label: 'Poppins', stack: "'Poppins', system-ui, sans-serif" },
  { label: 'Montserrat', stack: "'Montserrat', system-ui, sans-serif" },
  { label: 'DM Sans', stack: "'DM Sans', system-ui, sans-serif" },
  { label: 'Work Sans', stack: "'Work Sans', system-ui, sans-serif" },
  { label: 'Manrope', stack: "'Manrope', system-ui, sans-serif" },
  { label: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { label: 'Nunito', stack: "'Nunito', system-ui, sans-serif" },
  { label: 'Open Sans', stack: "'Open Sans', system-ui, sans-serif" },
  { label: 'Lato', stack: "'Lato', system-ui, sans-serif" },
  { label: 'Raleway', stack: "'Raleway', system-ui, sans-serif" },
  { label: 'Rubik', stack: "'Rubik', system-ui, sans-serif" },
  { label: 'Quicksand', stack: "'Quicksand', system-ui, sans-serif" },
  { label: 'Space Grotesk', stack: "'Space Grotesk', system-ui, sans-serif" },
  { label: 'Sora', stack: "'Sora', system-ui, sans-serif" },
  { label: 'Archivo', stack: "'Archivo', system-ui, sans-serif" },
  { label: 'Playfair Display', stack: "'Playfair Display', Georgia, serif" },
  { label: 'Fraunces', stack: "'Fraunces', Georgia, serif" },
  { label: 'Merriweather', stack: "'Merriweather', Georgia, serif" },
  { label: 'Lora', stack: "'Lora', Georgia, serif" },
  { label: 'Cormorant Garamond', stack: "'Cormorant Garamond', Georgia, serif" },
  { label: 'Libre Baskerville', stack: "'Libre Baskerville', Georgia, serif" },
  { label: 'DM Serif Display', stack: "'DM Serif Display', Georgia, serif" },
  { label: 'Georgia', stack: "Georgia, 'Times New Roman', serif" },
  { label: 'Bebas Neue', stack: "'Bebas Neue', 'Arial Narrow', sans-serif" },
  { label: 'Oswald', stack: "'Oswald', 'Arial Narrow', sans-serif" },
  { label: 'Dancing Script', stack: "'Dancing Script', cursive" },
  { label: 'Space Mono', stack: "'Space Mono', 'Courier New', monospace" },
  { label: 'JetBrains Mono', stack: "'JetBrains Mono', 'Courier New', monospace" },
  { label: 'Arial', stack: 'Arial, Helvetica, sans-serif' },
];
const AI_GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?' +
  AI_FONT_OPTIONS.map((o) => {
    const fam = /'([^']+)'/.exec(o.stack)?.[1] || o.stack.split(',')[0].trim();
    return `family=${encodeURIComponent(fam).replace(/%20/g, '+')}:wght@400;500;600;700;800`;
  }).join('&') +
  '&display=swap';

/* ------------------------------------------------------------------ */
/* Section labels + add-section defaults                               */
/* ------------------------------------------------------------------ */

const SECTION_LABELS: Record<string, string> = {
  'announcement-bar': 'Announcement bar',
  hero: 'Hero',
  'hero-bottom-aligned': 'Hero',
  'hero-marquee': 'Hero marquee',
  'image-with-text': 'Image with text',
  'text-with-image': 'Image with text',
  multicolumn: 'Multicolumn',
  'icons-with-text': 'Icons with text',
  'slideshow-inset': 'Slideshow',
  'slideshow-full-frame': 'Slideshow',
  'layered-slideshow': 'Slideshow',
  'pull-quote': 'Quote',
  testimonial: 'Testimonial',
  faq: 'FAQ',
  'email-signup': 'Email signup',
  newsletter: 'Email signup',
  'contact-form': 'Contact form',
  'lead-gen-form': 'Lead gen form',
  'rich-text': 'Rich text',
  'whatsapp-button': 'WhatsApp button',
  'featured-collection-grid': 'Collection grid',
  'featured-collection-carousel': 'Collection carousel',
  'featured-product': 'Featured product',
};

const sectionLabel = (s: AiThemeBlueprintSection) =>
  s.label || SECTION_LABELS[s.id] || s.id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** When the user picked a Lead Gen Form in the wizard, swap the first form-like
    AI section for a bound lead-gen-form section — or append one if none exists. */
const applyLeadFormChoice = (
  blueprint: AiThemeBlueprint,
  leadForm?: AiThemeGenInputs['leadForm']
): AiThemeBlueprint => {
  if (!leadForm?.id) return blueprint;
  const bp = JSON.parse(JSON.stringify(blueprint)) as AiThemeBlueprint;
  const settings = {
    heading: leadForm.name,
    form_id: leadForm.id,
    form_name: leadForm.name,
    form_fields: (leadForm.fields || []).map((f) => f.label).filter(Boolean).join('|'),
  };
  const sec: AiThemeBlueprintSection = { id: 'lead-gen-form', label: leadForm.name, settings };
  const idx = bp.sections.findIndex(
    (s) => s.id !== 'lead-gen-form' && /contact|form|newsletter|signup/i.test(s.id)
  );
  if (idx >= 0) bp.sections.splice(idx, 1, sec);
  else bp.sections.push(sec);
  return bp;
};

const slugHandle = (name: string) =>
  name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page';

/** Multi-page normalize: wrap legacy single-page blueprints into pages[] and
    pin `sections` to the active page (the edit buffer all mutations target). */
const normalizeBlueprint = (bp: AiThemeBlueprint, active = 0): AiThemeBlueprint => {
  const next = JSON.parse(JSON.stringify(bp)) as AiThemeBlueprint;
  const homeSections = Array.isArray(next.sections) ? next.sections : [];
  const extras = (Array.isArray(next.pages) ? next.pages : []).filter(
    (p) => p && Array.isArray(p.sections)
  );
  // Backend emits pages = extra pages only; editor-created bps carry Home first.
  next.pages = extras.length && extras[0].handle === 'home'
    ? extras
    : [{ name: 'Home', handle: 'home', sections: homeSections }, ...extras.filter((p) => slugHandle(p.handle || p.name || '') !== 'home')];
  next.pages[0].handle = 'home';
  next.pages[0].name = next.pages[0].name || 'Home';
  const idx = Math.min(Math.max(active, 0), next.pages.length - 1);
  next.sections = next.pages[idx].sections || [];
  return next;
};

/** Starter section for auto-created app pages (Shop, Book Now). */
const ctaPageSection = (
  heading: string, sub: string, ctaLabel: string, ctaHref: string, palette: string[]
): AiThemeBlueprintSection => {
  const bg = palette[0] || '#ffffff';
  const text = palette[1] || '#111827';
  const accent = palette[2] || '#00896F';
  const html =
    `<section style="padding:120px 24px;text-align:center;background:${bg};color:${text}">` +
    `<h1 style="font-size:44px;margin:0 0 14px">${heading}</h1>` +
    `<p style="font-size:17px;opacity:.72;max-width:560px;margin:0 auto 28px">${sub}</p>` +
    `<a href="${ctaHref}" style="display:inline-block;background:${accent};color:#fff;padding:14px 34px;border-radius:999px;font-weight:600;font-size:16px;text-decoration:none">${ctaLabel}</a>` +
    `</section>`;
  return { id: 'cta-hero', label: heading, settings: { heading, subheading: sub, button_label: ctaLabel, button_url: ctaHref }, html };
};

/** Point hash-anchor CTAs ("Book Now", "Shop"…) at the real site routes based
    on the wizard's app picks — a booking slug is resolved asynchronously after
    generation, so this is called again once it is known. */
const linkAppCtas = (
  blueprint: AiThemeBlueprint,
  apps: string[],
  bookingSlug?: string
): AiThemeBlueprint => {
  const rules: { match: string; url: string }[] = [];
  if (bookingSlug) rules.push({ match: 'book|appoint|schedul|reserv', url: `/book/${bookingSlug}` });
  if ((apps || []).includes('online-store')) rules.push({ match: 'shop|buy\\b|products|store|cart', url: '/collections/all' });
  if (!rules.length) return blueprint;
  const bp = JSON.parse(JSON.stringify(blueprint)) as AiThemeBlueprint;
  // Rewrite anchors on EVERY page, not just the active buffer.
  const allSections = [
    ...(bp.sections || []),
    ...(bp.pages || []).flatMap((p) => p.sections || []),
  ];
  for (const sec of allSections) {
    if (!sec.html) continue;
    for (const rule of rules) {
      const re = new RegExp(
        `(<a\\b[^>]*?href=")#[^"]*("[^>]*>[\\s\\S]{0,160}?${rule.match}[\\s\\S]{0,80}?</a>)`,
        'gi'
      );
      sec.html = sec.html.replace(re, `$1${rule.url}$2`);
    }
  }
  return bp;
};

/** Client-side mirror of the backend sanitizer — defense in depth for injected markup. */
const sanitizeHtml = (html: string) =>
  html
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');

/**
 * Responsive safety net appended at render-time ONLY (never persisted into
 * section.html — element edits stay clean). Catches generated markup missing
 * breakpoints: inline-style grids collapse to fluid/1-col, row flexes wrap or
 * stack, pixel widths cap at 100%, oversized display type clamps on phones.
 */
const responsivePatchHtml = (html: string): string => {
  const cls = /class="(ai-[\w-]+)"/.exec(html)?.[1] || 'ai-section';
  const p = `.${cls}`;
  return (
    html +
    `<style>@container (max-width:1024px){${p} [style*="display:grid"],${p} [style*="display: grid"]{grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))!important}}` +
    `@container (max-width:820px){${p} [style*="display:grid"],${p} [style*="display: grid"]{grid-template-columns:1fr!important}${p} [style*="flex-direction:row"],${p} [style*="flex-direction: row"]{flex-direction:column!important}${p} [style*="display:flex"],${p} [style*="display: flex"]{flex-wrap:wrap!important}${p} [style*="min-width"]{min-width:0!important}${p} [style*="width:"]{max-width:100%!important}}` +
    `@container (max-width:560px){${p} [style*="font-size:3"],${p} [style*="font-size: 3"],${p} [style*="font-size:4"],${p} [style*="font-size: 4"],${p} [style*="font-size:5"],${p} [style*="font-size: 5"],${p} [style*="font-size:6"],${p} [style*="font-size: 6"],${p} [style*="font-size:7"],${p} [style*="font-size: 7"],${p} [style*="font-size:8"],${p} [style*="font-size: 8"]{font-size:clamp(24px,7cqw,38px)!important}}</style>`
  );
};

/**
 * Blueprint previews render section markup in-DOM — never inside a viewport-
 * sized iframe — so the AI's embedded `<style>` @media breakpoints respond to
 * the browser window, not the preview column (a 390px preview inside a wide
 * modal would still lay out as desktop). Rewriting size-based @media queries
 * as @container queries makes them track the real rendered width: the host
 * `.ai-section-html` div is container-type:inline-size. Non-size queries
 * (prefers-reduced-motion, print, hover…) stay @media untouched.
 */
const containerizeMediaQueries = (html: string): string =>
  html.replace(/@media\b([^{}]*)\{/g, (m, cond) => {
    if (!/(min|max)-(width|height)|orientation|aspect-ratio/.test(cond)) return m;
    const c = cond
      .replace(/\b(only|screen|print|speech|tv|all)\b/g, '')
      .trim()
      .replace(/^and\s+/, '');
    return `@container ${c || 'all'}{`;
  });

/** Elements inside a section's html that can be clicked + edited individually. */
const AI_EL_SELECTOR =
  'h1,h2,h3,h4,h5,h6,p,li,a,button,span,strong,em,b,i,u,label,blockquote,dt,dd,figcaption,small,img,div,section,article,ul,ol,figure,header,footer,nav,aside,main';

/** Box-like elements — resized via width/height, styled via background (not font-size). */
const CONTAINER_TAGS = new Set([
  'div', 'section', 'article', 'ul', 'ol', 'figure', 'header', 'footer', 'nav', 'aside', 'main',
]);
const isContainerTag = (tag: string) => CONTAINER_TAGS.has(tag);

const AI_EL_LABELS: Record<string, string> = {
  h1: 'Heading', h2: 'Heading', h3: 'Heading', h4: 'Heading', h5: 'Heading', h6: 'Heading',
  a: 'Link', img: 'Image', button: 'Button', li: 'List item', blockquote: 'Quote',
  div: 'Container', section: 'Container', article: 'Card', ul: 'List', ol: 'List',
  figure: 'Figure', header: 'Header', footer: 'Footer', nav: 'Nav', aside: 'Aside', main: 'Main',
};

const aiElLabel = (tag: string) => AI_EL_LABELS[tag] || 'Text';

type AiElSelection = { sec: number; tag: string; ord: number };

/** Parse a section's sanitized html and return the element at {tag, ord} + its document root. */
function findAiEl(
  sec: AiThemeBlueprintSection | undefined,
  tag: string,
  ord: number
): { root: Element | null; el: Element | null } {
  if (!sec?.html || typeof DOMParser === 'undefined') return { root: null, el: null };
  const doc = new DOMParser().parseFromString(
    `<div>${sanitizeHtml(sec.html)}</div>`,
    'text/html'
  );
  const root = doc.body.firstElementChild;
  if (!root) return { root: null, el: null };
  return { root, el: root.querySelectorAll(tag)[ord] ?? null };
}

/** Default copy when the user adds a section manually. */
const SECTION_DEFAULTS: Record<string, Record<string, string>> = {
  'announcement-bar': { text: 'Something exciting is coming soon' },
  hero: { heading: 'A headline worth reading', subheading: 'Tell visitors what makes you different in one short line.', button_label: 'Get started' },
  'image-with-text': { heading: 'Tell your story', text: 'Share what makes your business special.', button_label: 'Learn more' },
  multicolumn: { heading: 'Why choose us' },
  'slideshow-inset': { heading: 'Gallery' },
  'pull-quote': { quote: 'A short, powerful customer quote goes here.', author: 'Happy customer' },
  faq: { heading: 'Frequently asked questions' },
  'email-signup': { heading: 'Stay in the loop', text: 'Get updates and offers in your inbox.' },
  'contact-form': { heading: 'Contact us', button_label: 'Send' },
  'lead-gen-form': { heading: 'Get in touch', form_id: '', form_name: '', form_fields: '' },
  'rich-text': { heading: 'About us', text: 'Write a few lines about your business.' },
  pricing: { heading: 'Pricing', text: 'Simple, transparent plans for every need.' },
  services: { heading: 'Our services', text: 'What we do best.' },
  'whatsapp-button': { phone: '', message: 'Hi! I would like to know more about your services' },
};

/** Floating WhatsApp chat bubble — self-contained fixed-position markup. */
const WA_SVG =
  '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
  '<path d="M16 3C9.4 3 4 8.4 4 15c0 2.3.7 4.5 1.9 6.4L4 29l7.8-1.8c1.1.4 2.3.6 3.5.6h.1c6.6 0 12-5.4 12-12S22.6 3 16 3zm5.9 16.9c-.3.8-1.5 1.5-2.3 1.6-.6.1-1.4.2-4.1-.9-3.5-1.4-5.7-4.9-5.9-5.2-.2-.2-1.4-1.9-1.4-3.6s.9-2.5 1.2-2.9c.3-.3.7-.4.9-.4h.7c.2 0 .5-.1.8.6.3.8 1 2.5 1.1 2.7.1.2.2.4 0 .7-.1.3-.2.4-.4.7l-.6.7c-.2.2-.4.4-.2.8.2.4 1 1.7 2.2 2.7 1.5 1.4 2.8 1.8 3.2 2 .4.2.6.2.8-.1s.9-1 1.1-1.4c.2-.4.5-.3.8-.2s2.1 1 2.4 1.2c.4.2.6.3.7.4.1.2.1.7-.2 1.4z"/></svg>';

function buildWhatsAppHref(phoneRaw: string, messageRaw?: string): string {
  const phone = String(phoneRaw || '').replace(/\D/g, '');
  const msg = String(messageRaw || '').trim() || 'Hi! I would like to know more about your services';
  return (
    `https://api.whatsapp.com/send/?phone=${phone}&text=${encodeURIComponent(msg)}` +
    '&type=phone_number&app_absent=0'
  );
}

/** True when a link points at WhatsApp (AI-generated or ours). */
function isWhatsAppHref(href?: string | null): boolean {
  return /wa\.me\/|api\.whatsapp\.com|whatsapp\.com\/send/i.test(String(href || ''));
}

/** Pull phone + prefilled message back out of a WhatsApp link. */
function parseWhatsAppHref(href?: string | null): { phone: string; message: string } {
  const h = String(href || '');
  const phone =
    /[?&]phone=(\d+)/.exec(h)?.[1] || /wa\.me\/(\d+)/.exec(h)?.[1] || '';
  const message = decodeURIComponent(/[?&]text=([^&]*)/.exec(h)?.[1] || '');
  return { phone, message };
}

function buildWhatsAppHtml(phoneRaw: string, messageRaw?: string): string {
  const href = buildWhatsAppHref(phoneRaw, messageRaw);
  return (
    `<a class="ai-wa-fab" href="${href}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${WA_SVG}</a>` +
    '<style>.ai-wa-fab{position:fixed;right:22px;bottom:22px;z-index:9990;width:56px;height:56px;' +
    'border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;' +
    'box-shadow:0 8px 24px rgba(0,0,0,.28);transition:transform .2s ease,box-shadow .2s ease}' +
    '.ai-wa-fab:hover{transform:scale(1.07);box-shadow:0 12px 30px rgba(0,0,0,.34)}' +
    '.ai-wa-fab svg{width:30px;height:30px;fill:#fff}</style>'
  );
}

/** AI-native section picker for "+ Add" — no legacy theme-editor elements. */
const AI_SECTION_TYPES: { id: string; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'image-with-text', label: 'Image with text' },
  { id: 'services', label: 'Services' },
  { id: 'multicolumn', label: 'Features' },
  { id: 'slideshow-inset', label: 'Gallery' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'pull-quote', label: 'Testimonial' },
  { id: 'faq', label: 'FAQ' },
  { id: 'email-signup', label: 'Email signup' },
  { id: 'contact-form', label: 'Contact form' },
  { id: 'lead-gen-form', label: 'Lead gen form' },
  { id: 'rich-text', label: 'Rich text' },
  { id: 'announcement-bar', label: 'Announcement bar' },
  { id: 'whatsapp-button', label: 'WhatsApp button' },
];

/* ------------------------------------------------------------------ */
/* Blueprint → standalone landing-page preview                         */
/* ------------------------------------------------------------------ */

const FONT_STACKS: Record<string, string> = {
  serif: 'Georgia, "Times New Roman", serif',
  inter: 'Inter, system-ui, -apple-system, sans-serif',
  poppins: 'Poppins, system-ui, sans-serif',
  montserrat: 'Montserrat, system-ui, sans-serif',
  roboto: 'Roboto, system-ui, sans-serif',
  'open sans': '"Open Sans", system-ui, sans-serif',
  lato: 'Lato, system-ui, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, monospace',
};

const fontStack = (key: string, fallback: string) =>
  FONT_STACKS[String(key || '').toLowerCase()] ?? fallback;

type Palette = {
  bg: string;
  text: string;
  accent: string;
  soft: string;
  deep: string;
};

function paletteOf(blueprint: AiThemeBlueprint): Palette {
  const p = blueprint.palette || [];
  return {
    bg: p[0] || '#ffffff',
    text: p[1] || '#111827',
    accent: p[2] || '#00896F',
    soft: p[3] || '#f3f4f6',
    deep: p[4] || p[1] || '#111827',
  };
}

const pick = (s: Record<string, string>, ...keys: string[]) => {
  for (const k of keys) {
    const v = s[k];
    if (typeof v === 'string' && v.trim()) return v;
  }
  return '';
};

const sectionImage = (s: Record<string, string>) =>
  pick(s, 'image_url', 'image', 'background_image_url', 'media_image_url');

function SectionBlock({
  section,
  palette,
  fonts,
  editor = false,
  mobile = false,
  onPickLeadForm,
}: {
  section: AiThemeBlueprintSection;
  palette: Palette;
  fonts: { heading: string; body: string };
  editor?: boolean;
  mobile?: boolean;
  onPickLeadForm?: () => void;
}) {
  const s = section.settings || {};
  const items = section.items || [];

  /* AI-designed markup — rendered verbatim (sanitized). The visual source of truth. */
  if (section.html) {
    if (editor && section.id === 'whatsapp-button') {
      /* editor-only in-flow marker; the hidden html host lets the fixed-element
         scanner discover the fab and portal a floating clone to document.body */
      return (
        <>
          <div className="flex items-center justify-center gap-2 border-y border-dashed border-[#25D366]/40 bg-[#25D366]/5 px-4 py-2.5 text-[12px] font-medium text-[#128C7E]">
            <ChatBubbleLeftRightIcon className="h-4 w-4" />
            WhatsApp chat button — floats bottom-right on the page
          </div>
          <div className="ai-section-html hidden" dangerouslySetInnerHTML={{ __html: sanitizeHtml(section.html) }} />
        </>
      );
    }
    return (
      <div
        className="ai-section-html"
        style={{ containerType: 'inline-size' }}
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(containerizeMediaQueries(responsivePatchHtml(section.html))),
        }}
      />
    );
  }

  const img = sectionImage(s);
  const heading = pick(s, 'heading', 'title');
  const subheading = pick(s, 'subheading', 'subtitle', 'tagline');
  const text = pick(s, 'text', 'description', 'content', 'body');
  const btn = pick(s, 'button_label', 'button_text', 'cta_label');

  const button = btn ? (
    <span
      className="mt-5 inline-block rounded-full px-6 py-2.5 text-[15px] font-semibold"
      style={{ backgroundColor: palette.accent, color: palette.bg }}
    >
      {btn}
    </span>
  ) : null;

  if (section.id === 'announcement-bar' || /announcement/.test(section.id)) {
    return (
      <div
        className="px-6 py-2.5 text-center text-[13px] font-medium"
        style={{ backgroundColor: palette.deep, color: palette.bg }}
      >
        {pick(s, 'text', 'announcement', 'heading') || heading}
      </div>
    );
  }

  if (/hero|banner/.test(section.id)) {
    return (
      <div
        className={`relative flex ${mobile ? 'min-h-[300px]' : 'min-h-[420px]'} items-center justify-center overflow-hidden px-6 ${mobile ? 'py-10' : 'py-16'} text-center`}
        style={
          img
            ? {
                backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${img})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#ffffff',
              }
            : { backgroundColor: palette.soft, color: palette.text }
        }
      >
        <div className="max-w-[720px]">
          <h1
            className={`${mobile ? 'text-[28px]' : 'text-[44px]'} font-bold leading-[1.08]`}
            style={{ fontFamily: fonts.heading }}
          >
            {heading}
          </h1>
          {subheading || text ? (
            <p className={`mx-auto mt-4 max-w-[560px] ${mobile ? 'text-[15px]' : 'text-[17px]'} leading-relaxed opacity-90`}>
              {subheading || text}
            </p>
          ) : null}
          {button}
        </div>
      </div>
    );
  }

  if (/image-with-text|editorial|text-with-image/.test(section.id)) {
    return (
      <div
        className={`grid gap-8 px-6 py-14 ${mobile ? 'grid-cols-1' : 'md:grid-cols-2 md:items-center'}`}
        style={{ backgroundColor: palette.bg, color: palette.text }}
      >
        <div className="overflow-hidden rounded-xl" style={{ backgroundColor: palette.soft }}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" className="h-full min-h-[280px] w-full object-cover" />
          ) : (
            <div className="flex h-[280px] items-center justify-center text-slate-300">
              <SparklesIcon className="h-10 w-10" />
            </div>
          )}
        </div>
        <div>
          <h2 className="text-[30px] font-semibold leading-tight" style={{ fontFamily: fonts.heading }}>
            {heading}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed opacity-80">{text}</p>
          {button}
        </div>
      </div>
    );
  }

  if (/multicolumn|icons-with-text|features/.test(section.id)) {
    return (
      <div className="px-6 py-14" style={{ backgroundColor: palette.soft, color: palette.text }}>
        {heading ? (
          <h2 className="text-center text-[28px] font-semibold" style={{ fontFamily: fonts.heading }}>
            {heading}
          </h2>
        ) : null}
        <div className={`mx-auto mt-8 grid max-w-[1000px] gap-5 ${mobile ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
          {(items.length ? items : [{}]).map((item, i) => (
            <div key={i} className="rounded-xl p-6" style={{ backgroundColor: palette.bg }}>
              <p className="text-[16px] font-semibold">{item.heading || item.title}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed opacity-75">
                {item.text || item.description || item.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (/slideshow|gallery|marquee/.test(section.id)) {
    const slideImgs = items.map((it) => sectionImage(it)).filter(Boolean);
    return (
      <div className="px-6 py-14" style={{ backgroundColor: palette.bg, color: palette.text }}>
        {heading ? (
          <h2 className="text-center text-[28px] font-semibold" style={{ fontFamily: fonts.heading }}>
            {heading}
          </h2>
        ) : null}
        <div className="mx-auto mt-8 flex max-w-[1000px] gap-4 overflow-x-auto">
          {(slideImgs.length ? slideImgs : img ? [img] : []).map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt=""
              className="h-[240px] w-[340px] shrink-0 rounded-xl object-cover"
            />
          ))}
        </div>
      </div>
    );
  }

  if (/pull-quote|testimonial|quote/.test(section.id)) {
    return (
      <div className="px-6 py-16 text-center" style={{ backgroundColor: palette.soft, color: palette.text }}>
        <blockquote
          className={`mx-auto max-w-[680px] ${mobile ? 'text-[19px]' : 'text-[24px]'} font-medium leading-snug`}
          style={{ fontFamily: fonts.heading }}
        >
          “{pick(s, 'quote', 'text') || text}”
        </blockquote>
        {pick(s, 'author', 'author_name') ? (
          <p className="mt-4 text-[14px] opacity-70">— {pick(s, 'author', 'author_name')}</p>
        ) : null}
      </div>
    );
  }

  if (/faq/.test(section.id)) {
    return (
      <div className="mx-auto max-w-[760px] px-6 py-14" style={{ backgroundColor: palette.bg, color: palette.text }}>
        <h2 className="text-center text-[28px] font-semibold" style={{ fontFamily: fonts.heading }}>
          {heading || 'Frequently asked questions'}
        </h2>
        <dl className="mt-8 space-y-5">
          {items.map((item, i) => (
            <div key={i} className="rounded-xl p-5" style={{ backgroundColor: palette.soft }}>
              <dt className="text-[15px] font-semibold">{item.question || item.heading}</dt>
              <dd className="mt-2 text-[14px] leading-relaxed opacity-75">
                {item.answer || item.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  if (/email-signup|newsletter/.test(section.id)) {
    return (
      <div className="px-6 py-14 text-center" style={{ backgroundColor: palette.deep, color: palette.bg }}>
        <h2 className="text-[26px] font-semibold" style={{ fontFamily: fonts.heading }}>
          {heading || 'Stay in the loop'}
        </h2>
        {text ? <p className="mx-auto mt-3 max-w-[480px] text-[14px] opacity-85">{text}</p> : null}
        <div className="mx-auto mt-6 flex max-w-[420px] items-center gap-2">
          <span className="flex-1 rounded-full bg-white/15 px-4 py-2.5 text-left text-[13px] opacity-70">
            Email address
          </span>
          <span className="rounded-full px-5 py-2.5 text-[14px] font-semibold" style={{ backgroundColor: palette.accent, color: palette.bg }}>
            {btn || 'Subscribe'}
          </span>
        </div>
      </div>
    );
  }

  if (section.id === 'lead-gen-form') {
    const formName = pick(s, 'form_name');
    const fieldLabels = pick(s, 'form_fields').split('|').map((x) => x.trim()).filter(Boolean);
    return (
      <div className="relative overflow-hidden px-6 py-16" style={{ backgroundColor: palette.bg, color: palette.text }}>
        {/* soft accent glow behind the card — matches AI section styling */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
          style={{ background: `radial-gradient(circle, ${palette.accent}55, transparent 70%)` }}
        />
        <div
          className="relative mx-auto max-w-[520px] rounded-3xl p-8 shadow-2xl"
          style={{
            backgroundColor: palette.soft,
            border: `1px solid ${palette.accent}3d`,
            boxShadow: `0 24px 60px -20px ${palette.accent}30, 0 2px 10px rgba(0,0,0,0.06)`,
          }}
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: palette.accent }} />
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
              Lead gen form
            </p>
          </div>
          <h2 className="mt-2.5 text-[26px] font-semibold leading-tight" style={{ fontFamily: fonts.heading }}>
            {heading || formName || 'Lead gen form'}
          </h2>
          {formName ? (
            <p className="mt-1.5 text-[12.5px] opacity-65">
              Submissions go to “{formName}” in Lead Gen Forms
            </p>
          ) : null}
          <div className="mt-6 space-y-4">
            {(fieldLabels.length ? fieldLabels : ['Name', 'Email', 'Message']).map((label) => (
              <div key={label}>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide opacity-60">{label}</p>
                <div
                  className="rounded-xl border bg-white px-4 py-3"
                  style={{ borderColor: `${palette.text}1f` }}
                />
              </div>
            ))}
            <div
              className="mt-2 rounded-full py-3.5 text-center text-[14px] font-bold tracking-wide shadow-lg"
              style={{ backgroundColor: palette.accent, color: palette.bg, boxShadow: `0 10px 24px -8px ${palette.accent}80` }}
            >
              {btn || 'Submit'}
            </div>
          </div>
          {editor && onPickLeadForm ? (
            <button
              type="button"
              onClick={onPickLeadForm}
              className="mt-5 w-full rounded-xl border border-dashed px-3 py-2 text-[12.5px] font-medium transition hover:opacity-80"
              style={{ borderColor: palette.accent, color: palette.accent }}
            >
              {formName ? 'Change form' : 'Choose a form'}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (/contact-form|form/.test(section.id)) {
    return (
      <div className="mx-auto max-w-[560px] px-6 py-14" style={{ backgroundColor: palette.bg, color: palette.text }}>
        <h2 className="text-center text-[28px] font-semibold" style={{ fontFamily: fonts.heading }}>
          {heading || 'Contact us'}
        </h2>
        <div className="mt-8 space-y-3">
          {['Name', 'Email', 'Message'].map((label) => (
            <div
              key={label}
              className="rounded-lg border px-4 py-3 text-[13px] opacity-70"
              style={{ borderColor: `${palette.text}33` }}
            >
              {label}
            </div>
          ))}
          <div
            className="rounded-full py-3 text-center text-[14px] font-semibold"
            style={{ backgroundColor: palette.accent, color: palette.bg }}
          >
            {btn || 'Send'}
          </div>
        </div>
      </div>
    );
  }

  if (/collection|product/.test(section.id)) {
    return (
      <div className="px-6 py-14" style={{ backgroundColor: palette.bg, color: palette.text }}>
        {heading ? (
          <h2 className="text-center text-[28px] font-semibold" style={{ fontFamily: fonts.heading }}>
            {heading}
          </h2>
        ) : null}
        <div className={`mx-auto mt-8 grid max-w-[1000px] grid-cols-2 gap-4 ${mobile ? '' : 'sm:grid-cols-4'}`}>
          {(items.length ? items : [{}, {}, {}, {}]).map((item, i) => (
            <div key={i} className="overflow-hidden rounded-xl" style={{ backgroundColor: palette.soft }}>
              {sectionImage(item) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sectionImage(item)} alt="" className="h-[160px] w-full object-cover" />
              ) : (
                <div className="h-[160px]" />
              )}
              <p className="px-3 py-2.5 text-[13px] font-medium">
                {item.heading || item.title || 'Product'}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* rich-text / default */
  return (
    <div className="mx-auto max-w-[680px] px-6 py-12" style={{ backgroundColor: palette.bg, color: palette.text }}>
      {heading ? (
        <h2 className="text-[26px] font-semibold" style={{ fontFamily: fonts.heading }}>
          {heading}
        </h2>
      ) : null}
      {text || subheading ? (
        <p className="mt-3 text-[15px] leading-relaxed opacity-80">{text || subheading}</p>
      ) : null}
      {button}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editable canvas — sections with selection + add-section dividers    */
/* ------------------------------------------------------------------ */

function GeneratedLandingPage({
  blueprint,
  selected,
  onSelect,
  onAddSectionAt,
  onSectionOp,
  onSectionResize,
  onElementSelect,
  onPickLeadForm,
  mobile = false,
}: {
  blueprint: AiThemeBlueprint;
  selected: number | null;
  onSelect: (i: number | null, ev?: React.MouseEvent) => void;
  onAddSectionAt: (i: number) => void;
  onSectionOp?: (i: number, op: 'up' | 'down' | 'dup' | 'del' | 'ai') => void;
  onSectionResize?: (i: number, minH: number) => void;
  onElementSelect?: (sec: number, tag: string, ord: number) => void;
  onPickLeadForm?: (secIdx: number) => void;
  mobile?: boolean;
}) {
  const palette = paletteOf(blueprint);
  const fonts = {
    heading: fontStack(blueprint.typography?.heading, 'Georgia, serif'),
    body: fontStack(blueprint.typography?.body, 'Inter, system-ui, sans-serif'),
  };

  /* AI-generated markup may contain position:fixed elements (floating chat CTAs,
     pinned navs). The canvas is CSS-transformed (zoom/fit), which traps fixed
     positioning inside it — so those elements render pinned to the BOTTOM of the
     whole page instead of floating. Find them and render viewport-fixed clones
     via portal; clicking a clone selects the real element for editing. */
  const [fixedEls, setFixedEls] = useState<{ sec: number; tag: string; ord: number; html: string; shiftRight: number }[]>([]);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const scan = () => {
      const found: { sec: number; tag: string; ord: number; html: string; shiftRight: number }[] = [];
      /* Right gutter = editor chrome (Codici AI panel etc.) eating viewport width —
         right-anchored floating elements must shift left by it or they hide behind. */
      const canvasHost = document.getElementById('ai-sec-0');
      const gap = canvasHost ? Math.max(0, window.innerWidth - canvasHost.getBoundingClientRect().right) : 0;
      blueprint.sections.forEach((_, i) => {
        const host = document
          .getElementById(`ai-sec-${i}`)
          ?.querySelector('.ai-section-html') as HTMLElement | null;
        if (!host) return;
        host.querySelectorAll('*').forEach((node) => {
          const el = node as HTMLElement;
          const cs = window.getComputedStyle(el);
          if (cs.position !== 'fixed') return;
          if (el.parentElement && el.parentElement !== host && window.getComputedStyle(el.parentElement).position === 'fixed') return;
          /* only widget-like fabs (right-anchored, narrow) — full-width navs/bars
             pinned to the canvas top already read correctly in the editor */
          const rightAnchored = cs.left === 'auto' && cs.right !== 'auto';
          const wide = el.getBoundingClientRect().width > window.innerWidth * 0.5;
          if (!rightAnchored || wide) return;
          const tag = el.tagName.toLowerCase();
          const ord = Array.from(host.querySelectorAll(tag)).indexOf(el);
          if (ord >= 0) found.push({ sec: i, tag, ord, html: el.outerHTML, shiftRight: (parseFloat(cs.right) || 0) + gap });
        });
      });
      setFixedEls(found);
    };
    const raf = requestAnimationFrame(scan);
    window.addEventListener('resize', scan);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', scan);
    };
  }, [blueprint]);

  return (
    <div
      className="mx-auto w-full overflow-hidden"
      style={{ fontFamily: fonts.body, backgroundColor: palette.bg }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelect(null);
      }}
    >
      {blueprint.sections.map((section, i) => (
        <React.Fragment key={`${section.id}-${i}`}>
          {/* Wix "+ Add Section" divider */}
          <div className="group relative z-20 flex h-0 items-center justify-center">
            <button
              type="button"
              onClick={() => onAddSectionAt(i)}
              className="absolute -translate-y-1/2 rounded-full bg-[#00896F] px-3.5 py-1.5 text-[12px] font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              style={{ top: '50%' }}
            >
              + Add Section
            </button>
          </div>
          <div
            id={`ai-sec-${i}`}
            onClick={(e) => {
              // Editing surface — links/buttons in the markup must not navigate.
              if ((e.target as HTMLElement).closest?.('a,button')) e.preventDefault();
              onSelect(i, e);
            }}
            className={`ai-el-hover-on relative cursor-pointer transition ${
              selected === i
                ? 'ring-2 ring-inset ring-[#00896F]'
                : 'hover:ring-1 hover:ring-inset hover:ring-[#00896F]/50'
            }`}
          >
            {selected === i ? (
              <>
                {/* Wix-style section tab on the left edge */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(null);
                  }}
                  className="absolute left-2 top-4 z-30 inline-flex items-center gap-1 rounded-md bg-[#00896F] px-2.5 py-1 text-[12px] font-semibold text-white shadow-md"
                >
                  <ChevronDownIcon className="h-3 w-3 rotate-90" />
                  {sectionLabel(section)}
                </button>
                {/* Wix-style floating quick-actions pill at the section's top edge */}
                {onSectionOp ? (
                  <div
                    className="absolute right-3 top-4 z-30 inline-flex items-center gap-0.5 rounded-lg bg-[#1e1e1e] p-1 shadow-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button type="button" title="Move up" onClick={() => onSectionOp(i, 'up')} className="rounded p-1.5 text-white/80 hover:bg-white/15">
                      <ArrowUpIcon className="h-4 w-4" />
                    </button>
                    <button type="button" title="Move down" onClick={() => onSectionOp(i, 'down')} className="rounded p-1.5 text-white/80 hover:bg-white/15">
                      <ArrowDownIcon className="h-4 w-4" />
                    </button>
                    <button type="button" title="Duplicate" onClick={() => onSectionOp(i, 'dup')} className="rounded p-1.5 text-white/80 hover:bg-white/15">
                      <Square2StackIcon className="h-4 w-4" />
                    </button>
                    <button type="button" title="Delete" onClick={() => onSectionOp(i, 'del')} className="rounded p-1.5 text-white/80 hover:bg-white/15">
                      <TrashIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSectionOp(i, 'ai')}
                      className="ml-0.5 inline-flex items-center gap-1 rounded-md bg-[#00896F] px-2.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#00705c]"
                    >
                      <SparklesIcon className="h-3.5 w-3.5" /> Ask AI
                    </button>
                  </div>
                ) : null}
                {/* Wix section resize — drag the bottom edge to change height */}
                {onSectionResize ? (
                  <span
                    title="Drag to resize section height"
                    className="absolute bottom-0 left-1/2 z-30 h-1.5 w-24 -translate-x-1/2 translate-y-1/2 cursor-ns-resize rounded-full bg-[#00896F] shadow-md"
                    style={{ touchAction: 'none' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      const secEl = document.getElementById(`ai-sec-${i}`);
                      const host = secEl?.querySelector('.ai-section-html > *') as HTMLElement | null;
                      if (!host) return;
                      const startY = e.clientY;
                      const baseH = host.getBoundingClientRect().height;
                      const move = (ev: PointerEvent) => {
                        const d = ev.clientY - startY;
                        host.style.minHeight = `${Math.max(60, Math.round(baseH + d))}px`;
                      };
                      const up = (ev: PointerEvent) => {
                        window.removeEventListener('pointermove', move);
                        window.removeEventListener('pointerup', up);
                        const d = ev.clientY - startY;
                        onSectionResize(i, Math.max(60, Math.round(baseH + d)));
                      };
                      window.addEventListener('pointermove', move);
                      window.addEventListener('pointerup', up);
                    }}
                  />
                ) : null}
              </>
            ) : null}
            <SectionBlock section={section} palette={palette} fonts={fonts} editor mobile={mobile} onPickLeadForm={() => onPickLeadForm?.(i)} />
          </div>
          {/* Floating WhatsApp bubble — rendered by the generic fixed-element
              clone portal below (canvas transform traps position:fixed inside it). */}
        </React.Fragment>
      ))}
      {/* trailing add-section */}
      <div className="flex justify-center py-4" style={{ backgroundColor: palette.bg }}>
        <button
          type="button"
          onClick={() => onAddSectionAt(blueprint.sections.length)}
          className="rounded-full bg-[#00896F] px-3.5 py-1.5 text-[12px] font-semibold text-white shadow"
        >
          + Add Section
        </button>
      </div>
      {/* viewport-fixed clones of generated floating elements (chat CTAs etc.) */}
      {typeof document !== 'undefined'
        ? fixedEls.map((f, k) =>
            createPortal(
              <div
                key={k}
                className={`ai-fxcl${k}`}
                title="Floating element — click to select"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onElementSelect?.(f.sec, f.tag, f.ord);
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    f.html +
                    `<style>.ai-fxcl${k} *{z-index:40!important;cursor:pointer;right:${f.shiftRight}px!important;left:auto!important}</style>`,
                }}
              />,
              document.body
            )
          )
        : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Standalone AI Landing Page Builder                                  */
/* ------------------------------------------------------------------ */

type Generated = {
  blueprint: AiThemeBlueprint;
};

const EDITABLE_KEYS: { key: string; label: string }[] = [
  { key: 'heading', label: 'Heading' },
  { key: 'subheading', label: 'Subheading' },
  { key: 'text', label: 'Text' },
  { key: 'quote', label: 'Quote' },
  { key: 'author', label: 'Author' },
  { key: 'button_label', label: 'Button label' },
  { key: 'button_url', label: 'Button URL' },
  { key: 'image_url', label: 'Image URL' },
];

export function AiLandingPageBuilder() {
  const router = useRouter();
  const { activeStoreId } = useStore();
  const {
    create: createStoreCustomTheme,
    update: updateStoreCustomTheme,
    getByStoreId: listStoreCustomThemes,
    deleteTheme,
  } = useStoreCustomThemes();

  const [generated, setGenerated] = useState<Generated | null>(null);
  const [genInputs, setGenInputs] = useState<AiThemeGenInputs | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedThemeId, setSavedThemeId] = useState<string | null>(null);
  const [refining, setRefining] = useState(false);
  const [refineMsg, setRefineMsg] = useState('');
  const [livePreview, setLivePreview] = useState(false);
  const [wizardKey, setWizardKey] = useState(0);

  // Editor chrome state
  const [selected, setSelected] = useState<number | null>(null);
  /** Element-level selection inside a section's html ({tag, ordinal}). */
  const [elSel, setElSel] = useState<AiElSelection | null>(null);
  /** True while the selected element is being edited inline on the canvas (contentEditable). */
  const [elEditing, setElEditing] = useState(false);
  const [elEditDraft, setElEditDraft] = useState('');
  const [elEditStyle, setElEditStyle] = useState<React.CSSProperties | null>(null);
  /** Live bounding rect of the selected element — drives the floating toolbar + handles. */
  const [elRect, setElRect] = useState<DOMRect | null>(null);
  /** Alignment guide lines (viewport coords) shown while dragging the selected element. */
  const [guides, setGuides] = useState<{ v: number | null; h: number | null }>({ v: null, h: null });
  const scrollHostRef = useRef<HTMLDivElement>(null);
  /** Clear element selection + inline editing together. */
  const clearElSel = useCallback(() => {
    setElSel(null);
    setElEditing(false);
  }, []);
  const [pagesOpen, setPagesOpen] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const activePageRef = useRef(0);
  const [renamingPage, setRenamingPage] = useState<number | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [sitePages, setSitePages] = useState<StorePageItem[]>([]);
  const [sitePagesLoading, setSitePagesLoading] = useState(false);
  const [bookingAvail, setBookingAvail] = useState<{ enabled?: boolean; slug?: string; title?: string } | null>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const [layerMenuIdx, setLayerMenuIdx] = useState<number | null>(null);
  /** Layout guides overlay (Wix): none | columns | blocks | dots. */
  const [guideMode, setGuideMode] = useState<'none' | 'columns' | 'blocks' | 'dots'>('none');
  const [guideAlways, setGuideAlways] = useState(false);
  const [guidesPanelOpen, setGuidesPanelOpen] = useState(false);
  const [draggingEl, setDraggingEl] = useState(false);
  const [ariaOpen, setAriaOpen] = useState(true);
  const [ariaWidth, setAriaWidth] = useState(360);
  const [ariaResizing, setAriaResizing] = useState(false);
  const startAriaResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = ariaWidth;
    setAriaResizing(true);
    const move = (ev: MouseEvent) => {
      setAriaWidth(Math.min(680, Math.max(280, startW + (startX - ev.clientX))));
    };
    const up = () => {
      setAriaResizing(false);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }, [ariaWidth]);
  const [addSectionAt, setAddSectionAt] = useState<number | null>(null);
  const [waEditor, setWaEditor] = useState<
    { mode: 'add'; at: number } | { mode: 'edit'; idx: number } | { mode: 'element' } | null
  >(null);
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');
  const [formPicker, setFormPicker] = useState<
    { mode: 'add'; at: number } | { mode: 'edit'; idx: number } | null
  >(null);
  const [leadForms, setLeadForms] = useState<
    { _id: string; name: string; fields?: { label?: string }[]; submissionCount?: number }[] | null
  >(null);
  const [leadFormsErr, setLeadFormsErr] = useState('');

  /* Load the toolbar's font families once (editor only). */
  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('ai-toolbar-fonts')) return;
    const link = document.createElement('link');
    link.id = 'ai-toolbar-fonts';
    link.rel = 'stylesheet';
    link.href = AI_GOOGLE_FONTS_URL;
    document.head.appendChild(link);
  }, []);
  const [mobileView, setMobileView] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [past, setPast] = useState<AiThemeBlueprint[]>([]);
  const [future, setFuture] = useState<AiThemeBlueprint[]>([]);
  const ariaInputRef = useRef<HTMLInputElement>(null);
  const draftIdRef = useRef<string | null>(null);
  const discardingRef = useRef(false);
  const fromEditRef = useRef(false);
  const [ariaTab, setAriaTab] = useState<'type' | 'suggestions'>('type');

  /* ---------- leave guards ---------- */

  /** Beacon the current blueprint to /draft — used on tab close (async fetch would be killed). */
  const beaconDraft = useCallback(() => {
    if (!generated || !activeStoreId || discardingRef.current) return;
    try {
      const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api').replace(/\/$/, '');
      const payload = {
        token: localStorage.getItem('token') || '',
        storeId: activeStoreId,
        draftId: savedThemeId || draftIdRef.current,
        themeName: generated.blueprint.themeName || 'AI Landing Page',
        themeDesc: generated.blueprint.themeDesc,
        blueprint: generated.blueprint,
      };
      navigator.sendBeacon(
        `${base}/ai-theme/draft`,
        new Blob([JSON.stringify(payload)], { type: 'application/json' })
      );
    } catch (_) {
      /* best-effort */
    }
  }, [generated, activeStoreId, savedThemeId]);

  // Tab close / refresh → autosave silently (new themes become drafts; saved themes update in place).
  useEffect(() => {
    if (!generated) return;
    const onHide = () => beaconDraft();
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onHide);
    };
  }, [generated, beaconDraft]);

  // Browser Back → unsaved work gets a confirm; saved themes autosave and leave.
  useEffect(() => {
    if (!generated) return;
    const href = window.location.href;
    window.history.pushState({ aiBuilderGuard: true }, '', href);
    const onPop = () => {
      window.history.pushState({ aiBuilderGuard: true }, '', href);
      if (
        savedThemeId ||
        window.confirm(
          'Leave the AI builder? Your generated site progress will be lost — it will be saved as a draft in Themes.'
        )
      ) {
        beaconDraft();
        if (!savedThemeId) toast.success('Saved as draft in Themes');
        window.removeEventListener('popstate', onPop);
        router.push('/client/themes');
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [generated, savedThemeId, beaconDraft, router]);

  /* ---------- reopen a saved AI theme (?theme=<id>) ---------- */

  const [editLoadTried, setEditLoadTried] = useState(false);
  // Theme loaded via Edit/upload but not yet opened — shows a prompt screen
  // ("what should Codic AI change?") before the editor appears.
  const [pendingImport, setPendingImport] = useState<{ bp: AiThemeBlueprint; name: string } | null>(null);
  const [importPrompt, setImportPrompt] = useState('');
  // True from the very first render when ?theme= or ?importTheme= is present — avoids a wizard flash.
  const [editLoading, setEditLoading] = useState(
    () =>
      typeof window !== 'undefined' &&
      (!!new URLSearchParams(window.location.search).get('theme') ||
        !!new URLSearchParams(window.location.search).get('importTheme'))
  );
  const openImportedBlueprint = useCallback((bp: AiThemeBlueprint) => {
    setGenerated({ blueprint: normalizeBlueprint(bp) });
    setActivePage(0);
    activePageRef.current = 0;
    setSavedThemeId(null);
    draftIdRef.current = null;
    setSelected(null);
    clearElSel();
    setAriaOpen(true); // Edit lands with the Codic AI panel engaged on the theme.
    setGenInputs({
      messages: [],
      profile: {
        businessName: bp.businessName,
        industry: bp.industry,
      } as AiThemeGenInputs['profile'],
      prompt: bp.themeDesc || bp.themeName || '',
      apps: [],
    });
  }, []);

  /** Upload flow — .json (blueprint/themeConfig/informatic pack) or .html,
      converted to an editable blueprint and opened in the editor. */
  const handleUploadTheme = useCallback(
    (file: File) => {
      const name = file.name.replace(/\.[^.]+$/, '');
      void file
        .text()
        .then((text) => {
          let bp: AiThemeBlueprint | null = null;
          if (/\.json$/i.test(file.name)) {
            try {
              bp = jsonToBlueprint(JSON.parse(text), name);
            } catch {
              bp = null;
            }
          } else {
            bp = htmlToBlueprint(text, name);
          }
          if (!bp || !bp.sections?.length) {
            toast.error('Could not read any editable sections from that file.');
            return;
          }
          setPendingImport({ bp, name });
        })
        .catch(() => toast.error('Could not read that file.'));
    },
    [openImportedBlueprint]
  );
  useEffect(() => {
    if (editLoadTried || typeof window === 'undefined' || !activeStoreId) return;
    const params = new URLSearchParams(window.location.search);
    const themeId = params.get('theme');
    const importThemeId = params.get('importTheme');
    if (!themeId && !importThemeId) {
      setEditLoadTried(true);
      setEditLoading(false);
      return;
    }
    let cancelled = false;
    // Installed catalog theme → convert its config (store-saved or pack
    // defaults, whichever the store has) to an editable blueprint.
    if (importThemeId) {
      void Promise.all([
        informaticThemesApi.get(importThemeId).then((r) => r.data?.data).catch(() => null),
        informaticThemeConfigApi
          .get(activeStoreId, importThemeId)
          .then((r) => ({ config: r.data?.data?.config, schema: r.data?.data?.schema }))
          .catch(() =>
            informaticThemesApi
              .editorPack(importThemeId)
              .then((r) => ({ config: (r.data?.data as Record<string, unknown>)?.config, schema: (r.data?.data as Record<string, unknown>)?.schema }))
          )
          .catch(() => null),
      ])
        .then(([meta, pack]) => {
          if (cancelled) return;
          const bp = informaticPackToBlueprint(
            (pack || {}) as Record<string, unknown>,
            meta?.name || 'Imported theme',
            meta?.description || ''
          );
          if (bp.sections.length) {
            setPendingImport({ bp, name: meta?.name || bp.themeName || 'Imported theme' });
          } else toast.error('That theme has no editable sections.');
          setEditLoadTried(true);
          setEditLoading(false);
        })
        .catch(() => {
          if (cancelled) return;
          toast.error('Could not import that theme.');
          setEditLoadTried(true);
          setEditLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }
    void listStoreCustomThemes(activeStoreId).then((items) => {
      if (cancelled) return;
      const theme = items.find((t) => String(t._id) === themeId);
      const blueprint = (
        theme?.themeConfig as { aiBlueprint?: AiThemeBlueprint } | undefined
      )?.aiBlueprint;
      if (blueprint && Array.isArray(blueprint.sections)) {
        setGenerated({ blueprint: normalizeBlueprint(blueprint) });
        setActivePage(0);
        activePageRef.current = 0;
        setSavedThemeId(themeId);
        draftIdRef.current = themeId;
        fromEditRef.current = true;
        setSelected(null);
        clearElSel();
        // Synthesize generation inputs so "Ask AI" / regenerate still work on reopen.
        setGenInputs({
          messages: [],
          profile: {
            businessName: blueprint.businessName,
            industry: blueprint.industry,
          } as AiThemeGenInputs['profile'],
          prompt: blueprint.themeDesc || blueprint.themeName || '',
          apps: [],
        });
      } else {
        toast.error('AI theme not found — starting a new build.');
      }
      setEditLoadTried(true);
      setEditLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [activeStoreId, editLoadTried, listStoreCustomThemes]);

  const handleDone = useCallback((blueprint: AiThemeBlueprint, inputs: AiThemeGenInputs) => {
    try {
      setGenInputs(inputs);
      const apps = inputs.apps || [];
      const bp = normalizeBlueprint(linkAppCtas(applyLeadFormChoice(blueprint, inputs.leadForm), apps));
      // Picked apps get their own real pages — a genuine multi-page site.
      if (apps.includes('online-store') && !bp.pages!.some((p) => p.handle === 'shop')) {
        bp.pages!.push({
          name: 'Shop', handle: 'shop',
          sections: [ctaPageSection('Shop', `Browse everything ${bp.businessName || 'we'} offer.`, 'Shop the collection', '/collections/all', bp.palette)],
        });
      }
      setActivePage(0);
      activePageRef.current = 0;
      setGenerated({ blueprint: bp });
      setPast([]);
      setFuture([]);
      setSelected(null);
      clearElSel();
      // "Bookings" app picked in the wizard → make sure the public booking
      // page (/book/:slug) is live, then add a Book Now page pointing at it.
      if (apps.includes('bookings')) {
        void appointmentApi.getAvailability()
          .then(async (r) => {
            let d = r.data?.data || {};
            if (!d.enabled) d = (await appointmentApi.updateAvailability({ ...d, enabled: true })).data?.data || d;
            const slug: string | undefined = d.slug;
            setGenerated((g) => {
              if (!g) return g;
              const next = linkAppCtas(g.blueprint, [], slug);
              if (slug && next.pages && !next.pages.some((p) => p.handle === 'book-now')) {
                next.pages.push({
                  name: 'Book Now', handle: 'book-now',
                  sections: [ctaPageSection('Book an appointment', 'Pick a time that works for you — instant confirmation.', 'See available times', `/book/${slug}`, next.palette)],
                });
              }
              return { ...g, blueprint: next };
            });
          })
          .catch(() => {});
      }
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Could not build the generated site');
      setWizardKey((k) => k + 1);
    }
  }, []);

  const lastHistoryKey = useRef<{ tag: string; at: number } | null>(null);

  /** Push a mutated blueprint (clone) — records undo history.
   *  Pass a `historyKey` to coalesce rapid edits to the same field into one undo step. */
  const commitBlueprint = useCallback(
    (mutate: (bp: AiThemeBlueprint) => void, historyKey?: string) => {
      setGenerated((g) => {
        if (!g) return g;
        const next = JSON.parse(JSON.stringify(g.blueprint)) as AiThemeBlueprint;
        mutate(next);
        // Write the edit buffer back to the active page so pages[] stays canonical.
        const pi = activePageRef.current;
        if (next.pages && next.pages[pi]) next.pages[pi].sections = next.sections;
        const now = Date.now();
        const last = lastHistoryKey.current;
        const coalesce =
          !!historyKey && !!last && last.tag === historyKey && now - last.at < 1500;
        if (!coalesce) {
          setPast((p) => [...p, g.blueprint]);
          setFuture([]);
        }
        if (historyKey) lastHistoryKey.current = { tag: historyKey, at: now };
        return { ...g, blueprint: next };
      });
    },
    []
  );

  /* ---------------- multi-page ops ---------------- */

  const switchPage = useCallback((idx: number) => {
    setGenerated((g) => {
      if (!g?.blueprint.pages?.[idx]) return g;
      const next = JSON.parse(JSON.stringify(g.blueprint)) as AiThemeBlueprint;
      // Stash the current buffer, then make the target page the edit buffer.
      const cur = activePageRef.current;
      if (next.pages[cur]) next.pages[cur].sections = next.sections;
      next.sections = next.pages[idx].sections || [];
      return { ...g, blueprint: next };
    });
    setActivePage(idx);
    activePageRef.current = idx;
    setPast([]);
    setFuture([]);
    setSelected(null);
    clearElSel();
  }, []);

  const addPage = useCallback((name?: string) => {
    setGenerated((g) => {
      if (!g) return g;
      const next = JSON.parse(JSON.stringify(g.blueprint)) as AiThemeBlueprint;
      const pages = next.pages || (next.pages = []);
      const cur = activePageRef.current;
      if (pages[cur]) pages[cur].sections = next.sections;
      const pageName = name || `Page ${pages.length}`;
      let handle = slugHandle(pageName);
      let n = 2;
      while (pages.some((p) => p.handle === handle)) handle = `${slugHandle(pageName)}-${n++}`;
      pages.push({ name: pageName, handle, sections: [] });
      next.sections = [];
      setActivePage(pages.length - 1);
      activePageRef.current = pages.length - 1;
      setPast([]);
      setFuture([]);
      setSelected(null);
      clearElSel();
      return { ...g, blueprint: next };
    });
  }, []);

  const renamePage = useCallback((idx: number, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    commitBlueprint((bp) => {
      const page = bp.pages?.[idx];
      if (page) page.name = trimmed;
    }, `page-name-${idx}`);
  }, [commitBlueprint]);

  const deletePage = useCallback((idx: number) => {
    setGenerated((g) => {
      const pages = g?.blueprint.pages;
      if (!g || !pages || pages.length <= 1 || !pages[idx]) return g;
      const next = JSON.parse(JSON.stringify(g.blueprint)) as AiThemeBlueprint;
      next.pages!.splice(idx, 1);
      const nextIdx = Math.min(activePageRef.current, next.pages!.length - 1);
      next.sections = next.pages![nextIdx].sections || [];
      setActivePage(nextIdx);
      activePageRef.current = nextIdx;
      setPast([]);
      setFuture([]);
      setSelected(null);
      clearElSel();
      return { ...g, blueprint: next };
    });
  }, []);

  const undo = useCallback(() => {
    setGenerated((g) => {
      if (!g || past.length === 0) return g;
      setFuture((f) => [g.blueprint, ...f]);
      const prev = past[past.length - 1];
      setPast((p) => p.slice(0, -1));
      setSelected(null);
      clearElSel();
      return { ...g, blueprint: prev };
    });
  }, [past]);

  const redo = useCallback(() => {
    setGenerated((g) => {
      if (!g || future.length === 0) return g;
      setPast((p) => [...p, g.blueprint]);
      const next = future[0];
      setFuture((f) => f.slice(1));
      setSelected(null);
      clearElSel();
      return { ...g, blueprint: next };
    });
  }, [future]);

  const updateSectionSetting = (idx: number, key: string, value: string) =>
    commitBlueprint((bp) => {
      const sec = bp.sections[idx];
      const oldVal = sec.settings[key] || '';
      sec.settings = { ...sec.settings, [key]: value };
      // Keep the rendered markup in sync — replace the previous copy verbatim.
      if (sec.html && oldVal && oldVal !== value) {
        const escaped = oldVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        sec.html = sec.html.replace(new RegExp(escaped, 'g'), value);
      }
    }, `sec-${idx}-${key}`);

  /** Edit a repeatable item (FAQ answer, feature card…) — mirrors the text inside `html` too. */
  const updateItemField = (idx: number, itemIdx: number, key: string, value: string) =>
    commitBlueprint((bp) => {
      const sec = bp.sections[idx];
      const item = sec.items?.[itemIdx];
      if (!item) return;
      const oldVal = item[key] || '';
      item[key] = value;
      if (sec.html && oldVal && oldVal !== value) {
        const escaped = oldVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        sec.html = sec.html.replace(new RegExp(escaped, 'g'), value);
      }
    }, `sec-${idx}-item-${itemIdx}-${key}`);

  /** Wix "Replace Background" — sets a solid background on the section's root element / settings. */
  const setSectionBg = (color: string) => {
    if (selected === null) return;
    const idx = selected;
    commitBlueprint((bp) => {
      const sec = bp.sections[idx];
      sec.settings = { ...sec.settings, bg_color: color };
      if (sec.html) {
        const doc = new DOMParser().parseFromString(`<div>${sec.html}</div>`, 'text/html');
        const rootEl = doc.body.firstElementChild?.firstElementChild as HTMLElement | null;
        if (rootEl) {
          if (color) {
            rootEl.style.background = color;
            rootEl.style.backgroundColor = color;
            rootEl.style.backgroundImage = 'none';
          } else {
            rootEl.style.removeProperty('background');
            rootEl.style.removeProperty('background-color');
            rootEl.style.removeProperty('background-image');
          }
          sec.html = doc.body.firstElementChild!.innerHTML;
        }
      }
    }, `sec-${idx}-bg`);
  };

  /* ---------- element-level editing inside section html ---------- */

  /** Apply a mutation to the element at elSel inside a section's parsed html. */
  const mutateElement = useCallback(
    (sel: AiElSelection, fn: (el: Element) => void, historyKey?: string) =>
      commitBlueprint(
        (bp) => {
          const sec = bp.sections[sel.sec];
          const { root, el } = findAiEl(sec, sel.tag, sel.ord);
          if (!root || !el) return;
          fn(el);
          sec.html = root.innerHTML;
        },
        historyKey
      ),
    [commitBlueprint]
  );

  /** Commit draft text while preserving styled children (gradient spans, links). */
  const applyTextDraft = useCallback((el: Element, d: string) => {
    if (!el.children.length) {
      el.textContent = d;
      return;
    }
    // Element has child elements — keep them, only rewrite the plain text nodes.
    let rest = d;
    Array.from(el.children).forEach((c) => {
      const ct = c.textContent || '';
      if (ct) rest = rest.replace(ct, '');
    });
    const segs = rest.split('');
    let i = 0;
    Array.from(el.childNodes).forEach((nd) => {
      if (nd.nodeType === Node.TEXT_NODE) {
        nd.textContent = segs[i] || '';
        if (segs[i]) i++;
      }
    });
  }, []);

  const setElementText = useCallback(
    (value: string) => {
      if (!elSel) return;
      mutateElement(elSel, (el) => {
        el.innerHTML = value;
      }, `el-${elSel.sec}-${elSel.tag}-${elSel.ord}-text`);
    },
    [elSel, mutateElement]
  );

  const setElementAttr = useCallback(
    (attr: string, value: string) => {
      if (!elSel) return;
      mutateElement(elSel, (el) => {
        if (value) el.setAttribute(attr, value);
        else el.removeAttribute(attr);
      }, `el-${elSel.sec}-${elSel.tag}-${elSel.ord}-${attr}`);
    },
    [elSel, mutateElement]
  );

  /** Toggle an inline style on the selected element (B/I/U, size, align…). */
  const setElementStyle = useCallback(
    (prop: string, value: string) => {
      if (!elSel) return;
      mutateElement(elSel, (el) => {
        const st = (el as HTMLElement).style;
        if (value) st.setProperty(prop, value);
        else st.removeProperty(prop);
      }, `el-style-${elSel.sec}-${elSel.tag}-${elSel.ord}-${prop}`);
    },
    [elSel, mutateElement]
  );

  const moveElement = useCallback(
    (dir: -1 | 1) => {
      if (!elSel) return;
      let newOrd = elSel.ord;
      mutateElement(elSel, (el) => {
        const parent = el.parentNode as Element | null;
        if (!parent) return;
        const sib = dir === -1 ? el.previousElementSibling : el.nextElementSibling;
        if (!sib) return;
        if (dir === -1) parent.insertBefore(el, sib);
        else parent.insertBefore(el, sib.nextSibling);
        newOrd = Array.from(parent.ownerDocument.querySelectorAll(elSel.tag)).indexOf(el);
      });
      setElSel({ ...elSel, ord: newOrd >= 0 ? newOrd : elSel.ord });
    },
    [elSel, mutateElement]
  );

  const duplicateElement = useCallback(() => {
    if (!elSel) return;
    mutateElement(elSel, (el) => {
      el.parentNode?.insertBefore(el.cloneNode(true), el.nextSibling);
    });
    setElSel((prev) => (prev ? { ...prev, ord: prev.ord + 1 } : prev));
  }, [elSel, mutateElement]);

  const removeElement = useCallback(() => {
    if (!elSel) return;
    mutateElement(elSel, (el) => el.remove());
    clearElSel();
  }, [elSel, mutateElement]);

  /** Outline the selected element in the canvas (re-applied after every render). */
  const liveElNode = useCallback((): HTMLElement | null => {
    if (!elSel) return null;
    const host = document
      .getElementById(`ai-sec-${elSel.sec}`)
      ?.querySelector('.ai-section-html');
    return (host?.querySelectorAll(elSel.tag)[elSel.ord] as HTMLElement) || null;
  }, [elSel]);

  useEffect(() => {
    if (!elSel) return;
    const node = liveElNode();
    if (!node) return;
    node.style.outline = '2px solid #00896F';
    node.style.outlineOffset = '2px';
    return () => {
      node.style.outline = '';
      node.style.outlineOffset = '';
    };
  }, [elSel, generated, liveElNode]);

  /** Track the selected element's viewport rect for the floating toolbar — follows scroll/resize. */
  useEffect(() => {
    if (!elSel) {
      setElRect(null);
      return;
    }
    let to: ReturnType<typeof setTimeout> | 0 = 0;
    const apply = () => {
      const n = liveElNode();
      const r = n ? n.getBoundingClientRect() : null;
      setElRect((prev) => {
        if (!r) return prev ? null : prev;
        if (
          prev &&
          Math.abs(prev.top - r.top) < 1 &&
          Math.abs(prev.left - r.left) < 1 &&
          Math.abs(prev.width - r.width) < 1 &&
          Math.abs(prev.height - r.height) < 1
        )
          return prev;
        return r;
      });
    };
    // Debounce: apply immediately on first event, then only after activity pauses —
    // per-frame setState during scroll was re-rendering the whole editor (jitter).
    const update = () => {
      if (!to) apply();
      clearTimeout(to);
      to = setTimeout(() => {
        to = 0;
        apply();
      }, 90);
    };
    update();
    const scroller = scrollHostRef.current;
    scroller?.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(to);
      scroller?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [elSel, generated, liveElNode]);

  /** Inline text editing — the element becomes contentEditable like Wix's text mode. */
  useEffect(() => {
    if (!elEditing) return;
    const node = liveElNode();
    if (!node || elSel?.tag === 'img' || isContainerTag(elSel?.tag || '')) {
      setElEditing(false);
      return;
    }
    // Wix-style edit surface: the element's text is edited in a real <textarea>
    // overlaid on it — immune to contentEditable/focus quirks of injected html.
    setElEditDraft(node.innerText || '');
    const cs = getComputedStyle(node);
    // Effective background — walk ancestors to the first painted layer so the
    // edit surface is opaque and covers the original text completely.
    let bg = 'transparent';
    let p: HTMLElement | null = node.parentElement;
    while (p) {
      const c = getComputedStyle(p).backgroundColor;
      if (c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)') {
        bg = c;
        break;
      }
      p = p.parentElement;
    }
    setElEditStyle({
      background: bg,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      fontStyle: cs.fontStyle,
      color: cs.color,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      textAlign: cs.textAlign as React.CSSProperties['textAlign'],
      padding: '0',
    });
    // Hide the original so the edit surface IS the text — when a wrapper holds
    // only this text (e.g. <a><span>label</span> <svg/></a>), hide the wrapper.
    const hideTarget =
      node.parentElement && (node.parentElement.innerText || '').trim() === (node.innerText || '').trim()
        ? node.parentElement
        : node;
    hideTarget.style.visibility = 'hidden';
    return () => {
      hideTarget.style.visibility = '';
      setElEditDraft('');
      setElEditStyle(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elEditing]);

  /** Drag the selected element with Wix-style guides + center snapping (commits transform). */
  useEffect(() => {
    if (!elSel || elEditing) return;
    const node = liveElNode();
    if (!node) return;
    let active = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let r0: DOMRect | null = null;
    let baseTransform = '';
    let finalTransform = '';

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      active = true;
      dragging = false;
      startX = e.clientX;
      startY = e.clientY;
      r0 = node.getBoundingClientRect();
      const t = getComputedStyle(node).transform;
      baseTransform = t && t !== 'none' ? `${t} ` : '';
      node.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!active || !r0) return;
      if (!dragging && Math.hypot(e.clientX - startX, e.clientY - startY) < 5) return;
      dragging = true;
      setDraggingEl(true);
      e.preventDefault();
      let dxV = e.clientX - startX;
      let dyV = e.clientY - startY;
      const cont = document.getElementById(`ai-sec-${elSel.sec}`)?.getBoundingClientRect();
      let vLine: number | null = null;
      let hLine: number | null = null;
      if (cont) {
        const SNAP = 8;
        const xCand: [number, number][] = [
          [r0.left + dxV, cont.left],
          [r0.left + r0.width / 2 + dxV, cont.left + cont.width / 2],
          [r0.right + dxV, cont.right],
        ];
        for (const [ex, gx] of xCand) {
          if (Math.abs(ex - gx) < SNAP) {
            dxV += gx - ex;
            vLine = gx;
            break;
          }
        }
        const yCand: [number, number][] = [
          [r0.top + dyV, cont.top],
          [r0.top + r0.height / 2 + dyV, cont.top + cont.height / 2],
          [r0.bottom + dyV, cont.bottom],
        ];
        for (const [ey, gy] of yCand) {
          if (Math.abs(ey - gy) < SNAP) {
            dyV += gy - ey;
            hLine = gy;
            break;
          }
        }
      }
      const z = zoom || 1;
      finalTransform = `${baseTransform}translate(${dxV / z}px, ${dyV / z}px)`;
      node.style.transform = finalTransform;
      node.style.cursor = 'grabbing';
      setGuides({ v: vLine, h: hLine });
    };
    const onUp = () => {
      if (!active) return;
      active = false;
      node.style.cursor = '';
      setDraggingEl(false);
      setGuides({ v: null, h: null });
      if (dragging) {
        const t = finalTransform;
        mutateElement(elSel, (el) => {
          (el as HTMLElement).style.transform = t;
        });
      }
      dragging = false;
    };
    node.addEventListener('pointerdown', onDown);
    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerup', onUp);
    node.addEventListener('pointercancel', onUp);
    return () => {
      node.removeEventListener('pointerdown', onDown);
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerup', onUp);
      node.removeEventListener('pointercancel', onUp);
      setGuides({ v: null, h: null });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elSel, elEditing, generated, zoom]);

  /** Section wrapper click — second click inside a selected section picks the element. */
  const handleSectionSelect = useCallback(
    (i: number | null, ev?: React.MouseEvent) => {
      if (elEditing) return; // edit textarea owns input; its blur commits
      if (i === null) {
        setSelected(null);
        clearElSel();
        setElEditing(false);
        return;
      }
      if (selected === i) {
        if (ev) {
          const node = (ev.target as HTMLElement).closest?.(AI_EL_SELECTOR) as HTMLElement | null;
          // Resolve the section that actually OWNS the node — overlapping bands and
          // overflowing floating cards mean the click's section may not contain it.
          const ownerSec = node?.closest?.('[id^="ai-sec-"]') as HTMLElement | null;
          const host =
            (ownerSec?.querySelector('.ai-section-html') as HTMLElement | null) ||
            ((ev.currentTarget as HTMLElement).querySelector('.ai-section-html') as HTMLElement | null);
          const secIdx = ownerSec?.id ? Number(ownerSec.id.replace('ai-sec-', '')) : i;
          if (host && node && host.contains(node) && Number.isFinite(secIdx)) {
            const tag = node.tagName.toLowerCase();
            const ord = Array.from(host.querySelectorAll(tag)).indexOf(node);
            if (ord >= 0) {
              const next = { sec: secIdx, tag, ord };
              // Clicking the already-selected element enters inline text editing (Wix behavior).
              if (elSel && elSel.tag === tag && elSel.ord === ord && elSel.sec === secIdx && tag !== 'img' && !isContainerTag(tag)) {
                setElEditing(true);
              } else {
                setElEditing(false);
              }
              if (secIdx !== i) setSelected(secIdx);
              setElSel(next);
              return;
            }
          }
        }
        clearElSel();
        setElEditing(false);
        return;
      }
      setSelected(i);
      clearElSel();
      setElEditing(false);
    },
    [selected, elSel, elEditing, liveElNode]
  );

  // Editor keyboard shortcuts — Wix-parity: Cmd/Ctrl+Z, Shift+Cmd+Z / Ctrl+Y, Delete, Esc.
  useEffect(() => {
    if (!generated) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((mod && k === 'z' && e.shiftKey) || (mod && k === 'y')) {
        e.preventDefault();
        redo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && elSel) {
        e.preventDefault();
        removeElement();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected !== null) {
        e.preventDefault();
        removeSection(selected);
      } else if (e.key === 'Escape') {
        if (formPicker) setFormPicker(null);
        else if (waEditor) setWaEditor(null);
        else if (addSectionAt !== null) setAddSectionAt(null);
        else if (livePreview) setLivePreview(false);
        else if (pagesOpen) setPagesOpen(false);
        else if (elSel) clearElSel();
        else setSelected(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generated, undo, redo, selected, elSel, livePreview, pagesOpen, addSectionAt, waEditor, formPicker]);

  // Site Pages drawer data — store pages + public booking status, loaded on open.
  useEffect(() => {
    if (!pagesOpen) return;
    if (activeStoreId) {
      setSitePagesLoading(true);
      void storePageApi.listPages(activeStoreId)
        .then((r) => setSitePages(r.data?.data || []))
        .catch(() => setSitePages([]))
        .finally(() => setSitePagesLoading(false));
    } else {
      setSitePages([]);
    }
    void appointmentApi.getAvailability()
      .then((r) => setBookingAvail(r.data?.data || null))
      .catch(() => setBookingAvail(null));
  }, [pagesOpen, activeStoreId]);

  const enableBooking = useCallback(() => {
    void appointmentApi.getAvailability()
      .then((r) => {
        const d = r.data?.data || {};
        return appointmentApi.updateAvailability({ ...d, enabled: true });
      })
      .then((r) => setBookingAvail(r.data?.data || null))
      .catch(() => toast.error('Could not enable the booking page'));
  }, []);

  const moveSection = (idx: number, dir: -1 | 1) => {
    clearElSel();
    commitBlueprint((bp) => {
      const j = idx + dir;
      if (j < 0 || j >= bp.sections.length) return;
      [bp.sections[idx], bp.sections[j]] = [bp.sections[j], bp.sections[idx]];
    });
  };

  const duplicateSection = (idx: number) => {
    clearElSel();
    commitBlueprint((bp) => {
      bp.sections.splice(idx + 1, 0, JSON.parse(JSON.stringify(bp.sections[idx])));
    });
  };

  const removeSection = (idx: number) => {
    setSelected(null);
    clearElSel();
    commitBlueprint((bp) => {
      bp.sections.splice(idx, 1);
    });
  };

  const openFormPicker = (target: { mode: 'add'; at: number } | { mode: 'edit'; idx: number }) => {
    setFormPicker(target);
    setLeadForms(null);
    setLeadFormsErr('');
    formApi
      .list()
      .then((r) => setLeadForms(r.data.data || []))
      .catch((err) => {
        setLeadFormsErr(err?.response?.data?.message || 'Could not load your forms');
        setLeadForms([]);
      });
  };

  const pickLeadForm = (f: { _id: string; name: string; fields?: { label?: string }[] }) => {
    if (!formPicker) return;
    const settings = {
      heading: f.name,
      form_id: f._id,
      form_name: f.name,
      form_fields: (f.fields || []).map((x) => x.label).filter(Boolean).join('|'),
    };
    commitBlueprint((bp) => {
      if (formPicker.mode === 'add') {
        bp.sections.splice(formPicker.at, 0, { id: 'lead-gen-form', label: f.name, settings });
      } else {
        const sec = bp.sections[formPicker.idx];
        if (sec) sec.settings = { ...(sec.settings || {}), ...settings };
      }
    });
    if (formPicker.mode === 'add') {
      setSelected(formPicker.at);
      setTimeout(
        () => document.getElementById(`ai-sec-${formPicker.at}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        60
      );
    }
    setFormPicker(null);
  };

  const addSection = (at: number, id: string) => {
    if (id === 'lead-gen-form') {
      setAddSectionAt(null);
      openFormPicker({ mode: 'add', at });
      return;
    }
    if (id === 'whatsapp-button') {
      setAddSectionAt(null);
      setWaPhone('');
      setWaMessage('Hi! I would like to know more about your services');
      setWaEditor({ mode: 'add', at });
      return;
    }
    setAddSectionAt(null);
    clearElSel();
    commitBlueprint((bp) => {
      bp.sections.splice(at, 0, {
        id,
        settings: { ...(SECTION_DEFAULTS[id] || { heading: 'New section' }) },
        items: /faq|multicolumn|slideshow/.test(id) ? [{}, {}, {}] : undefined,
      });
    });
    setSelected(at);
    setTimeout(
      () => document.getElementById(`ai-sec-${at}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      60
    );
  };

  const saveWhatsApp = () => {
    if (!waEditor) return;
    const phone = waPhone.replace(/\D/g, '');
    if (phone.length < 8) {
      toast.error('Enter a valid WhatsApp number with country code');
      return;
    }
    /* AI-generated WhatsApp link inside section markup — rewrite only its href. */
    if (waEditor.mode === 'element') {
      setElementAttr('href', buildWhatsAppHref(phone, waMessage));
      if (elSel) {
        commitBlueprint((bp) => {
          const s = bp.sections[elSel.sec];
          if (s?.id === 'whatsapp-button') {
            s.settings = { ...(s.settings || {}), phone, message: waMessage };
          }
        });
      }
      setWaEditor(null);
      toast.success('WhatsApp link updated');
      return;
    }
    const html = buildWhatsAppHtml(phone, waMessage);
    clearElSel();
    commitBlueprint((bp) => {
      if (waEditor.mode === 'add') {
        bp.sections.splice(waEditor.at, 0, {
          id: 'whatsapp-button',
          label: 'WhatsApp button',
          settings: { phone, message: waMessage },
          html,
        });
      } else {
        const sec = bp.sections[waEditor.idx];
        if (!sec) return;
        sec.settings = { ...(sec.settings || {}), phone, message: waMessage };
        sec.html = html;
      }
    });
    if (waEditor.mode === 'add') setSelected(waEditor.at);
    setWaEditor(null);
  };

  /** Regenerate — optionally with an extra change request appended to the prompt. */
  const regenerate = useCallback(
    async (extraRequest?: string) => {
      if (!genInputs) return;
      setRefining(true);
      try {
        const prompt =
          (genInputs.prompt || '') +
          (extraRequest ? `\n\nAdditional change request: ${extraRequest}` : '');
        const res = await aiThemeGenerate({
          messages: genInputs.messages,
          profile: genInputs.profile,
          apps: genInputs.apps,
          prompt,
          palette: genInputs.palette,
        });
        if (!res.blueprint) throw new Error('Generation returned an invalid blueprint');
        setPast((p) => [...p, generated?.blueprint ?? res.blueprint]);
        setFuture([]);
        setGenerated({ blueprint: normalizeBlueprint(applyLeadFormChoice(res.blueprint, genInputs.leadForm)) });
        setActivePage(0);
        activePageRef.current = 0;
        setGenInputs({ ...genInputs, prompt });
        setSelected(null);
        clearElSel();
        if (!res.ai) {
          toast.error('AI was busy — a basic starter theme was generated. Regenerate to retry.');
        } else if ((res.sectionsMissingHtml ?? 0) > 0) {
          toast.error(
            `AI was busy — ${res.sectionsMissingHtml} section${res.sectionsMissingHtml === 1 ? ' is' : 's are'} placeholder${res.sectionsMissingHtml === 1 ? '' : 's'}. Regenerate to retry.`,
            { duration: 6000 }
          );
        }
      } catch (e) {
        toast.error((e as Error)?.message ?? 'Regeneration failed');
      } finally {
        setRefining(false);
      }
    },
    [genInputs, generated?.blueprint]
  );

  /** Codic chat — refine the CURRENT blueprint in place. The backend returns
      the same blueprint with ops applied (update/add/remove sections,
      palette/typography) and re-renders markup only for touched sections, so
      imported themes and untouched pages survive intact. Undo-safe. */
  const refine = useCallback(
    async (msg: string, bpOverride?: AiThemeBlueprint) => {
      const bp = bpOverride ?? generated?.blueprint;
      const text = msg.trim();
      if (!bp || !text) return;
      setRefining(true);
      try {
        // Snapshot with the active buffer written back so pages[] is canonical.
        const snapshot = JSON.parse(JSON.stringify(bp)) as AiThemeBlueprint;
        const cur = activePageRef.current;
        if (snapshot.pages?.[cur]) snapshot.pages[cur].sections = snapshot.sections;
        const res = await aiThemeRefine({
          blueprint: snapshot,
          request: text,
          profile: genInputs?.profile,
        });
        if (!res.blueprint) throw new Error('Refine returned an invalid blueprint');
        const next = normalizeBlueprint(
          applyLeadFormChoice(res.blueprint as AiThemeBlueprint, genInputs?.leadForm)
        );
        // Keep the user on the page they were editing.
        if (next.pages?.length) {
          const idx = Math.min(cur, next.pages.length - 1);
          next.sections = next.pages[idx].sections;
          if (idx !== cur) {
            activePageRef.current = idx;
            setActivePage(idx);
          }
        }
        setPast((p) => [...p, bp]);
        setFuture([]);
        setGenerated({ blueprint: next });
        setSelected(null);
        clearElSel();
        if (!res.ai) {
          toast('AI is busy — no changes were applied. Try again in a moment.');
        } else if (res.note) {
          toast.success(res.note);
        } else if (res.changed.length) {
          toast.success(`Updated ${res.changed.length} section${res.changed.length === 1 ? '' : 's'}`);
        } else {
          toast('Nothing to change for that request.');
        }
      } catch (e) {
        toast.error((e as Error)?.message ?? 'Could not apply that change');
      } finally {
        setRefining(false);
      }
    },
    [generated?.blueprint, genInputs]
  );

  const handleSave = useCallback(async () => {
    if (!generated) return;
    const storeId = activeStoreId;
    if (!storeId) {
      toast.error('Select a store before saving');
      return;
    }
    setSaving(true);
    try {
      // Persist the AI blueprint itself — no legacy theme-editor config is produced.
      // `sections` always mirrors Home so previews/renderers show the front page.
      const themeName = generated.blueprint.themeName || 'AI Landing Page';
      const saveBp = JSON.parse(JSON.stringify(generated.blueprint)) as AiThemeBlueprint;
      if (saveBp.pages?.length) saveBp.sections = saveBp.pages[0].sections;
      const themeConfig = {
        aiGenerated: true,
        themeName,
        aiBlueprint: saveBp,
      } as unknown as Record<string, unknown>;
      if (savedThemeId) {
        await updateStoreCustomTheme(savedThemeId, {
          themeName,
          ...(generated.blueprint.themeDesc ? { themeDesc: generated.blueprint.themeDesc } : {}),
          themeConfig,
        });
        toast.success('Theme updated');
      } else {
        const created = await createStoreCustomTheme({
          storeId,
          themeName,
          ...(generated.blueprint.themeDesc ? { themeDesc: generated.blueprint.themeDesc } : {}),
          themeConfig,
        });
        setSavedThemeId(created._id);
        draftIdRef.current = created._id;
        toast.success('Landing page saved to your themes');
      }
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Failed to save theme');
    } finally {
      setSaving(false);
    }
  }, [generated, savedThemeId, activeStoreId, createStoreCustomTheme, updateStoreCustomTheme]);

  /** Discard Theme — deletes any persisted draft and exits; nothing is saved. */
  const handleDiscard = useCallback(async () => {
    if (!generated) return;
    if (
      !window.confirm(
        'Discard this theme? Everything will be permanently deleted — this cannot be undone.'
      )
    )
      return;
    discardingRef.current = true;
    const id = savedThemeId || draftIdRef.current;
    if (id) {
      try {
        await deleteTheme(id);
      } catch (_) {
        /* best-effort */
      }
    }
    router.push('/client/themes');
  }, [generated, savedThemeId, deleteTheme, router]);

  /* ---------- generated: Wix-style editor ---------- */
  if (generated) {
    const sections = generated.blueprint.sections;
    const sel = selected !== null ? sections[selected] : null;
    const palette = paletteOf(generated.blueprint);
    const fonts = {
      heading: fontStack(generated.blueprint.typography?.heading, 'Georgia, serif'),
      body: fontStack(generated.blueprint.typography?.body, 'Inter, system-ui, sans-serif'),
    };
    /** Live view of the selected element (text + link/image attrs + inline styles). */
    let elInfo: {
      text: string;
      cls?: string;
      href?: string;
      src?: string;
      alt?: string;
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      fontSize?: string;
      align?: string;
      color?: string;
      fontFamily?: string;
      bg?: string;
      width?: string;
      height?: string;
      radius?: string;
      padding?: string;
    } | null = null;
    if (elSel && sel) {
      const { el } = findAiEl(sel, elSel.tag, elSel.ord);
      if (el) {
        const st = (el as HTMLElement).style || {};
        const w = parseInt(st.fontWeight || '', 10);
        elInfo = {
          text: el.tagName === 'IMG' ? '' : (el.textContent ?? ''),
          cls: el.getAttribute('class') ?? undefined,
          href: el.getAttribute('href') ?? undefined,
          src: el.getAttribute('src') ?? undefined,
          alt: el.getAttribute('alt') ?? undefined,
          bold: st.fontWeight === 'bold' || (!Number.isNaN(w) && w >= 600),
          italic: st.fontStyle === 'italic',
          underline: /underline/.test(`${st.textDecoration || ''} ${st.textDecorationLine || ''}`),
          fontSize: st.fontSize || '',
          align: st.textAlign || '',
          color: st.color || '',
          fontFamily: st.fontFamily || '',
          bg: st.backgroundColor || '',
          width: st.width || '',
          height: st.minHeight || st.height || '',
          radius: st.borderRadius || '',
          padding: st.padding || '',
        };
      }
    }
    return createPortal(
      <div className="fixed inset-0 z-[6200] flex flex-col bg-[#eef1f6]">
        {/* hover-highlight on editable elements inside the selected section (Wix behavior) */}
        <style>{`.ai-section-html,.ai-section-html *{animation:none!important;animation-play-state:paused!important}.ai-el-hover-on .ai-section-html :is(h1,h2,h3,h4,h5,h6,p,li,a,button,span,strong,em,b,i,u,label,blockquote,dt,dd,figcaption,small,img):hover{outline:1.5px dashed rgba(0,137,111,.85);outline-offset:2px}`}</style>
        {/* Inline text edit surface — a real textarea over the element (Wix-style). */}
        {elEditing && elRect ? (
          <textarea
            autoFocus
            value={elEditDraft}
            onChange={(e) => setElEditDraft(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                (e.target as HTMLTextAreaElement).blur();
              }
            }}
            onBlur={() => {
              if (elSel) {
                const d = elEditDraft;
                mutateElement(
                  elSel,
                  (el) => {
                    applyTextDraft(el, d);
                  },
                  `el-${elSel.sec}-${elSel.tag}-${elSel.ord}-text`
                );
              }
              setElEditing(false);
            }}
            className="fixed z-[9999] resize-none overflow-hidden rounded-sm border border-dashed border-[#00896F] bg-transparent p-0 outline-none"
            style={{
              left: elRect.left,
              top: elRect.top,
              width: elRect.width + 8,
              height: Math.max(elRect.height + 8, 30),
              ...(elEditStyle || {}),
            }}
          />
        ) : null}
        {/* ======= Wix top bar ======= */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-1.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (
                  savedThemeId ||
                  window.confirm(
                    'Leave the AI builder? Your generated site progress will be lost — it will be saved as a draft in Themes.'
                  )
                ) {
                  beaconDraft();
                  if (!savedThemeId) toast.success('Saved as draft in Themes');
                  if (fromEditRef.current) {
                    router.push('/client/themes');
                    return;
                  }
                  setGenerated(null);
                  setGenInputs(null);
                  setSavedThemeId(null);
                  draftIdRef.current = null;
                  setWizardKey((k) => k + 1);
                }
              }}
              title="Back"
              className="text-[14px] font-bold tracking-wide text-slate-900"
            >
              CODIIC
            </button>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00896F] text-[10px] font-bold text-white">
              {(generated.blueprint.businessName || generated.blueprint.themeName || 'S').trim().charAt(0).toUpperCase()}
            </span>
            <button
              type="button"
              title="Rename theme"
              onClick={() => {
                const name = window.prompt('Theme name', generated.blueprint.themeName || '');
                const trimmed = (name || '').trim();
                if (trimmed && trimmed !== generated.blueprint.themeName) {
                  commitBlueprint((bp) => {
                    bp.themeName = trimmed;
                  });
                }
              }}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[13px] text-slate-700 hover:bg-slate-50"
            >
              {generated.blueprint.themeName}
              <ChevronDownIcon className="h-3 w-3 text-slate-400" />
            </button>
            <a
              href="/client/dashboard"
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[13px] text-slate-500 hover:bg-slate-50"
            >
              My Business
              <ChevronDownIcon className="h-3 w-3 text-slate-400" />
            </a>
            <a
              href="/client/settings"
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[13px] text-slate-500 hover:bg-slate-50"
            >
              Brand
              <ChevronDownIcon className="h-3 w-3 text-slate-400" />
            </a>
          </div>
          <button
            type="button"
            onClick={() => setZoom((z) => (z === 1 ? 0.8 : z === 0.8 ? 0.67 : 1))}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[12.5px] text-slate-500 hover:bg-slate-50"
          >
            Fit ({Math.round(zoom * 100)}%)
            <ChevronDownIcon className="h-3 w-3 text-slate-400" />
          </button>
          <div className="flex items-center gap-1">
            <a
              href="/client/settings/domains"
              className="mr-1 rounded-md px-2 py-1 text-[13px] font-medium text-[#4a7dff] hover:bg-[#4a7dff]/10"
            >
              Upgrade
            </a>
            <button
              type="button"
              onClick={undo}
              disabled={!past.length}
              title="Undo"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 disabled:opacity-30"
            >
              <ArrowUturnLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!future.length}
              title="Redo"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 disabled:opacity-30"
            >
              <ArrowUturnRightIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              title={savedThemeId ? 'Published — autosaves as draft on close' : 'Draft autosaves on close'}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
            >
              <CloudIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLivePreview(true)}
              className="rounded-md px-2.5 py-1.5 text-[13px] text-slate-600 hover:bg-slate-50"
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => void handleDiscard()}
              title="Discard this theme — deletes any saved draft, nothing is kept"
              className="rounded-md bg-[#dc2626] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#b91c1c]"
            >
              Discard Theme
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              title={savedThemeId ? 'Save changes to the published theme' : 'Save this landing page to Themes'}
              className="rounded-md bg-[#00896F] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#00705c] disabled:opacity-50"
            >
              {saving ? 'Saving…' : savedThemeId ? 'Update' : 'Publish'}
            </button>
          </div>
        </div>

        {/* ======= Wix contextual toolbar ======= */}
        <div className="flex items-center gap-1.5 border-b border-slate-100 bg-white px-4 py-1.5">
          <button
            type="button"
            onClick={() => setAddSectionAt(sections.length)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <PlusIcon className="h-3.5 w-3.5" /> Add
          </button>
          {sel ? (
            <>
          <button
            type="button"
            onClick={() => {
              setAriaOpen(true);
              setTimeout(() => ariaInputRef.current?.focus(), 60);
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12.5px] text-slate-600 hover:bg-slate-50"
          >
            <SparklesIcon className="h-3.5 w-3.5 text-[#00896F]" /> Ask AI
          </button>
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {sel ? (
            elSel && elInfo ? (
              /* ======= element mode — Wix editing row: Edit Text · font · size · link · color · B I U ======= */
              <>
                <span className="shrink-0 rounded-md bg-[#00896F] px-2 py-0.5 text-[12px] font-semibold text-white">
                  {aiElLabel(elSel.tag)}
                </span>
                {isContainerTag(elSel.tag) ? (
                  /* container mode — Wix style controls: size · padding · radius · background */
                  <>
                    {(
                      [
                        { label: 'W', prop: 'width', val: elInfo.width },
                        { label: 'H', prop: 'min-height', val: elInfo.height },
                        { label: 'Pad', prop: 'padding', val: elInfo.padding },
                        { label: 'Rad', prop: 'border-radius', val: elInfo.radius },
                      ] as const
                    ).map((f) => (
                      <input
                        key={f.prop}
                        title={`${f.label} (px)`}
                        placeholder={f.label}
                        value={parseInt(f.val || '', 10) || ''}
                        onChange={(e) => {
                          const n = parseInt(e.target.value, 10);
                          setElementStyle(f.prop, Number.isNaN(n) || n < 0 ? '' : `${n}px`);
                        }}
                        type="number"
                        className="h-8 w-[60px] shrink-0 rounded-md border border-slate-200 px-2 text-[12.5px] outline-none focus:border-[#00896F]"
                      />
                    ))}
                    <label title="Background color" className="relative h-8 w-8 shrink-0 cursor-pointer rounded-md border border-slate-200 p-1.5 hover:bg-slate-50">
                      <span className="block h-full w-full rounded-full border border-slate-200" style={{ backgroundColor: elInfo.bg || 'transparent' }} />
                      <input
                        type="color"
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        onChange={(e) => setElementStyle('background-color', e.target.value)}
                      />
                    </label>
                  </>
                ) : elSel.tag !== 'img' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setElEditing(false);
                      setTimeout(() => setElEditing(true), 0);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium ${
                      elEditing ? 'bg-[#00896F]/10 text-[#00896F]' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <PencilSquareIcon className="h-4 w-4" /> Edit Text
                  </button>
                ) : null}
                {elSel.tag !== 'img' ? (
                  <>
                    <select
                      title="Font family"
                      value={elInfo.fontFamily || ''}
                      onChange={(e) => setElementStyle('font-family', e.target.value)}
                      className="h-8 w-[130px] shrink-0 truncate rounded-lg border border-slate-200 bg-white px-2 text-[12.5px] text-slate-700 outline-none focus:border-[#00896F]"
                    >
                      <option value="">Default font</option>
                      {AI_FONT_OPTIONS.map((f) => (
                        <option key={f.label} value={f.stack} style={{ fontFamily: f.stack }}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      title="Font size (px)"
                      placeholder="54"
                      value={parseInt(elInfo.fontSize || '', 10) || ''}
                      onChange={(e) => {
                        const n = parseInt(e.target.value, 10);
                        setElementStyle('font-size', Number.isNaN(n) || n <= 0 ? '' : `${n}px`);
                      }}
                      className="h-8 w-[58px] shrink-0 rounded-lg border border-slate-200 px-2 text-[13px] outline-none focus:border-[#00896F]"
                    />
                    {elSel.tag === 'a' ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 py-1">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 text-slate-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                        </svg>
                        <input
                          value={elInfo.href || ''}
                          onChange={(e) => setElementAttr('href', e.target.value)}
                          placeholder="Link"
                          className="w-28 bg-transparent text-[12.5px] outline-none"
                        />
                      </span>
                    ) : null}
                    {elSel.tag === 'a' && (isWhatsAppHref(elInfo.href) || /whatsapp/i.test(`${elInfo.cls || ''} ${elInfo.text || ''}`)) ? (
                      <button
                        type="button"
                        title="Edit WhatsApp number & message"
                        onClick={() => {
                          const p = parseWhatsAppHref(elInfo.href);
                          setWaPhone(p.phone);
                          setWaMessage(p.message || 'Hi! I would like to know more about your services');
                          setWaEditor({ mode: 'element' });
                        }}
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#25D366]/10 px-2.5 text-[12.5px] font-semibold text-[#128C7E] hover:bg-[#25D366]/20"
                      >
                        <ChatBubbleLeftRightIcon className="h-4 w-4" /> WhatsApp
                      </button>
                    ) : null}
                    <label title="Text color" className="relative h-8 w-8 shrink-0 cursor-pointer rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50">
                      <span className="block h-full w-full rounded-full border border-slate-200" style={{ backgroundColor: elInfo.color || '#334155' }} />
                      <input type="color" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={(e) => setElementStyle('color', e.target.value)} />
                    </label>
                    <button
                      type="button"
                      title="Bold"
                      onClick={() => setElementStyle('font-weight', elInfo.bold ? '' : 'bold')}
                      className={`h-8 w-8 shrink-0 rounded-lg text-[13px] font-bold ${elInfo.bold ? 'bg-[#00896F]/15 text-[#00896F]' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      title="Italic"
                      onClick={() => setElementStyle('font-style', elInfo.italic ? '' : 'italic')}
                      className={`h-8 w-8 shrink-0 rounded-lg text-[13px] italic ${elInfo.italic ? 'bg-[#00896F]/15 text-[#00896F]' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      I
                    </button>
                    <button
                      type="button"
                      title="Underline"
                      onClick={() => setElementStyle('text-decoration', elInfo.underline ? '' : 'underline')}
                      className={`h-8 w-8 shrink-0 rounded-lg text-[13px] underline ${elInfo.underline ? 'bg-[#00896F]/15 text-[#00896F]' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      U
                    </button>
                  </>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 py-1">
                    <input
                      value={elInfo.src || ''}
                      onChange={(e) => setElementAttr('src', e.target.value)}
                      placeholder="Image URL"
                      className="w-44 bg-transparent text-[12.5px] outline-none"
                    />
                  </span>
                )}
                <div className="mx-1 h-5 w-px shrink-0 bg-slate-200" />
                <button
                  type="button"
                  onClick={() => clearElSel()}
                  className="shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-[12px] text-slate-500 hover:bg-slate-50"
                >
                  Done
                </button>
              </>
            ) : (
              /* ======= section mode — Wix contextual tools ======= */
              <>
                <span className="shrink-0 rounded-md bg-[#00896F]/10 px-2 py-0.5 text-[12px] font-semibold text-[#00896F]">
                  {sectionLabel(sel)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAriaOpen(true);
                    setRefineMsg(`Change the layout of the ${sectionLabel(sel)} section`);
                    setTimeout(() => ariaInputRef.current?.focus(), 60);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[12.5px] text-slate-600 hover:bg-slate-50"
                >
                  <Square2StackIcon className="h-4 w-4 text-slate-400" /> Change Layout
                </button>
                {sel.id === 'whatsapp-button' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setWaPhone(String(sel.settings?.phone || ''));
                      setWaMessage(String(sel.settings?.message || ''));
                      setWaEditor({ mode: 'edit', idx: selected! });
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[12.5px] font-medium text-[#128C7E] hover:bg-[#25D366]/10"
                  >
                    <ChatBubbleLeftRightIcon className="h-4 w-4" /> Edit number
                  </button>
                ) : null}
                <label
                  title="Replace background color"
                  className="relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[12.5px] text-slate-600 hover:bg-slate-50"
                >
                  <span
                    className="h-4 w-4 rounded-full border border-slate-300"
                    style={{ backgroundColor: sel.settings?.bg_color || palette.bg }}
                  />
                  Replace Background
                  <input
                    type="color"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    value={sel.settings?.bg_color || '#ffffff'}
                    onChange={(e) => setSectionBg(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  title="Remove custom background"
                  onClick={() => setSectionBg('')}
                  className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-50"
                >
                  <EyeIcon className="h-4 w-4" />
                </button>
                <div className="mx-1 h-5 w-px shrink-0 bg-slate-200" />
                <button type="button" title="Move up" onClick={() => moveSection(selected!, -1)} className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-50">
                  <ArrowUpIcon className="h-4 w-4" />
                </button>
                <button type="button" title="Move down" onClick={() => moveSection(selected!, 1)} className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-50">
                  <ArrowDownIcon className="h-4 w-4" />
                </button>
                <button type="button" title="Duplicate" onClick={() => duplicateSection(selected!)} className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-50">
                  <Square2StackIcon className="h-4 w-4" />
                </button>
                <button type="button" title="Delete" onClick={() => removeSection(selected!)} className="shrink-0 rounded-md p-1 text-red-400 hover:bg-red-50">
                  <TrashIcon className="h-4 w-4" />
                </button>
                <span className="ml-1 shrink-0 text-[12px] italic text-slate-400">
                  click text or images inside the section to edit them
                </span>
              </>
            )
          ) : null}
          </div>
            </>
          ) : null}
          {/* Wix right side — AI panel label + controls */}
          <div className="ml-auto flex shrink-0 items-center gap-1 border-l border-slate-200 pl-3">
            <span className="text-[13px] font-semibold text-slate-800">Codiic AI</span>
            <button
              type="button"
              title="Preview"
              onClick={() => setLivePreview(true)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <EyeIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              title={ariaOpen ? 'Close AI panel' : 'Open AI panel'}
              onClick={() => setAriaOpen((v) => !v)}
              className={`rounded-lg p-1.5 hover:bg-slate-100 ${ariaOpen ? 'text-[#00896F]' : 'text-slate-500'}`}
            >
              <SparklesIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ======= main area ======= */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* left icon rail — thin light strip like Wix */}
          <div className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-slate-100 bg-[#f7f8fa] py-3">
            <button type="button" title="Site pages" onClick={() => setPagesOpen(true)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60 hover:text-slate-700">
              <DocumentIcon className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              title="Previous section"
              onClick={() => {
                const i = selected === null ? 0 : Math.max(0, selected - 1);
                setSelected(i);
                clearElSel();
                document.getElementById(`ai-sec-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60 hover:text-slate-700"
            >
              <ArrowUpIcon className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              title="Next section"
              onClick={() => {
                const i = selected === null ? 0 : Math.min(sections.length - 1, selected + 1);
                setSelected(i);
                clearElSel();
                document.getElementById(`ai-sec-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60 hover:text-slate-700"
            >
              <ArrowDownIcon className="h-[18px] w-[18px]" />
            </button>
            <button type="button" title="More" onClick={() => setAddSectionAt(sections.length)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60 hover:text-slate-700">
              <EllipsisHorizontalIcon className="h-[18px] w-[18px]" />
            </button>
            <div className="mt-auto flex flex-col items-center gap-1">
              <button type="button" title="Layers" onClick={() => setLayersOpen((v) => !v)} className={`rounded-md p-1.5 hover:bg-slate-200/60 hover:text-slate-700 ${layersOpen ? 'bg-slate-200/60 text-[#00896F]' : 'text-slate-500'}`}>
                <Square2StackIcon className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                title="Layout guides"
                onClick={() => setGuidesPanelOpen((v) => !v)}
                className={`rounded-md p-1.5 hover:bg-slate-200/60 hover:text-slate-700 ${guidesPanelOpen || guideMode !== 'none' ? 'bg-slate-200/60 text-[#00896F]' : 'text-slate-500'}`}
              >
                <Squares2X2Icon className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                title="Help"
                onClick={() => toast('Click any section to edit it. Use Ask AI to restyle with AI.', { duration: 4000 })}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
              >
                <QuestionMarkCircleIcon className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>

          {/* ======= Manage Layers panel — floating card like Wix ======= */}
          {layersOpen ? (
            <div className="absolute left-14 top-16 z-40 w-[300px] rounded-xl bg-white shadow-[0_8px_30px_rgba(15,23,42,0.18)] ring-1 ring-slate-200">
              <div className="flex items-center justify-between px-4 py-3">
                <p className="text-[15px] font-semibold text-slate-900">Manage Layers</p>
                <button type="button" onClick={() => { setLayersOpen(false); setLayerMenuIdx(null); }} className="rounded-full p-1 text-slate-400 hover:bg-slate-100">
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
              <ul className="max-h-[65vh] overflow-y-auto px-2 pb-2">
                {sections.map((sec, i) => (
                  <li key={i} className="relative">
                    <div
                      className={`group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition ${
                        selected === i ? 'bg-[#00896F]/5' : 'hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(i);
                          clearElSel();
                          setLayersOpen(false);
                          document.getElementById(`ai-sec-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <ChevronDownIcon className="h-3 w-3 -rotate-90 text-slate-300" />
                        <span
                          className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200"
                          style={{ backgroundColor: sec.settings?.bg_color || palette.bg }}
                        >
                          <span className="h-1.5 w-6 rounded-full" style={{ backgroundColor: palette.accent }} />
                        </span>
                        <span className={`truncate text-[13.5px] ${selected === i ? 'font-semibold text-[#00896F]' : 'font-medium text-slate-700'}`}>
                          {sectionLabel(sec)}
                        </span>
                      </button>
                      <button
                        type="button"
                        title="Section actions"
                        onClick={() => setLayerMenuIdx(layerMenuIdx === i ? null : i)}
                        className="rounded p-1 text-slate-300 opacity-0 transition hover:bg-slate-200/60 hover:text-slate-500 group-hover:opacity-100"
                      >
                        <EllipsisHorizontalIcon className="h-4 w-4" />
                      </button>
                    </div>
                    {layerMenuIdx === i ? (
                      <div className="absolute right-2 top-9 z-50 w-36 rounded-lg bg-white py-1 shadow-lg ring-1 ring-slate-200">
                        <button type="button" onClick={() => { setLayerMenuIdx(null); moveSection(i, -1); }} className="block w-full px-3 py-1.5 text-left text-[12.5px] text-slate-600 hover:bg-slate-50">Move up</button>
                        <button type="button" onClick={() => { setLayerMenuIdx(null); moveSection(i, 1); }} className="block w-full px-3 py-1.5 text-left text-[12.5px] text-slate-600 hover:bg-slate-50">Move down</button>
                        <button type="button" onClick={() => { setLayerMenuIdx(null); duplicateSection(i); }} className="block w-full px-3 py-1.5 text-left text-[12.5px] text-slate-600 hover:bg-slate-50">Duplicate</button>
                        <button type="button" onClick={() => { setLayerMenuIdx(null); removeSection(i); }} className="block w-full px-3 py-1.5 text-left text-[12.5px] text-red-500 hover:bg-red-50">Delete</button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* ======= Layout Guides panel — Wix's bottom-left popover ======= */}
          {guidesPanelOpen ? (
            <div className="absolute bottom-6 left-14 z-40 w-[280px] rounded-xl bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.18)] ring-1 ring-slate-200">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-semibold text-slate-900">Layout Guides</p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Help"
                    onClick={() => toast('Guides help you align elements — columns split the page, blocks add a grid, dots mark spacing.', { duration: 5000 })}
                    className="rounded-full p-1 text-slate-300 hover:bg-slate-100"
                  >
                    <QuestionMarkCircleIcon className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setGuidesPanelOpen(false)} className="rounded-full p-1 text-slate-400 hover:bg-slate-100">
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-[12px] leading-snug text-slate-500">
                Use layout guides to help you align and space elements on your page.
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {(
                  [
                    {
                      id: 'none',
                      label: 'None',
                      bg: 'linear-gradient(135deg, transparent 47%, #f87171 48%, #f87171 52%, transparent 53%), #f8fafc',
                    },
                    {
                      id: 'columns',
                      label: 'Columns',
                      bg: 'repeating-linear-gradient(90deg, #c7d2fe 0 6px, #eef2ff 6px 14px), #fff',
                    },
                    {
                      id: 'blocks',
                      label: 'Blocks',
                      bg: 'repeating-linear-gradient(90deg, #c7d2fe 0 1px, transparent 1px 12px), repeating-linear-gradient(0deg, #c7d2fe 0 1px, transparent 1px 12px), #eef2ff',
                    },
                    {
                      id: 'dots',
                      label: 'Dots',
                      bg: 'radial-gradient(circle, #818cf8 1.2px, transparent 1.2px) 0 0 / 9px 9px, #fff',
                    },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGuideMode(g.id)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className={`h-11 w-full rounded-md border-2 ${guideMode === g.id ? 'border-[#00896F]' : 'border-slate-200 hover:border-slate-300'}`}
                      style={{ background: g.bg }}
                    />
                    <span className={`text-[11px] ${guideMode === g.id ? 'font-semibold text-[#00896F]' : 'text-slate-500'}`}>
                      {g.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex rounded-lg border border-slate-200 p-0.5">
                <button
                  type="button"
                  onClick={() => setGuideAlways(true)}
                  className={`flex-1 rounded-md py-1.5 text-[12px] font-medium transition ${
                    guideAlways ? 'bg-slate-100 text-[#00896F]' : 'text-slate-400'
                  }`}
                >
                  Always
                </button>
                <button
                  type="button"
                  onClick={() => setGuideAlways(false)}
                  className={`flex-1 rounded-md py-1.5 text-[12px] font-medium transition ${
                    !guideAlways ? 'bg-slate-100 text-[#00896F]' : 'text-slate-400'
                  }`}
                >
                  On drag only
                </button>
              </div>
            </div>
          ) : null}

          {/* Site Pages drawer */}
          {pagesOpen ? (
            <div className="absolute left-11 top-0 z-30 flex h-full w-[300px] flex-col border-r border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-[14px] font-semibold text-slate-900">Site Pages ({(generated?.blueprint.pages?.length || 1) + sitePages.length})</p>
                <button type="button" onClick={() => setPagesOpen(false)} className="rounded p-1 text-slate-500 hover:bg-slate-100">
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Main pages</p>
                <ul className="mt-2 space-y-1">
                  {(generated?.blueprint.pages || []).map((pg, pi) => (
                    <li key={`${pg.handle}-${pi}`} className="group">
                      {renamingPage === pi ? (
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => { renamePage(pi, renameDraft); setRenamingPage(null); }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') { renamePage(pi, renameDraft); setRenamingPage(null); }
                            if (e.key === 'Escape') setRenamingPage(null);
                          }}
                          className="w-full rounded-lg border border-[#00896F] px-3 py-2 text-[13px] outline-none"
                        />
                      ) : (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => { switchPage(pi); setPagesOpen(false); }}
                          onKeyDown={(e) => { if (e.key === 'Enter') { switchPage(pi); setPagesOpen(false); } }}
                          className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] ${
                            pi === activePage ? 'bg-[#00896F]/10 font-semibold text-[#00896F]' : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">{pg.name}</span>
                          <span className="text-[10px] text-slate-400">{(pg.sections || []).length}</span>
                          <button
                            type="button"
                            title="Rename page"
                            onClick={(e) => { e.stopPropagation(); setRenamingPage(pi); setRenameDraft(pg.name); }}
                            className="hidden shrink-0 text-slate-400 hover:text-slate-700 group-hover:block"
                          >
                            <PencilSquareIcon className="h-3.5 w-3.5" />
                          </button>
                          {pi > 0 ? (
                            <button
                              type="button"
                              title="Delete page"
                              onClick={(e) => { e.stopPropagation(); deletePage(pi); }}
                              className="hidden shrink-0 text-slate-400 hover:text-red-600 group-hover:block"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-[12px] font-semibold uppercase tracking-wide text-slate-500">
                  Sections ({sections.length})
                </p>
                <ul className="mt-2 space-y-1">
                  {sections.map((sec, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => {
                          setPagesOpen(false);
                          setSelected(i);
                          document.getElementById(`ai-sec-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-slate-700 hover:bg-slate-100"
                      >
                        {i + 1}. {sectionLabel(sec)}
                      </button>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 text-[12px] font-semibold uppercase tracking-wide text-slate-500">
                  Store pages ({sitePages.length})
                </p>
                {sitePagesLoading ? (
                  <p className="mt-2 px-3 text-[12px] text-slate-400">Loading pages…</p>
                ) : sitePages.length === 0 ? (
                  <p className="mt-2 px-3 text-[12px] text-slate-400">No extra pages yet — add one below.</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {sitePages.map((p) => (
                      <li key={p._id}>
                        <a
                          href={`/client/online-store/pages/${p._id}`}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-100"
                        >
                          <span className="min-w-0 truncate">{p.title || p.pageTitle || p.urlHandle}</span>
                          <span className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${p.visibility === 'hidden' ? 'bg-slate-200 text-slate-500' : 'bg-emerald-50 text-emerald-700'}`}>
                            {p.visibility === 'hidden' ? 'Hidden' : 'Live'}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                <p className="mt-5 text-[12px] font-semibold uppercase tracking-wide text-slate-500">System pages</p>
                <ul className="mt-2 space-y-1">
                  <li className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-100">
                    <span>Shop</span>
                    <span className="text-[11px] text-slate-400">/collections/all</span>
                  </li>
                  <li className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-100">
                    <span>Booking</span>
                    {bookingAvail?.enabled && bookingAvail.slug ? (
                      <a href={`/book/${bookingAvail.slug}`} target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[#00896F] hover:underline">
                        Open ↗
                      </a>
                    ) : (
                      <button type="button" onClick={enableBooking} className="text-[11px] font-semibold text-[#00896F] hover:underline">
                        Enable
                      </button>
                    )}
                  </li>
                </ul>
              </div>
              <div className="space-y-2 border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={() => addPage()}
                  className="w-full rounded-full bg-[#00896F] py-2.5 text-[13px] font-semibold text-white hover:bg-[#00705c]"
                >
                  + Add Page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPagesOpen(false);
                    setAddSectionAt(sections.length);
                  }}
                  className="w-full rounded-full border border-[#00896F] py-2.5 text-[13px] font-semibold text-[#00896F] hover:bg-[#00896F]/5"
                >
                  + Add Section
                </button>
                <a
                  href="/client/online-store/pages"
                  className="block w-full rounded-full border border-slate-300 py-2.5 text-center text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Manage Pages
                </a>
              </div>
            </div>
          ) : null}

          {/* framed canvas — flat, no floating shadow */}
          <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
            {/* browser chrome bar */}
            <div className="flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-2">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </span>
              <button
                type="button"
                onClick={() => setPagesOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12px] font-medium text-slate-600 hover:bg-slate-100"
              >
                Page: {generated?.blueprint.pages?.[activePage]?.name || 'Home'} <ChevronDownIcon className="h-3 w-3" />
              </button>
              <a
                href="/client/settings/domains"
                className="text-[12px] text-slate-500 hover:text-[#00896F]"
              >
                <span className="rounded-full bg-[#00896F]/10 px-2 py-0.5 font-semibold text-[#00896F]">ⓘ</span>{' '}
                your-domain is available! <span className="font-medium underline">Connect Domain</span>
              </a>
              <div className="ml-auto flex items-center gap-1">
                <button
                  type="button"
                  title="Desktop"
                  onClick={() => setMobileView(false)}
                  className={`rounded p-1.5 ${!mobileView ? 'bg-[#00896F]/10 text-[#00896F]' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <ComputerDesktopIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Mobile"
                  onClick={() => setMobileView(true)}
                  className={`rounded p-1.5 ${mobileView ? 'bg-[#00896F]/10 text-[#00896F]' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <DevicePhoneMobileIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div ref={scrollHostRef} className="relative flex-1 overflow-y-auto bg-slate-100">
              {refining ? (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-[1px]">
                  <ArrowPathIcon className="h-6 w-6 animate-spin text-[#00896F]" />
                  <p className="text-[14px] font-medium text-slate-600">Updating your site…</p>
                </div>
              ) : null}
              <div
                className="origin-top transition-transform"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top center',
                  width: zoom !== 1 ? `${100 / zoom}%` : undefined,
                }}
              >
                <div className={`relative ${mobileView ? 'mx-auto max-w-[390px] shadow-xl' : ''}`}>
                  {guideMode !== 'none' && (guideAlways || draggingEl) ? (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 z-[25]"
                      style={{
                        backgroundImage:
                          guideMode === 'columns'
                            ? 'repeating-linear-gradient(90deg, rgba(0,137,111,0.10) 0 calc(100% / 12 - 1px), rgba(0,137,111,0.55) calc(100% / 12 - 1px) calc(100% / 12))'
                            : guideMode === 'blocks'
                              ? 'repeating-linear-gradient(90deg, rgba(0,137,111,0.35) 0 1px, transparent 1px 64px), repeating-linear-gradient(0deg, rgba(0,137,111,0.35) 0 1px, transparent 1px 64px)'
                              : 'radial-gradient(circle, rgba(0,137,111,0.5) 1.5px, transparent 1.5px)',
                        backgroundSize: guideMode === 'dots' ? '28px 28px' : undefined,
                      }}
                    />
                  ) : null}
                  <GeneratedLandingPage
                    blueprint={generated.blueprint}
                    selected={selected}
                    mobile={mobileView}
                    onSelect={handleSectionSelect}
                    onAddSectionAt={setAddSectionAt}
                    onPickLeadForm={(secIdx) => openFormPicker({ mode: 'edit', idx: secIdx })}
                    onElementSelect={(sec, tag, ord) => {
                      setSelected(sec);
                      setElSel({ sec, tag, ord });
                      setElEditing(false);
                    }}
                    onSectionOp={(i, op) => {
                      if (op === 'up') moveSection(i, -1);
                      else if (op === 'down') moveSection(i, 1);
                      else if (op === 'dup') duplicateSection(i);
                      else if (op === 'del') removeSection(i);
                      else {
                        setAriaOpen(true);
                        setRefineMsg(`Improve the ${sectionLabel(sections[i])} section`);
                        setTimeout(() => ariaInputRef.current?.focus(), 60);
                      }
                    }}
                    onSectionResize={(i, minH) => {
                      commitBlueprint((bp) => {
                        const sec = bp.sections[i];
                        sec.settings = { ...sec.settings, min_h: `${minH}px` };
                        if (sec.html) {
                          const doc = new DOMParser().parseFromString(`<div>${sec.html}</div>`, 'text/html');
                          const rootEl = doc.body.firstElementChild?.firstElementChild as HTMLElement | null;
                          if (rootEl) {
                            rootEl.style.minHeight = `${minH}px`;
                            sec.html = doc.body.firstElementChild!.innerHTML;
                          }
                        }
                      });
                    }}
                  />
                </div>
              </div>
            </div>

            {/* ======= Wix element chrome — tag chip, floating quick bar, alignment guides ======= */}
            {elSel && elInfo && elRect && !livePreview ? (
              <>
                {/* element tag chip — "Text ✕" at the element's top-left (viewport-fixed, follows scroll) */}
                <span
                  className="fixed z-[70] inline-flex items-center gap-1 rounded-md bg-[#00896F] px-2 py-0.5 text-[11px] font-semibold text-white shadow-md"
                  style={{ left: elRect.left, top: Math.max(elRect.top - 26, 4) }}
                >
                  {aiElLabel(elSel.tag)}
                  {elEditing ? <span className="font-normal opacity-80">· editing</span> : null}
                  <button
                    type="button"
                    aria-label="Deselect"
                    onClick={() => { clearElSel(); setElEditing(false); }}
                    className="rounded p-0.5 hover:bg-white/20"
                  >
                    <XMarkIcon className="h-3 w-3" />
                  </button>
                </span>
                {/* edge handles — drag to resize like Wix (sides → size) */}
                {(
                  [
                    { pos: { left: elRect.left + elRect.width / 2 - 4, top: elRect.top - 4 }, axis: 'y', sign: -1, cursor: 'ns-resize' },
                    { pos: { left: elRect.left + elRect.width / 2 - 4, top: elRect.bottom - 4 }, axis: 'y', sign: 1, cursor: 'ns-resize' },
                    { pos: { left: elRect.left - 4, top: elRect.top + elRect.height / 2 - 4 }, axis: 'x', sign: -1, cursor: 'ew-resize' },
                    { pos: { left: elRect.right - 4, top: elRect.top + elRect.height / 2 - 4 }, axis: 'x', sign: 1, cursor: 'ew-resize' },
                  ] as const
                ).map((h, hi) => (
                  <span
                    key={hi}
                    className="fixed z-[71] h-2 w-2 rounded-sm border border-[#00896F] bg-white shadow-sm"
                    style={{ ...h.pos, cursor: h.cursor, touchAction: 'none' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      const node = liveElNode();
                      if (!node || !elSel) return;
                      const start = h.axis === 'x' ? e.clientX : e.clientY;
                      const baseSize = parseFloat(getComputedStyle(node).fontSize) || 16;
                      const baseW = node.getBoundingClientRect().width / (zoom || 1);
                      const baseH = node.getBoundingClientRect().height / (zoom || 1);
                      const sel = elSel;
                      const container = isContainerTag(sel.tag);
                      const move = (ev: PointerEvent) => {
                        const d = (((h.axis === 'x' ? ev.clientX : ev.clientY) - start) * h.sign) / (zoom || 1);
                        if (sel.tag === 'img' || container) {
                          if (h.axis === 'x') node.style.width = `${Math.max(40, Math.round(baseW + d))}px`;
                          else node.style.minHeight = `${Math.max(20, Math.round(baseH + d))}px`;
                          if (sel.tag === 'img') node.style.height = 'auto';
                        } else {
                          node.style.fontSize = `${Math.max(9, Math.round(baseSize + d / 4))}px`;
                        }
                      };
                      const up = () => {
                        window.removeEventListener('pointermove', move);
                        window.removeEventListener('pointerup', up);
                        const final = sel.tag === 'img' || container ? node.style.width : node.style.fontSize;
                        const finalH = node.style.minHeight;
                        mutateElement(sel, (el) => {
                          const s = (el as HTMLElement).style;
                          if (sel.tag === 'img' || container) {
                            if (h.axis === 'x') s.width = final;
                            else s.minHeight = finalH;
                            if (sel.tag === 'img') s.height = 'auto';
                          } else {
                            s.fontSize = final;
                          }
                        });
                      };
                      window.addEventListener('pointermove', move);
                      window.addEventListener('pointerup', up);
                    }}
                  />
                ))}
                {/* floating quick-actions pill — sits below the element like Wix */}
                <div
                  className="fixed z-[70] flex items-center gap-0.5"
                  style={{
                    left: Math.max(elRect.left, 8),
                    top:
                      elRect.bottom + 34 + 40 < window.innerHeight
                        ? elRect.bottom + 8
                        : Math.max(elRect.top - 70, 4),
                  }}
                >
                  <div className="inline-flex items-center gap-0.5 rounded-lg bg-white p-1 shadow-lg ring-1 ring-slate-200">
                    {elSel.tag !== 'img' && !isContainerTag(elSel.tag) ? (
                      <button
                        type="button"
                        title="Edit text inline"
                        onClick={() => {
                      setElEditing(false);
                      setTimeout(() => setElEditing(true), 0);
                    }}
                        className={`rounded p-1.5 ${elEditing ? 'bg-[#00896F]/15 text-[#00896F]' : 'text-slate-600 hover:bg-slate-100'}`}
                      >
                        <span className="text-[13px] font-bold">T</span>
                      </button>
                    ) : null}
                    {elSel.tag !== 'img' && !isContainerTag(elSel.tag) ? (
                      <>
                        <button
                          type="button"
                          title="Bold"
                          onClick={() => setElementStyle('font-weight', elInfo.bold ? '' : 'bold')}
                          className={`rounded p-1.5 text-[13px] font-bold ${elInfo.bold ? 'bg-[#00896F]/15 text-[#00896F]' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          title="Italic"
                          onClick={() => setElementStyle('font-style', elInfo.italic ? '' : 'italic')}
                          className={`rounded p-1.5 text-[13px] italic ${elInfo.italic ? 'bg-[#00896F]/15 text-[#00896F]' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                          I
                        </button>
                      </>
                    ) : null}
                    {elSel.tag === 'a' ? (
                      <span title="Edit the link URL in the top bar" className="rounded p-1.5 text-[#00896F]">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                        </svg>
                      </span>
                    ) : null}
                    <button type="button" title="Move up" onClick={() => moveElement(-1)} className="rounded p-1.5 text-slate-600 hover:bg-slate-100">
                      <ArrowUpIcon className="h-4 w-4" />
                    </button>
                    <button type="button" title="Move down" onClick={() => moveElement(1)} className="rounded p-1.5 text-slate-600 hover:bg-slate-100">
                      <ArrowDownIcon className="h-4 w-4" />
                    </button>
                    <button type="button" title="Duplicate" onClick={duplicateElement} className="rounded p-1.5 text-slate-600 hover:bg-slate-100">
                      <Square2StackIcon className="h-4 w-4" />
                    </button>
                    <button type="button" title="Delete" onClick={removeElement} className="rounded p-1.5 text-red-500 hover:bg-red-50">
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAriaOpen(true);
                      setRefineMsg(`Improve this ${aiElLabel(elSel.tag).toLowerCase()} — "${(elInfo.text || '').slice(0, 40)}"`);
                      setTimeout(() => ariaInputRef.current?.focus(), 60);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 shadow-lg ring-1 ring-slate-200 hover:text-[#00896F]"
                  >
                    <SparklesIcon className="h-3.5 w-3.5 text-[#00896F]" /> Ask AI
                  </button>
                </div>
                {/* alignment guides — green lines + snap while dragging */}
                {guides.v !== null ? (
                  <div className="pointer-events-none fixed bottom-0 top-0 z-[69] w-px bg-[#00896F]" style={{ left: guides.v }} />
                ) : null}
                {guides.h !== null ? (
                  <div className="pointer-events-none fixed left-0 right-0 z-[69] h-px bg-[#00896F]" style={{ top: guides.h }} />
                ) : null}
              </>
            ) : null}

            </div>
          </div>

          {/* ======= right Aria-style panel ======= */}
          {ariaOpen && !livePreview ? (
            <aside
              className={`relative flex shrink-0 flex-col border-l border-slate-200 bg-white ${ariaResizing ? 'select-none' : ''}`}
              style={{ width: ariaWidth }}
            >
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize AI panel"
                title="Drag to resize"
                onMouseDown={startAriaResize}
                onDoubleClick={() => setAriaWidth(360)}
                className={`absolute -left-[3px] top-0 z-30 h-full w-[6px] cursor-col-resize transition-colors ${ariaResizing ? 'bg-[#00896F]/50' : 'bg-transparent hover:bg-[#00896F]/40'}`}
              />
              {ariaResizing ? <div className="fixed inset-0 z-[29] cursor-col-resize" /> : null}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                <p className="text-[14px] font-semibold text-slate-900">Codiic AI</p>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    title="New chat"
                    onClick={() => setRefineMsg('')}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Preview"
                    onClick={() => setLivePreview(true)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setAriaOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {/* avatar + greeting */}
                <div className="mt-2 flex justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1e1e1e]">
                    <SparklesIcon className="h-5 w-5 text-[#7fd7c3]" />
                  </span>
                </div>
                <p className="mt-4 text-center text-[17px] font-semibold text-[#4a7dff]">
                  Hello {generated.blueprint.businessName?.split(' ')[0] || 'there'}
                </p>
                <p className="mt-1 text-center text-[14px] text-slate-600">
                  What can I help you with?
                </p>

                {/* action chips — Wix 2x2 grid */}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={refining}
                    onClick={() => void regenerate('Regenerate the site design with a fresh polished look')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:border-[#00896F] hover:text-[#00896F] disabled:opacity-50"
                  >
                    <ArrowPathIcon className="h-4 w-4" /> Generate
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddSectionAt(sections.length)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:border-[#00896F] hover:text-[#00896F]"
                  >
                    <PlusIcon className="h-4 w-4" /> Add
                  </button>
                  <button
                    type="button"
                    disabled={refining}
                    onClick={() => void refine('Improve the visual design — colors, spacing and typography')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:border-[#00896F] hover:text-[#00896F] disabled:opacity-50"
                  >
                    <SparklesIcon className="h-4 w-4" /> Design
                  </button>
                  <button
                    type="button"
                    onClick={() => toast('Click a section to edit it · click text inside to edit elements · ask me to change anything.', { duration: 5000 })}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:border-[#00896F] hover:text-[#00896F]"
                  >
                    <QuestionMarkCircleIcon className="h-4 w-4" /> How to?
                  </button>
                </div>

                {/* selected-section context chip — like Wix's "Hero" tag */}
                <div className="mt-6">
                  {sel ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-medium text-slate-700">
                      {elSel ? aiElLabel(elSel.tag) : sectionLabel(sel)}
                      <button
                        type="button"
                        onClick={() => (elSel ? clearElSel() : setSelected(null))}
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  ) : null}
                </div>

                <p className="mt-4 text-[14px] font-semibold text-slate-900">
                  What&apos;s next for your site?
                </p>
                {savedThemeId ? (
                  <button
                    type="button"
                    onClick={() => router.push('/client/themes')}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00896F] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#00705c]"
                  >
                    Open Themes →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    disabled={saving}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00896F] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#00705c] disabled:opacity-50"
                  >
                    {saving ? 'Publishing…' : 'Next Step →'}
                  </button>
                )}
                <a
                  href="/client/settings/domains"
                  className="mt-3 block rounded-xl border border-slate-200 p-4 transition hover:border-[#00896F] hover:bg-[#00896F]/5"
                >
                  <p className="text-[14px] font-semibold text-slate-900">Connect a Domain</p>
                  <p className="mt-1 text-[12px] leading-snug text-slate-500">
                    Get a more professional look with your own branded domain.
                  </p>
                </a>

                <p className="mt-6 text-[13px] font-medium text-slate-500">
                  Continue editing your site:
                </p>
                <ul className="mt-2 space-y-2.5 text-[13px]">
                  <li>
                    <button
                      type="button"
                      onClick={() => setLivePreview(true)}
                      className="inline-flex items-center gap-2 font-medium text-[#00896F] hover:underline"
                    >
                      <span aria-hidden>👁</span> Preview how your site will look live
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      disabled={refining}
                      onClick={() => void regenerate()}
                      className="inline-flex items-center gap-2 font-medium text-[#00896F] hover:underline disabled:opacity-50"
                    >
                      <span aria-hidden>↻</span> Regenerate site
                    </button>
                  </li>
                </ul>
              </div>

              {/* pinned input bar — like Wix Aria's bottom chat composer */}
              <div className="border-t border-slate-100 p-4">
                <div className="mb-3 flex items-center gap-1 rounded-full bg-slate-100 p-1">
                  {(['type', 'suggestions'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setAriaTab(tab)}
                      className={`flex-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold capitalize transition ${
                        ariaTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                {ariaTab === 'suggestions' ? (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {[
                      'Make the design more modern',
                      'Rewrite the hero headline to be bolder',
                      'Add a testimonials section',
                      'Add a pricing section',
                      'Use a warmer color palette',
                      'Add a FAQ section',
                      'Make the copy shorter and punchier',
                    ].map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        disabled={refining}
                        onClick={() => void refine(sug)}
                        className="rounded-full border border-[#00896F]/30 bg-[#00896F]/5 px-3 py-1.5 text-[12px] font-medium text-[#00896F] transition hover:bg-[#00896F]/15 disabled:opacity-50"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                ) : null}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const msg = refineMsg.trim();
                    if (!msg || refining) return;
                    setRefineMsg('');
                    void refine(msg);
                  }}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-[#00896F]/40"
                >
                  <button
                    type="button"
                    title="Add section"
                    onClick={() => setAddSectionAt(sections.length)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                  <input
                    ref={ariaInputRef}
                    value={refineMsg}
                    onChange={(e) => setRefineMsg(e.target.value)}
                    placeholder="Ask me to change anything…"
                    disabled={refining}
                    className="flex-1 bg-transparent py-1 text-[14px] text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={refining || !refineMsg.trim()}
                    aria-label="Send"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00896F] text-white transition hover:bg-[#00705c] disabled:opacity-40"
                  >
                    <SparklesIcon className="h-4 w-4" />
                  </button>
                </form>
                <p className="mt-2 text-center text-[11px] leading-snug text-slate-400">
                  AI can make mistakes. Always double-check the results.
                </p>
              </div>
            </aside>
          ) : null}

          {/* add-section modal */}
          {addSectionAt !== null ? (
            <div
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-6"
              onClick={() => setAddSectionAt(null)}
            >
              <div
                className="max-h-[80vh] w-[420px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-slate-900">Add a section</p>
                  <button type="button" onClick={() => setAddSectionAt(null)} className="rounded p-1 text-slate-400 hover:bg-slate-100">
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {AI_SECTION_TYPES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => addSection(addSectionAt, opt.id)}
                      className="rounded-xl border border-slate-200 px-3 py-3 text-left text-[13px] font-medium text-slate-700 transition hover:border-[#00896F] hover:bg-[#00896F]/5"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* whatsapp-button config modal */}
          {waEditor ? (
            <div
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-6"
              onClick={() => setWaEditor(null)}
            >
              <div
                className="w-[380px] rounded-2xl bg-white p-5 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366]">
                      <ChatBubbleLeftRightIcon className="h-4 w-4 text-white" />
                    </span>
                    WhatsApp button
                  </p>
                  <button type="button" onClick={() => setWaEditor(null)} className="rounded p-1 text-slate-400 hover:bg-slate-100">
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1.5 text-[12px] leading-snug text-slate-500">
                  Adds a floating chat button at the bottom-right of your page. Visitors tap it
                  to open a WhatsApp chat with this number.
                </p>
                <label className="mt-4 block text-[12px] font-medium text-slate-600">
                  WhatsApp number (with country code)
                  <input
                    type="tel"
                    value={waPhone}
                    onChange={(e) => setWaPhone(e.target.value)}
                    placeholder="919876543210"
                    autoFocus
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-[#25D366] focus:ring-1 focus:ring-[#25D366]/40"
                  />
                </label>
                <label className="mt-3 block text-[12px] font-medium text-slate-600">
                  Prefilled message (optional)
                  <input
                    type="text"
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    placeholder="Hi! I would like to know more about your services"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-[#25D366] focus:ring-1 focus:ring-[#25D366]/40"
                  />
                </label>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setWaEditor(null)}
                    className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveWhatsApp}
                    className="rounded-lg bg-[#25D366] px-4 py-2 text-[13px] font-semibold text-white shadow hover:bg-[#1ebe5b]"
                  >
                    {waEditor.mode === 'add' ? 'Add button' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* lead-gen form picker modal */}
          {formPicker ? (
            <div
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-6"
              onClick={() => setFormPicker(null)}
            >
              <div
                className="max-h-[80vh] w-[420px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-slate-900">Choose a form</p>
                  <button type="button" onClick={() => setFormPicker(null)} className="rounded p-1 text-slate-400 hover:bg-slate-100">
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1.5 text-[12px] leading-snug text-slate-500">
                  Renders one of your Lead Gen Forms on this page — submissions land in that
                  form&apos;s responses.
                </p>
                <div className="mt-4 space-y-2">
                  {leadForms === null ? (
                    <p className="py-6 text-center text-[13px] text-slate-400">Loading your forms…</p>
                  ) : leadFormsErr ? (
                    <p className="rounded-xl border border-slate-200 px-4 py-5 text-center text-[12.5px] text-slate-500">
                      {leadFormsErr}
                    </p>
                  ) : leadForms.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
                      <p className="text-[13px] text-slate-500">No forms yet</p>
                      <p className="mt-1 text-[12px] text-slate-400">
                        Create one under Leads &amp; Commerce → Lead Gen Forms, then come back.
                      </p>
                    </div>
                  ) : (
                    leadForms.map((f) => (
                      <button
                        key={f._id}
                        type="button"
                        onClick={() => pickLeadForm(f)}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-[#00896F] hover:bg-[#00896F]/5"
                      >
                        <p className="text-[13.5px] font-medium text-slate-800">{f.name}</p>
                        <p className="mt-0.5 text-[11.5px] text-slate-400">
                          {(f.fields || []).length} fields
                          {typeof f.submissionCount === 'number' ? ` · ${f.submissionCount} responses` : ''}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
        {/* ======= live preview overlay (Wix Preview mode) ======= */}
        {livePreview ? (
          <div className="absolute inset-0 z-[80] flex flex-col bg-white">
            <div className="flex items-center justify-between bg-[#1e1e1e] px-4 py-2 text-white">
              <span className="text-[13px] text-white/70">
                Previewing — <span className="font-semibold text-white">{generated.blueprint.themeName}</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Desktop preview"
                  onClick={() => setMobileView(false)}
                  className={`rounded p-1.5 ${!mobileView ? 'bg-[#00896F]/25 text-[#7fd7c3]' : 'text-white/60 hover:bg-white/10'}`}
                >
                  <ComputerDesktopIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Mobile preview"
                  onClick={() => setMobileView(true)}
                  className={`rounded p-1.5 ${mobileView ? 'bg-[#00896F]/25 text-[#7fd7c3]' : 'text-white/60 hover:bg-white/10'}`}
                >
                  <DevicePhoneMobileIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLivePreview(false)}
                  className="ml-2 rounded-full bg-[#00896F] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#00705c]"
                >
                  Exit preview
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-white">
              <div className={mobileView ? 'mx-auto max-w-[390px] shadow-xl' : ''}>
                {sections.map((sec, i) => (
                  <SectionBlock key={`${sec.id}-${i}`} section={sec} palette={palette} fonts={fonts} mobile={mobileView} />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>,
      document.body
    );
  }

  /* ---------- wizard ---------- */
  if (editLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <ArrowPathIcon className="h-7 w-7 animate-spin text-[#00896F]" aria-hidden />
        <p className="text-sm text-slate-500">Opening your AI theme…</p>
      </div>
    );
  }

  /* ---------- imported-theme prompt screen ----------
     Edit/upload lands here first — the theme is loaded; the user describes
     what Codic AI should change (or skips straight into the editor). */
  if (pendingImport) {
    const openEditor = () => {
      const { bp } = pendingImport;
      const msg = importPrompt.trim();
      setPendingImport(null);
      setImportPrompt('');
      openImportedBlueprint(bp);
      if (msg) void refine(msg, bp);
    };
    return (
      <div className="flex min-h-screen flex-col bg-[#f7f8f6]">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push('/client/themes')}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-900"
            >
              <span aria-hidden>←</span> Back
            </button>
            <span className="text-[17px] font-bold tracking-tight text-slate-900">CODIIC</span>
          </div>
          <button
            type="button"
            onClick={() => router.push('/client/themes')}
            className="text-[13px] text-slate-500 hover:text-slate-900"
          >
            Exit to Themes
          </button>
        </div>
        <div className="mx-auto w-full max-w-[760px] px-6 pb-10 pt-10">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white">
              <SparklesIcon className="h-4 w-4" />
            </span>
            <h1 className="text-[22px] font-medium tracking-tight text-slate-900">
              Your theme is loaded.{' '}
              <span className="text-[#00896F]">Tell me what to change — I&apos;ll edit it in place.</span>
            </h1>
          </div>
          <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <textarea
              value={importPrompt}
              onChange={(e) => setImportPrompt(e.target.value)}
              rows={4}
              autoFocus
              placeholder="Describe the changes you want — e.g. “make the hero modern”, “use a warmer color palette”, “add a testimonials section”…"
              className="w-full resize-y rounded-lg border border-slate-200 p-4 text-[15px] leading-relaxed text-slate-800 outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/20"
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#00896F]/30 bg-[#00896F]/5 px-3.5 py-1.5 text-[13px] font-medium text-[#00896F]">
                <DocumentIcon className="h-4 w-4" />
                {pendingImport.name}
                <span className="text-[#00896F]/60">· theme</span>
              </span>
              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-2 rounded-full bg-[#00896F] px-6 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c]"
              >
                {importPrompt.trim() ? 'Apply & Open Editor' : 'Open Editor'} <span aria-hidden>↑</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const { bp } = pendingImport;
              setPendingImport(null);
              setImportPrompt('');
              openImportedBlueprint(bp);
            }}
            className="mt-3 text-[13px] font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
          >
            Skip — I&apos;ll edit it myself
          </button>
          <p className="mt-4 text-[11px] text-slate-400">
            AI can make mistakes. Always double-check the results.
          </p>
        </div>
      </div>
    );
  }

  return <AiThemeWizard key={wizardKey} onDone={handleDone} onUploadTheme={handleUploadTheme} />;
}

/** Read-only render of a saved AI blueprint — used by the themes page Preview modal. */
export function BlueprintPreview({
  blueprint,
  mobile = false,
}: {
  blueprint: AiThemeBlueprint;
  mobile?: boolean;
}) {
  const palette = paletteOf(blueprint);
  const fonts = {
    heading: fontStack(blueprint.typography?.heading, 'Georgia, serif'),
    body: fontStack(blueprint.typography?.body, 'Inter, system-ui, sans-serif'),
  };
  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('ai-toolbar-fonts')) return;
    const link = document.createElement('link');
    link.id = 'ai-toolbar-fonts';
    link.rel = 'stylesheet';
    link.href = AI_GOOGLE_FONTS_URL;
    document.head.appendChild(link);
  }, []);
  return (
    <div className={mobile ? 'mx-auto max-w-[390px] shadow-xl' : ''}>
      {(blueprint.sections || []).map((sec, i) => (
        <SectionBlock key={`${sec.id}-${i}`} section={sec} palette={palette} fonts={fonts} mobile={mobile} />
      ))}
    </div>
  );
}

export default AiLandingPageBuilder;
