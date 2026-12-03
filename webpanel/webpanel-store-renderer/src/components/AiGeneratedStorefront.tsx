import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

/**
 * Storefront renderer for AI Landing Page Builder themes.
 * themeConfig = { aiGenerated: true, aiBlueprint: { themeName, palette, typography, sections } }
 * Each section's `html` (inline-styled markup produced by the model) is rendered verbatim —
 * this renderer shares no components with the legacy theme composer.
 */

type AiSection = {
  id: string;
  label?: string;
  settings: Record<string, string>;
  items?: Record<string, string>[];
  html?: string;
};

type AiBlueprint = {
  themeName?: string;
  businessName?: string;
  tagline?: string;
  palette?: string[];
  typography?: { heading?: string; body?: string };
  sections?: AiSection[];
};

const sanitize = (html: string) =>
  String(html || '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');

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

export function AiGeneratedStorefront({
  themeConfig,
  storeName,
}: {
  themeConfig: Record<string, unknown>;
  storeName?: string;
}) {
  const bp = (themeConfig?.aiBlueprint || null) as AiBlueprint | null;
  const sections = Array.isArray(bp?.sections) ? bp!.sections! : [];

  const palette = bp?.palette || [];
  const bg = palette[0] || '#ffffff';
  const text = palette[1] || '#111827';
  const accent = palette[2] || '#00896F';
  const headingFont = fontStack(bp?.typography?.heading, 'Georgia, serif');
  const bodyFont = fontStack(bp?.typography?.body, 'Inter, system-ui, sans-serif');

  const page = (
    <div style={{ background: bg, minHeight: '100vh', fontFamily: bodyFont }}>
      {sections.length === 0 ? (
        <div style={{ padding: '80px 24px', textAlign: 'center', fontFamily: bodyFont }}>
          <h1 style={{ fontFamily: headingFont, fontSize: 30, color: text }}>
            {bp?.businessName || storeName || 'Welcome'}
          </h1>
          <p style={{ color: text, opacity: 0.7 }}>{bp?.tagline || 'This AI-generated site is being prepared.'}</p>
        </div>
      ) : (
        sections.map((s, i) =>
          s.html ? (
            <div key={`${s.id}-${i}`} dangerouslySetInnerHTML={{ __html: sanitize(s.html) }} />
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

  // Landing-page theme — every path renders the single generated page.
  return (
    <Router>
      <Routes>
        <Route path="*" element={page} />
      </Routes>
    </Router>
  );
}

export default AiGeneratedStorefront;
