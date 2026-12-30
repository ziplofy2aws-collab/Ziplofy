import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { useRef } from 'react';
import { useStorefront } from '../contexts/store.context';
import { useAiFormCapture } from './ai-form-capture';

/**
 * Storefront renderer for AI Landing Page Builder themes.
 * themeConfig = { aiGenerated: true, aiBlueprint: { themeName, palette, typography, sections } }
 * Each section's `html` (inline-styled markup produced by the model) is rendered verbatim.
 */

type AiSection = {
  id: string;
  label?: string;
  settings: Record<string, string>;
  items?: Record<string, string>[];
  html?: string;
};

type AiBlueprintPage = {
  name?: string;
  handle?: string;
  sections?: AiSection[];
};

type AiBlueprint = {
  themeName?: string;
  businessName?: string;
  tagline?: string;
  palette?: string[];
  typography?: { heading?: string; body?: string };
  sections?: AiSection[];
  /** Multi-page site — each page renders at /pages/:handle ('home' at /). */
  pages?: AiBlueprintPage[];
};

const sanitize = (html: string) =>
  String(html || '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');

/**
 * Responsive safety net appended at render-time: fluid grids, wrapping flex
 * rows, capped pixel widths, clamped display type — for generated markup that
 * shipped without breakpoints. Render-only, never persisted.
 */
const responsivePatch = (html: string): string => {
  const cls = /class="(ai-[\w-]+)"/.exec(html)?.[1] || 'ai-section';
  const p = `.${cls}`;
  return (
    html +
    `<style>@media (max-width:1024px){${p} [style*="display:grid"],${p} [style*="display: grid"]{grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))!important}}` +
    `@media (max-width:820px){${p} [style*="display:grid"],${p} [style*="display: grid"]{grid-template-columns:1fr!important}${p} [style*="flex-direction:row"],${p} [style*="flex-direction: row"]{flex-direction:column!important}${p} [style*="display:flex"],${p} [style*="display: flex"]{flex-wrap:wrap!important}${p} [style*="min-width"]{min-width:0!important}${p} [style*="width:"]{max-width:100%!important}}` +
    `@media (max-width:560px){${p} [style*="font-size:3"],${p} [style*="font-size: 3"],${p} [style*="font-size:4"],${p} [style*="font-size: 4"],${p} [style*="font-size:5"],${p} [style*="font-size: 5"],${p} [style*="font-size:6"],${p} [style*="font-size: 6"],${p} [style*="font-size:7"],${p} [style*="font-size: 7"],${p} [style*="font-size:8"],${p} [style*="font-size: 8"]{font-size:clamp(24px,7vw,38px)!important}}</style>`
  );
};

const FONT_STACKS: Record<string, string> = {
  serif: 'Georgia, "Times New Roman", serif',
  inter: 'Inter, system-ui, -apple-system, sans-serif',
  poppins: 'Poppins, system-ui, sans-serif',
  montserrat: 'Montserrat, system-ui, sans-serif',
  roboto: 'Roboto, system-ui, sans-serif',
  'playfair display': '"Playfair Display", Georgia, serif',
  'open sans': '"Open Sans", system-ui, sans-serif',
  lato: 'Lato, system-ui, sans-serif',
};

const fontStack = (key: string | undefined, fallback: string) =>
  FONT_STACKS[String(key || '').toLowerCase()] ?? fallback;

/* Google Fonts available to AI-theme elements (matches the editor toolbar list). */
const AI_GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?' +
  [
    'Inter', 'Instrument Sans', 'Outfit', 'Poppins', 'Montserrat', 'DM Sans', 'Work Sans',
    'Manrope', 'Plus Jakarta Sans', 'Nunito', 'Open Sans', 'Lato', 'Raleway', 'Rubik',
    'Quicksand', 'Space Grotesk', 'Sora', 'Archivo', 'Playfair Display', 'Fraunces',
    'Merriweather', 'Lora', 'Cormorant Garamond', 'Libre Baskerville', 'DM Serif Display',
    'Bebas Neue', 'Oswald', 'Dancing Script', 'Space Mono', 'JetBrains Mono',
  ].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700;800`).join('&') +
  '&display=swap';

const pick = (s: Record<string, string>, ...keys: string[]) => {
  for (const k of keys) {
    const v = s[k];
    if (typeof v === 'string' && v.trim()) return v;
  }
  return '';
};

/** Fallback for blueprint sections that carry no html (manually added / draft). */
function StructuredFallback({ s, accent, text, headingFont, bodyFont }: {
  s: AiSection; accent: string; text: string; headingFont: string; bodyFont: string;
}) {
  const st = s.settings || {};
  const heading = pick(st, 'heading', 'title');
  const sub = pick(st, 'subheading', 'subtitle');
  const body = pick(st, 'text', 'description', 'quote', 'content');
  const btn = pick(st, 'button_label', 'button_text');
  const img = pick(st, 'image', 'image_url', 'background_image_url');
  return (
    <section style={{ padding: '72px 24px', fontFamily: bodyFont, color: text, textAlign: 'center' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        {img ? <img src={img} alt="" style={{ width: '100%', borderRadius: 12, marginBottom: 24, objectFit: 'cover' }} /> : null}
        {heading ? <h2 style={{ fontFamily: headingFont, fontSize: 32, margin: '0 0 12px' }}>{heading}</h2> : null}
        {sub ? <p style={{ fontSize: 18, opacity: 0.8, margin: '0 0 8px' }}>{sub}</p> : null}
        {body ? <p style={{ fontSize: 15, lineHeight: 1.7, opacity: 0.8, margin: '0 0 16px' }}>{body}</p> : null}
        {btn ? (
          <a
            href={pick(st, 'button_url') || '#'}
            style={{ display: 'inline-block', background: accent, color: '#fff', padding: '12px 28px', borderRadius: 999, fontWeight: 600, fontSize: 15, textDecoration: 'none' }}
          >
            {btn}
          </a>
        ) : null}
      </div>
    </section>
  );
}

export function AiGeneratedStorefront() {
  const { themeConfig, storeFrontMeta } = useStorefront();
  const bp = (themeConfig?.aiBlueprint || null) as AiBlueprint | null;
  const fallbackSections = Array.isArray(bp?.sections) ? bp!.sections! : [];
  // Multi-page site: pages[0] = Home at '/', others at /pages/:handle.
  // Legacy single-page blueprints (no pages[]) fall through to `sections`.
  const pages: AiBlueprintPage[] =
    Array.isArray(bp?.pages) && bp.pages.length > 0
      ? bp.pages
      : [{ name: 'Home', handle: 'home', sections: fallbackSections }];

  const pageRef = useRef<HTMLDivElement | null>(null);
  useAiFormCapture(pageRef, storeFrontMeta?.storeId, bp?.themeName);

  const palette = bp?.palette || [];
  const bg = palette[0] || '#ffffff';
  const text = palette[1] || '#111827';
  const accent = palette[2] || '#00896F';
  const headingFont = fontStack(bp?.typography?.heading, 'Georgia, serif');
  const bodyFont = fontStack(bp?.typography?.body, 'Inter, system-ui, sans-serif');

  const renderPage = (pg: AiBlueprintPage) => {
    const secs = Array.isArray(pg.sections) ? pg.sections : [];
    return (
      <div ref={pageRef} style={{ background: bg, minHeight: '100vh', fontFamily: bodyFont }}>
        <style>{`@import url('${AI_GOOGLE_FONTS_URL}');`}</style>
        {secs.length === 0 ? (
          <div style={{ padding: '80px 24px', textAlign: 'center', fontFamily: bodyFont }}>
            <h1 style={{ fontFamily: headingFont, fontSize: 30, color: text }}>
              {pg.name || bp?.businessName || storeFrontMeta?.storeName || 'Welcome'}
            </h1>
            <p style={{ color: text, opacity: 0.7 }}>This page is being prepared.</p>
          </div>
        ) : (
          secs.map((s, i) =>
            s.html ? (
              <div
                key={`${s.id}-${i}`}
                data-ai-sec={s.id}
                dangerouslySetInnerHTML={{ __html: sanitize(responsivePatch(s.html)) }}
              />
            ) : (
              <StructuredFallback
                key={`${s.id}-${i}`}
                s={s}
                accent={accent}
                text={text}
                headingFont={headingFont}
                bodyFont={bodyFont}
              />
            )
          )
        )}
      </div>
    );
  };

  const home = pages[0];
  const subPages = pages.slice(1);
  return (
    <Router>
      <Routes>
        {subPages.map((pg, i) => (
          <Route key={`${pg.handle || i}-${i}`} path={`/pages/${pg.handle || i}`} element={renderPage(pg)} />
        ))}
        {/* Home + catch-all (sub-paths like /collections still hit theme routes upstream). */}
        <Route path="*" element={renderPage(home)} />
      </Routes>
    </Router>
  );
}

export default AiGeneratedStorefront;
