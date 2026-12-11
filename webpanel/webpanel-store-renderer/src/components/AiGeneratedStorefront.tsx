import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { axiosi } from '@/config/axios.config';
import { useAiFormCapture } from './ai-form-capture';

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

/* ------------------------------------------------------------------ */
/* Lead Gen Form section — renders a real Lead Gen Forms entry         */
/* ------------------------------------------------------------------ */

type LeadFormField = {
  id?: string;
  label?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  order?: number;
};

type LeadFormDef = { _id?: string; name?: string; description?: string; fields?: LeadFormField[] };

/** Canonical submission keys so the backend contact-upsert picks up name/email/phone;
    everything else is stored under the field's visible label. */
const leadFieldKey = (f: LeadFormField) => {
  const l = String(f.label || '').toLowerCase();
  const t = String(f.type || '').toLowerCase();
  if (t === 'email' || /e-?mail/.test(l)) return 'email';
  if (t === 'phone' || /phone|tel|mobile|whatsapp/.test(l)) return 'phone';
  if (/\bname\b/.test(l)) return 'name';
  if (/message|comment|query|question/.test(l)) return 'message';
  return String(f.label || f.id || 'field');
};

function LeadGenFormSection({
  formId,
  storeId,
  heading,
  accent,
  bg,
  text,
  soft,
  headingFont,
  bodyFont,
}: {
  formId: string;
  storeId?: string;
  heading?: string;
  accent: string;
  bg: string;
  text: string;
  soft: string;
  headingFont: string;
  bodyFont: string;
}) {
  const [def, setDef] = useState<LeadFormDef | null | undefined>(undefined);
  const [values, setValues] = useState<Record<string, string | string[]>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!storeId || !formId) { setDef(null); return; }
    let dead = false;
    axiosi
      .get(`/storefront/${storeId}/lead-gen-forms/${encodeURIComponent(formId)}`)
      .then((r) => { if (!dead) setDef(r.data?.data || null); })
      .catch(() => { if (!dead) setDef(null); });
    return () => { dead = true; };
  }, [formId, storeId]);

  if (def === undefined) return <div style={{ minHeight: 120 }} />; // loading — no flash
  if (!def) return null; // deleted/inactive form — hide the section entirely

  const fields = (def.fields || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));

  const setVal = (k: string, v: string | string[]) => setValues((p) => ({ ...p, [k]: v }));
  const val = (k: string) => values[k];
  const strVal = (k: string) => (typeof values[k] === 'string' ? (values[k] as string) : '');

  const inputStyle: CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 10,
    border: `1px solid ${text}26`,
    background: '#ffffff',
    color: '#111827',
    fontSize: 14,
    fontFamily: bodyFont,
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color .2s ease, box-shadow .2s ease',
  };

  const submit = async () => {
    const payload: Record<string, string> = {};
    for (const f of fields) {
      const k = leadFieldKey(f);
      const v = val(k);
      const joined = Array.isArray(v) ? v.join(', ') : String(v || '').trim();
      if (f.required && !joined) {
        toast.error(`Please fill in ${f.label || 'required field'}`);
        return;
      }
      if (joined) payload[k] = joined;
    }
    if (!Object.keys(payload).length) {
      toast.error('Please fill in the form first');
      return;
    }
    setBusy(true);
    try {
      const res = await axiosi.post(
        `/storefront/${storeId}/lead-gen-forms/${encodeURIComponent(formId)}/submit`,
        payload
      );
      if (!res.data?.success) throw new Error(res.data?.message || 'Submit failed');
      toast.success(res.data.message || 'Form submitted successfully');
      setValues({});
    } catch (e) {
      toast.error(
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not submit — please try again'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="lgf-sec" style={{ position: 'relative', overflow: 'hidden', padding: '80px 24px', fontFamily: bodyFont, color: text, background: bg }}>
      <style>{`
        .lgf-sec .lgf-input:focus{border-color:${accent}!important;box-shadow:0 0 0 3px ${accent}26}
        .lgf-sec .lgf-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 14px 30px -8px ${accent}90}
        .lgf-sec .lgf-btn{transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease}
      `}</style>
      <div
        aria-hidden
        style={{
          position: 'absolute', left: '50%', top: '50%', width: 560, height: 420,
          transform: 'translate(-50%,-50%)', borderRadius: '50%', opacity: 0.25,
          filter: 'blur(60px)', pointerEvents: 'none',
          background: `radial-gradient(circle, ${accent}55, transparent 70%)`,
        }}
      />
      <div style={{ position: 'relative', maxWidth: 520, margin: '0 auto', background: soft, borderRadius: 24, padding: 34, border: `1px solid ${accent}3d`, boxShadow: `0 24px 60px -20px ${accent}30, 0 2px 10px rgba(0,0,0,0.06)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: 999, background: accent }} />
          <p style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: accent, margin: 0 }}>
            Get in touch
          </p>
        </div>
        {def.name || heading ? (
          <h2 style={{ fontFamily: headingFont, fontSize: 26, margin: '10px 0 4px' }}>
            {heading || def.name}
          </h2>
        ) : null}
        {def.description ? (
          <p style={{ fontSize: 14, opacity: 0.72, margin: '0 0 20px' }}>{def.description}</p>
        ) : null}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18 }}>
          {fields.map((f) => {
            const k = leadFieldKey(f);
            const t = String(f.type || 'text').toLowerCase();
            const label = (
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                {f.label}
                {f.required ? <span style={{ color: accent }}> *</span> : null}
              </label>
            );
            return (
              <div key={f.id || k}>
                {label}
                {t === 'textarea' ? (
                  <textarea
                    rows={4}
                    className="lgf-input"
                    style={{ ...inputStyle, resize: 'vertical' }}
                    placeholder={f.placeholder}
                    value={strVal(k)}
                    onChange={(e) => setVal(k, e.target.value)}
                  />
                ) : t === 'select' ? (
                  <select className="lgf-input" style={inputStyle} value={strVal(k)} onChange={(e) => setVal(k, e.target.value)}>
                    <option value="">Select…</option>
                    {(f.options || []).map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                ) : t === 'radio' ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {(f.options || []).map((o) => (
                      <label key={o} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                        <input type="radio" checked={strVal(k) === o} onChange={() => setVal(k, o)} /> {o}
                      </label>
                    ))}
                  </div>
                ) : t === 'multi_select' ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {(f.options || []).map((o) => {
                      const arr = Array.isArray(val(k)) ? (val(k) as string[]) : [];
                      const on = arr.includes(o);
                      return (
                        <label key={o} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => setVal(k, on ? arr.filter((x) => x !== o) : [...arr, o])}
                          />{' '}
                          {o}
                        </label>
                      );
                    })}
                  </div>
                ) : t === 'checkbox' ? (
                  <input
                    type="checkbox"
                    checked={strVal(k) === 'Yes'}
                    onChange={(e) => setVal(k, e.target.checked ? 'Yes' : '')}
                  />
                ) : (
                  <input
                    type={t === 'phone' ? 'tel' : t === 'number' ? 'number' : t === 'date' ? 'date' : t === 'email' ? 'email' : 'text'}
                    className="lgf-input"
                    style={inputStyle}
                    placeholder={f.placeholder}
                    value={strVal(k)}
                    onChange={(e) => setVal(k, e.target.value)}
                  />
                )}
              </div>
            );
          })}
          <button
            type="button"
            disabled={busy}
            onClick={submit}
            className="lgf-btn"
            style={{
              marginTop: 8,
              width: '100%',
              padding: '14px 0',
              borderRadius: 999,
              border: 'none',
              background: accent,
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.02em',
              fontFamily: bodyFont,
              cursor: busy ? 'default' : 'pointer',
              opacity: busy ? 0.7 : 1,
              boxShadow: `0 10px 24px -8px ${accent}80`,
            }}
          >
            {busy ? 'Sending…' : 'Submit'}
          </button>
        </div>
      </div>
    </section>
  );
}

export function AiGeneratedStorefront({
  themeConfig,
  storeName,
  storeId,
}: {
  themeConfig: Record<string, unknown>;
  storeName?: string;
  storeId?: string;
}) {
  const bp = (themeConfig?.aiBlueprint || null) as AiBlueprint | null;
  const sections = Array.isArray(bp?.sections) ? bp!.sections! : [];
  const pageRef = useRef<HTMLDivElement | null>(null);
  useAiFormCapture(pageRef, storeId, bp?.themeName);

  const palette = bp?.palette || [];
  const bg = palette[0] || '#ffffff';
  const text = palette[1] || '#111827';
  const accent = palette[2] || '#00896F';
  const headingFont = fontStack(bp?.typography?.heading, 'Georgia, serif');
  const bodyFont = fontStack(bp?.typography?.body, 'Inter, system-ui, sans-serif');

  const page = (
    <div ref={pageRef} style={{ background: bg, minHeight: '100vh', fontFamily: bodyFont }}>
      <Toaster position="bottom-center" />
      {sections.length === 0 ? (
        <div style={{ padding: '80px 24px', textAlign: 'center', fontFamily: bodyFont }}>
          <h1 style={{ fontFamily: headingFont, fontSize: 30, color: text }}>
            {bp?.businessName || storeName || 'Welcome'}
          </h1>
          <p style={{ color: text, opacity: 0.7 }}>{bp?.tagline || 'This AI-generated site is being prepared.'}</p>
        </div>
      ) : (
        sections.map((s, i) =>
          s.id === 'lead-gen-form' ? (
            s.settings?.form_id ? (
              <div key={`${s.id}-${i}`} data-ai-sec={s.id} data-lg-form>
                <LeadGenFormSection
                  formId={s.settings.form_id}
                  storeId={storeId}
                  heading={s.settings.heading}
                  accent={accent}
                  bg={bg}
                  text={text}
                  soft={palette[3] || '#f3f4f6'}
                  headingFont={headingFont}
                  bodyFont={bodyFont}
                />
              </div>
            ) : null
          ) : s.html ? (
            <div key={`${s.id}-${i}`} data-ai-sec={s.id} dangerouslySetInnerHTML={{ __html: sanitize(s.html) }} />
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
