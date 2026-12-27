import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowUpTrayIcon,
  CheckIcon,
  GlobeAltIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useStore } from '../../contexts/store.context';
import {
  informaticInstalledThemesApi,
  informaticThemesApi,
  type InformaticThemeCatalogItem,
} from '../../lib/api';
import { aiThemeChat, aiThemeGenerate, aiThemePrompt } from './ai-theme-builder.client';
import { flagUserInput } from './ai-input-validation';
import { formApi } from '@/lib/api';
import type {
  AiAppOption,
  AiSiteProfile,
  AiThemeBlueprint,
  AiThemeChatMessage,
  AiThemeGenInputs,
} from './ai-theme-builder.types';

/** App checkboxes on the recommendations step — each maps to editor sections. */
const APP_OPTIONS: AiAppOption[] = [
  { id: 'online-store', label: 'Online Store', description: 'Sell products and showcase collections', sectionIds: ['products', 'pricing'] },
  { id: 'forms', label: 'Forms', description: 'Capture leads, collect payments and more', sectionIds: ['contact'] },
  { id: 'bookings', label: 'Bookings', description: 'Let clients book services on your site', sectionIds: ['booking', 'services'] },
  { id: 'events', label: 'Events', description: 'Promote events, sell tickets & track RSVPs', sectionIds: ['events'] },
  { id: 'newsletter', label: 'Newsletter', description: 'Grow your audience with email signups', sectionIds: ['newsletter'] },
  { id: 'faq', label: 'FAQ', description: 'Answer common customer questions', sectionIds: ['faq'] },
  { id: 'gallery', label: 'Gallery', description: 'Showcase photos and visual work', sectionIds: ['gallery'] },
  { id: 'blog', label: 'Blog', description: 'Publish stories, news and updates', sectionIds: ['blog'] },
  { id: 'live-chat', label: 'Live Chat', description: 'Chat with visitors in real time', sectionIds: ['chat-cta'] },
  { id: 'testimonials', label: 'Testimonials', description: 'Build trust with customer reviews', sectionIds: ['testimonials'] },
  { id: 'pricing-table', label: 'Pricing Table', description: 'Compare plans and packages side by side', sectionIds: ['pricing'] },
  { id: 'social-feed', label: 'Social Feed', description: 'Show your Instagram or social posts', sectionIds: ['social-feed'] },
  { id: 'store-locator', label: 'Map & Location', description: 'Help visitors find your store or office', sectionIds: ['map', 'contact'] },
  { id: 'whatsapp-chat', label: 'WhatsApp Button', description: 'Let visitors reach you on WhatsApp instantly', sectionIds: ['whatsapp-cta'] },
  { id: 'countdown', label: 'Countdown Timer', description: 'Create urgency for launches and offers', sectionIds: ['countdown'] },
  { id: 'video', label: 'Video Showcase', description: 'Feature videos and visual storytelling', sectionIds: ['video'] },
  { id: 'portfolio', label: 'Portfolio', description: 'Display your best work and projects', sectionIds: ['portfolio', 'gallery'] },
  { id: 'team', label: 'Meet the Team', description: 'Introduce the people behind the brand', sectionIds: ['team'] },
  { id: 'loyalty', label: 'Offers & Loyalty', description: 'Promote deals, coupons and rewards', sectionIds: ['offers'] },
  { id: 'stats', label: 'Stats & Numbers', description: 'Show off milestones and achievements', sectionIds: ['stats'] },
];

const PROFILE_ROWS: { key: keyof AiSiteProfile; label: string }[] = [
  { key: 'siteType', label: 'Site Type' },
  { key: 'apps', label: 'Site Apps' },
  { key: 'goals', label: 'Goals' },
  { key: 'audience', label: 'Target Audience' },
  { key: 'tone', label: 'Tone of Voice' },
];

/** Structured questionnaire — the non-chat path (Wix "non_ai_setup"). */
type QuestionDef = {
  key: keyof AiSiteProfile;
  title: string;
  placeholder?: string;
  chips?: string[];
  /** When true, chips are multi-select; otherwise a tap answers immediately. */
  multi?: boolean;
};
const QUESTION_STEPS: QuestionDef[] = [
  {
    key: 'siteType',
    title: 'First, what is your site all about?',
    placeholder: 'A landing page for…',
    chips: [
      'Online store', 'Offering services', 'Portfolio', 'Blog', 'Landing page',
      'Restaurant & food', 'Travel & tours', 'Fitness & wellness', 'Education & courses',
      'Real estate', 'Tech & SaaS', 'Non-profit organization', 'Events & bookings',
      'Beauty & salon', 'Medical & health', 'Agency & consulting',
    ],
  },
  {
    key: 'businessName',
    title: "What's the name of your business?",
    placeholder: 'e.g. Shukla Travels',
  },
  {
    key: 'goal',
    title: 'How do visitors engage with you?',
    multi: true,
    chips: [
      'Buy products', 'Book services', 'Book appointments', 'Contact me first',
      'Request a quote', 'Subscribe or sign up', 'Join a membership', 'RSVP for an event',
      'Read & learn', 'Just browse',
    ],
  },
  {
    key: 'specialty',
    title: "What's your specialty or niche?",
    placeholder: 'e.g. adventure tours, handmade jewellery',
    chips: [
      'Adventure tours', 'Handmade jewellery', 'Fitness coaching', 'Home baking',
      'Digital marketing', 'Interior design', 'Wedding photography', 'Fashion boutique',
      'Real estate sales', 'Beauty & skincare', 'IT & software services', 'Street food',
    ],
  },
  {
    key: 'audience',
    title: "Who's your target audience?",
    placeholder: 'e.g. family vacation planners, small businesses',
    chips: [
      'Families', 'Young professionals', 'Small businesses', 'Students',
      'Corporate clients', 'Local community', 'Luxury buyers', 'Budget shoppers',
      'Event organizers', 'Startups & founders', 'Tourists & travellers', 'Parents',
    ],
  },
  {
    key: 'tone',
    title: 'What tone should your site have?',
    chips: [
      'Direct professional', 'Friendly', 'Bold', 'Minimal', 'Playful',
      'Elegant', 'Luxury', 'Warm & welcoming', 'Modern & trendy', 'Adventurous',
      'Trustworthy', 'Inspiring',
    ],
  },
];

type WizardStep = 'welcome' | 'chat' | 'questions' | 'apps' | 'prompt' | 'analyzing';

/** Generation progress stages — tick through while Gemini designs the site. */
const GEN_STAGES = [
  'Analyzing your answers',
  'Planning your layout',
  'Designing your sections',
  'Writing your copy',
  'Choosing colors & fonts',
  'Curating imagery',
  'Polishing the details',
];

type Props = {
  onDone: (blueprint: AiThemeBlueprint, inputs: AiThemeGenInputs) => void;
  /** When omitted, "Skip" falls back to the structured questionnaire. */
  onSkip?: () => void;
  /** Parent-side apply/persist failure — send the wizard back to the prompt step. */
  applyFailed?: boolean;
  /** Upload an existing theme file (.json / .html) — parent converts and opens the editor. */
  onUploadTheme?: (file: File) => void;
};

const Sparkle = () => (
  <SparklesIcon className="h-5 w-5 text-[#00896F]" aria-hidden />
);

/** Wix-style "plan" summary composed from the collected site profile. */
function composePlan(profile: AiSiteProfile, apps: string[]): string {
  const biz = profile.businessName || 'your business';
  const about = (profile.siteAbout || profile.siteType || 'landing page').toLowerCase();
  const page = about.includes('landing') ? 'landing page' : 'website';
  const parts = [
    `My plan is to make ${biz}'s ${page} visually appealing with high-quality imagery and a layout focused on ${
      profile.goal ? profile.goal.toLowerCase() : 'clear calls-to-action'
    }.`,
  ];
  if (profile.specialty) {
    parts.push(`I'll highlight ${profile.specialty} with dedicated sections and imagery.`);
  }
  if (apps.length) {
    parts.push(`I'll include ${apps.slice(0, 3).join(', ')} to support how visitors engage with you.`);
  }
  parts.push(
    `I'll also add testimonials to build trust and a contact form for inquiries — all in a ${
      profile.tone || 'professional'
    } tone that speaks to ${profile.audience || 'your audience'}.`
  );
  return parts.join(' ');
}

function SiteProfilePanel({ profile }: { profile: AiSiteProfile }) {
  const filled = PROFILE_ROWS.filter(({ key }) => {
    const v = profile[key];
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  });
  return (
    <aside className="hidden w-[340px] shrink-0 flex-col rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-200/80 md:flex">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        Site Profile
      </p>
      <h2 className="mt-4 text-[34px] font-medium leading-[1.05] tracking-tight text-slate-900">
        {profile.businessName || 'Your site'}
      </h2>
      {profile.tagline ? (
        <p className="mt-1 text-sm text-slate-500">{profile.tagline}</p>
      ) : null}
      <dl className="mt-7 space-y-5">
        {PROFILE_ROWS.map(({ key, label }) => {
          const v = profile[key];
          const text = Array.isArray(v) ? v.join(', ') : v;
          if (!text) return null;
          return (
            <div key={key}>
              <dt className="text-[13px] font-semibold text-slate-900">{label}:</dt>
              <dd className="mt-0.5 text-[13px] leading-snug text-[#00896F]">{text}</dd>
            </div>
          );
        })}
      </dl>
      {filled.length === 0 ? (
        <p className="mt-8 text-[13px] text-slate-400">
          Your site profile builds up here as we chat.
        </p>
      ) : null}
    </aside>
  );
}

function ChatBubble({ msg }: { msg: AiThemeChatMessage }) {
  if (msg.role === 'assistant') {
    return (
      <div className="flex items-start gap-2.5">
        <Sparkle />
        <div className="max-w-[85%] whitespace-pre-wrap text-[15px] font-medium leading-relaxed text-slate-900">
          {msg.content}
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-end">
      <div className="max-w-[75%] rounded-2xl rounded-tr-sm bg-white px-4 py-3 text-[14px] text-slate-800 shadow-sm ring-1 ring-slate-200">
        {msg.content}
      </div>
    </div>
  );
}

/** Edge positions for floating theme-preview cards (Wix-style backdrop). */
const FLOAT_CARD_SPOTS: {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  rotate: string;
  delay: string;
}[] = [
  { top: '9%', left: '3%', rotate: '-7deg', delay: '0s' },
  { top: '52%', left: '1.5%', rotate: '5deg', delay: '1.4s' },
  { top: '12%', right: '4%', rotate: '6deg', delay: '0.7s' },
  { top: '55%', right: '2%', rotate: '-5deg', delay: '2s' },
  { bottom: '10%', left: '9%', rotate: '4deg', delay: '1s' },
  { bottom: '8%', right: '7%', rotate: '-6deg', delay: '1.7s' },
];

/** Codiic-green diffused glows that fade in/out at different spots. */
const GLOW_SPOTS: {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  size: number;
  dur: string;
  delay: string;
}[] = [
  { top: '-12%', left: '14%', size: 440, dur: '7s', delay: '0s' },
  { top: '28%', left: '-9%', size: 380, dur: '9s', delay: '2.2s' },
  { bottom: '-14%', right: '8%', size: 500, dur: '8s', delay: '1.1s' },
  { top: '18%', right: '-7%', size: 360, dur: '6.5s', delay: '3.4s' },
  { bottom: '12%', left: '32%', size: 320, dur: '10s', delay: '0.6s' },
  { top: '45%', left: '55%', size: 280, dur: '8.5s', delay: '4s' },
];

function AmbientBackdrop({ themes }: { themes: InformaticThemeCatalogItem[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <style>{`
        @keyframes aiGlowPulse {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(1.15); }
        }
        @keyframes aiFloatCard {
          0%, 100% { transform: translateY(0) rotate(var(--ai-rotate, 0deg)); }
          50% { transform: translateY(-14px) rotate(var(--ai-rotate, 0deg)); }
        }
      `}</style>
      {GLOW_SPOTS.map((g, i) => (
        <div
          key={`glow-${i}`}
          className="absolute rounded-full"
          style={{
            width: g.size,
            height: g.size,
            top: g.top,
            bottom: g.bottom,
            left: g.left,
            right: g.right,
            background:
              'radial-gradient(circle, rgba(0,137,111,0.4) 0%, rgba(0,137,111,0) 70%)',
            filter: 'blur(60px)',
            animation: `aiGlowPulse ${g.dur} ease-in-out ${g.delay} infinite`,
          }}
        />
      ))}
      {FLOAT_CARD_SPOTS.map((spot, i) => {
        const theme = themes[i];
        return (
          <div
            key={`card-${i}`}
            className="absolute hidden overflow-hidden rounded-xl shadow-xl ring-1 ring-black/10 lg:block"
            style={
              {
                top: spot.top,
                bottom: spot.bottom,
                left: spot.left,
                right: spot.right,
                width: 190,
                '--ai-rotate': spot.rotate,
                animation: `aiFloatCard ${6 + i * 0.8}s ease-in-out ${spot.delay} infinite`,
              } as React.CSSProperties
            }
          >
            {theme?.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={theme.thumbnailUrl}
                alt=""
                className="block h-[132px] w-full object-cover"
              />
            ) : (
              <div className="h-[132px] w-full bg-gradient-to-br from-[#00896F]/25 via-white to-slate-200" />
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Curated palettes a user can pick — colors are [bg, text, accent, soft, deep]. */
const THEME_PALETTES: { id: string; name: string; colors: string[] }[] = [
  { id: 'auto', name: 'AI picks', colors: [] },
  { id: 'codiic', name: 'Codiic Green', colors: ['#ffffff', '#0f172a', '#00896f', '#e6f4f1', '#052e2b'] },
  { id: 'midnight', name: 'Midnight', colors: ['#0b1120', '#f8fafc', '#818cf8', '#1e293b', '#020617'] },
  { id: 'terracotta', name: 'Terracotta', colors: ['#fffaf5', '#292019', '#c2410c', '#ffedd5', '#431407'] },
  { id: 'royal', name: 'Royal', colors: ['#faf8ff', '#1e1b4b', '#7c3aed', '#ede9fe', '#2e1065'] },
  { id: 'ocean', name: 'Ocean', colors: ['#f0f9ff', '#0c4a6e', '#0284c7', '#e0f2fe', '#082f49'] },
  { id: 'rose', name: 'Rose', colors: ['#fff5f7', '#4c0519', '#e11d48', '#ffe4e6', '#881337'] },
  { id: 'forest', name: 'Forest', colors: ['#f7fee7', '#1a2e05', '#65a30d', '#ecfccb', '#365314'] },
  { id: 'sunset', name: 'Sunset', colors: ['#fff7ed', '#431407', '#ea580c', '#ffedd5', '#7c2d12'] },
  { id: 'mono', name: 'Mono', colors: ['#fafafa', '#171717', '#3f3f46', '#f4f4f5', '#09090b'] },
];

/** Compact palette picker — single scrollable row of swatch dots. */
function PalettePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const active = THEME_PALETTES.find((p) => p.id === value);
  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0">
        <p className="text-[13px] font-medium text-slate-700">Color palette</p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          {active?.name || 'AI picks'} — tap a dot to change
        </p>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1">
        {THEME_PALETTES.map((p) => {
          const isActive = value === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange(p.id)}
              title={p.name}
              aria-label={`${p.name} palette`}
              className={`shrink-0 rounded-full p-0.5 transition ${
                isActive ? 'ring-2 ring-[#00896F] ring-offset-1' : 'hover:ring-2 hover:ring-slate-300'
              }`}
            >
              {p.colors.length === 5 ? (
                <span className="flex h-7 w-7 overflow-hidden rounded-full border border-slate-200">
                  {p.colors.map((c) => (
                    <span key={c} className="h-full flex-1" style={{ backgroundColor: c }} />
                  ))}
                </span>
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#00896F] via-[#7c3aed] to-[#ea580c] text-[8px] font-bold text-white">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AiThemeWizard({ onDone, onSkip, applyFailed, onUploadTheme }: Props) {
  const router = useRouter();
  const { activeStoreId, activeStore } = useStore();
  const [step, setStep] = useState<WizardStep>('welcome');
  const [messages, setMessages] = useState<AiThemeChatMessage[]>([]);
  const [profile, setProfile] = useState<AiSiteProfile>({});
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [usingAi, setUsingAi] = useState(true);
  const [checkedApps, setCheckedApps] = useState<Set<string>>(
    () => new Set(['online-store', 'forms', 'newsletter', 'faq'])
  );
  const [showMoreApps, setShowMoreApps] = useState(false);

  // Structured questionnaire state.
  const [qIndex, setQIndex] = useState(0);
  const [qInput, setQInput] = useState('');
  /** Multi-selected chips for the current question — joined into the answer on Continue. */
  const [qChips, setQChips] = useState<Set<string>>(new Set());

  // Prompt review screen state.
  const [promptText, setPromptText] = useState('');
  const [promptLoading, setPromptLoading] = useState(false);
  const [paletteId, setPaletteId] = useState('auto');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [catalogThemes, setCatalogThemes] = useState<InformaticThemeCatalogItem[]>([]);
  const [installingThemeId, setInstallingThemeId] = useState<string | null>(null);
  const [genElapsed, setGenElapsed] = useState(0);
  const [leadForms, setLeadForms] = useState<
    { _id: string; name: string; fields?: { label?: string }[] }[] | null
  >(null);
  const [pickedFormId, setPickedFormId] = useState('');

  /* Load the user's Lead Gen Forms when the Forms app is selected on the apps step. */
  useEffect(() => {
    if (!checkedApps.has('forms') || leadForms !== null) return;
    formApi
      .list()
      .then((r) => setLeadForms(r.data.data || []))
      .catch(() => setLeadForms([]));
  }, [checkedApps, leadForms]);
  const pickedLeadForm = (leadForms || []).find((f) => f._id === pickedFormId) || null;

  const scrollRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending, step]);

  // If the theme couldn't be built/saved after generation, go back to the
  // prompt step instead of hanging on "Generating your site…".
  useEffect(() => {
    if (applyFailed) setStep('prompt');
  }, [applyFailed]);

  // Elapsed timer for the generation progress UI — only ticks while analyzing.
  useEffect(() => {
    if (step !== 'analyzing') {
      setGenElapsed(0);
      return;
    }
    const t0 = Date.now();
    const iv = setInterval(() => setGenElapsed((Date.now() - t0) / 1000), 300);
    return () => clearInterval(iv);
  }, [step]);

  // Catalog themes for the floating backdrop cards (prompt step re-fetches
  // an industry-filtered set for its recommendations grid).
  useEffect(() => {
    void informaticThemesApi
      .list({ limit: 8 })
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data)) setCatalogThemes(res.data.data);
      })
      .catch(() => {});
  }, []);

  /* ---------------- interview chat ---------------- */

  const askNext = useCallback(async (history: AiThemeChatMessage[], prof: AiSiteProfile) => {
    setSending(true);
    try {
      const res = await aiThemeChat(history, prof);
      setUsingAi(res.ai);
      setProfile((p) => ({ ...p, ...res.profilePatch }));
      if (res.reply) {
        setMessages((m) => [...m, { role: 'assistant', content: res.reply }]);
      }
      // Only jump to apps if the user is still in the chat — they may have
      // exited to the questionnaire while this response was in flight.
      if (res.done && stepRef.current === 'chat') setStep('apps');
    } catch (e) {
      toast.error((e as Error)?.message ?? 'AI assistant failed to respond');
    } finally {
      setSending(false);
    }
  }, []);

  const kickoffRef = useRef(false);
  useEffect(() => {
    if (step !== 'chat' || kickoffRef.current) return;
    kickoffRef.current = true;
    void askNext([], {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const sendUserMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;
      const flag = flagUserInput(trimmed);
      if (flag) {
        setMessages((m) => [
          ...m,
          { role: 'user', content: trimmed },
          {
            role: 'assistant',
            content:
              flag === 'profanity'
                ? "Let's keep it friendly — describe your site in a few words (e.g. 'a cozy bakery in Mumbai')."
                : "Hmm, I couldn't quite catch that. Tell me about your site — e.g. 'an online store for handmade candles'.",
          },
        ]);
        setInput('');
        return;
      }
      const history: AiThemeChatMessage[] = [...messagesRef.current, { role: 'user', content: trimmed }];
      setMessages(history);
      setInput('');
      void askNext(history, profileRef.current);
    },
    [askNext, sending]
  );

  /* ---------------- structured questionnaire ---------------- */

  const startQuestions = useCallback(() => {
    const firstUnanswered = QUESTION_STEPS.findIndex((q) => !profileRef.current[q.key]);
    setQIndex(firstUnanswered === -1 ? QUESTION_STEPS.length - 1 : firstUnanswered);
    setQInput('');
    setStep('questions');
  }, []);

  const answerQuestion = useCallback(
    (value?: string) => {
      const q = QUESTION_STEPS[qIndex];
      const trimmed = (value ?? qInput).trim();
      if (trimmed && flagUserInput(trimmed)) {
        toast.error('That doesn\u2019t look like a valid answer — try again or press Skip.');
        return;
      }
      if (trimmed) {
        setProfile((p) => ({
          ...p,
          [q.key]: trimmed,
          // First answer also seeds siteAbout when we only asked "site type".
          ...(q.key === 'siteType' && !p.siteAbout ? { siteAbout: trimmed } : {}),
        }));
      }
      setQInput('');
      setQChips(new Set());
      const next = QUESTION_STEPS.findIndex(
        (qq, i) => i > qIndex && !profileRef.current[qq.key] && !(q.key === qq.key && trimmed)
      );
      if (next === -1 || qIndex >= QUESTION_STEPS.length - 1) {
        setStep('apps');
      } else {
        setQIndex(next);
      }
    },
    [qIndex, qInput]
  );

  /** Toggle a chip on/off — multiple selections are allowed per question. */
  const toggleChip = useCallback((chip: string) => {
    setQChips((prev) => {
      const next = new Set(prev);
      if (next.has(chip)) next.delete(chip);
      else next.add(chip);
      return next;
    });
  }, []);

  /** Continue — submits all selected chips plus anything typed in the input. */
  const submitQuestion = useCallback(() => {
    const parts = [...qChips];
    const typed = qInput.trim();
    if (typed && !parts.includes(typed)) parts.push(typed);
    answerQuestion(parts.join(', '));
  }, [qChips, qInput, answerQuestion]);

  /** Back — restores the previous question's stored answer into chips + input. */
  const goBackQuestion = useCallback(() => {
    setQIndex((i) => {
      const prev = Math.max(0, i - 1);
      const prevQ = QUESTION_STEPS[prev];
      const stored = String(profileRef.current[prevQ.key] || '');
      const chipList = prevQ.chips || [];
      const parts = stored.split(/,\s*/).filter(Boolean);
      setQChips(
        prevQ.multi ? new Set(parts.filter((v) => chipList.includes(v))) : new Set()
      );
      setQInput(
        prevQ.multi ? parts.filter((v) => !chipList.includes(v)).join(', ') : stored
      );
      return prev;
    });
  }, []);

  /* ---------------- apps → prompt → generate ---------------- */

  const selectedAppLabels = useMemo(
    () => APP_OPTIONS.filter((a) => checkedApps.has(a.id)).map((a) => a.label),
    [checkedApps]
  );

  /** Profile with a sensible businessName fallback (active store name). */
  const effectiveProfile = useCallback(
    () => ({
      ...profileRef.current,
      businessName: profileRef.current.businessName || activeStore?.storeName || '',
    }),
    [activeStore?.storeName]
  );

  const enterPromptStep = useCallback(async () => {
    setStep('prompt');
    setPromptLoading(true);
    // Recommended templates in parallel with the prompt draft.
    void informaticThemesApi
      .list({ limit: 6, industry: profileRef.current.industry || activeStore?.industry || '' })
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data)) setCatalogThemes(res.data.data);
      })
      .catch(() => {});
    try {
      const res = await aiThemePrompt(messagesRef.current, effectiveProfile(), selectedAppLabels);
      setPromptText(res.prompt);
    } catch {
      setPromptText('');
    } finally {
      setPromptLoading(false);
    }
  }, [activeStore?.industry, effectiveProfile, selectedAppLabels]);

  const handleGenerate = useCallback(async () => {
    setStep('analyzing');
    const palette = THEME_PALETTES.find((p) => p.id === paletteId)?.colors;
    try {
      const res = await aiThemeGenerate({
        messages: messagesRef.current,
        profile: effectiveProfile(),
        apps: selectedAppLabels,
        prompt: promptText,
        palette: palette && palette.length === 5 ? palette : undefined,
      });
      const blueprint = res.blueprint;
      if (!blueprint || !Array.isArray(blueprint.sections)) {
        throw new Error('Theme generation returned an invalid blueprint');
      }
      if (!res.ai) {
        toast.error('AI was busy — a basic starter theme was generated. Regenerate to retry.');
      } else if ((res.sectionsMissingHtml ?? 0) > 0) {
        toast.error(
          `AI was busy — ${res.sectionsMissingHtml} section${res.sectionsMissingHtml === 1 ? ' is' : 's are'} placeholder${res.sectionsMissingHtml === 1 ? '' : 's'}. Regenerate to retry.`,
          { duration: 6000 }
        );
      }
      onDone(blueprint, {
        messages: messagesRef.current,
        profile: effectiveProfile(),
        prompt: promptText,
        apps: selectedAppLabels,
        palette: palette && palette.length === 5 ? palette : undefined,
        leadForm: pickedLeadForm
          ? { id: pickedLeadForm._id, name: pickedLeadForm.name, fields: pickedLeadForm.fields }
          : undefined,
      });
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Theme generation failed');
      setStep('prompt');
    }
  }, [checkedApps, effectiveProfile, onDone, promptText, selectedAppLabels, pickedLeadForm]);

  const handleUseTemplate = useCallback(
    async (themeId: string) => {
      if (!activeStoreId) {
        toast.error('Select a store before installing a theme.');
        return;
      }
      setInstallingThemeId(themeId);
      try {
        const res = await informaticInstalledThemesApi.install(activeStoreId, themeId);
        if (res.data?.success) {
          toast.success('Theme installed');
          window.location.href = '/client/themes';
        } else {
          throw new Error(res.data?.message || 'Install failed');
        }
      } catch (e) {
        toast.error((e as Error)?.message ?? 'Failed to install theme');
        setInstallingThemeId(null);
      }
    },
    [activeStoreId]
  );

  const toggleApp = (id: string) => {
    setCheckedApps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addUrlToPrompt = () => {
    const url = urlInput.trim();
    if (!url) return;
    setPromptText((p) => `${p ? `${p} ` : ''}Take design inspiration from ${url}.`);
    setUrlInput('');
    setShowUrlInput(false);
  };

  const visibleApps = showMoreApps ? APP_OPTIONS : APP_OPTIONS.slice(0, 5);
  const currentQuestion = QUESTION_STEPS[qIndex];

  /* ---------------- render ---------------- */

  const topBar = (
    <div className="flex items-center justify-between px-8 pt-5">
      <div className="flex items-center gap-4">
        {(step === 'prompt' || step === 'questions') && (
          <button
            type="button"
            onClick={() => setStep(step === 'prompt' ? 'apps' : 'welcome')}
            className="inline-flex items-center gap-1 text-[14px] font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Back
          </button>
        )}
        <span className="text-[15px] font-semibold tracking-wide text-slate-900">CODIIC</span>
      </div>
      <div className="flex items-center gap-6">
        {step === 'chat' && (
          <button
            type="button"
            onClick={startQuestions}
            className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
          >
            End Chat
          </button>
        )}
        {step === 'questions' && (
          <button
            type="button"
            onClick={() => setStep('apps')}
            className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
          >
            Skip to Dashboard →
          </button>
        )}
        <button
          type="button"
          onClick={() => router.push('/client/themes')}
          className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Exit to Themes
        </button>
      </div>
    </div>
  );

  const content = (() => {
    /* ---------- welcome ---------- */
    if (step === 'welcome') {
      return (
        <div className="flex h-full flex-col">
          <div className="flex justify-between px-8 pt-6">
            <button
              type="button"
              onClick={() => router.push('/client/themes')}
              className="inline-flex items-center gap-1 text-[14px] font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeftIcon className="h-4 w-4" /> Back to Themes
            </button>
            <button
              type="button"
              onClick={onSkip ?? startQuestions}
              className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
            >
              Skip
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-6">
            <div className="w-full max-w-[560px] rounded-2xl bg-white px-10 py-12 text-center shadow-lg ring-1 ring-slate-200/70">
              <div className="mx-auto mb-5 flex h-8 w-8 items-center justify-center">
                <SparklesIcon className="h-7 w-7 text-[#00896F]" />
              </div>
              <h1 className="text-[30px] font-semibold tracking-tight text-slate-900">
                Bring your site to life
              </h1>
              <p className="mx-auto mt-3 max-w-[380px] text-[15px] leading-relaxed text-slate-600">
                Describe your business in your own words and get a site that fits your needs.
              </p>
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setStep('chat')}
                  className="rounded-full bg-[#00896F] px-8 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c]"
                >
                  Let&apos;s Go
                </button>
                <button
                  type="button"
                  onClick={startQuestions}
                  className="text-[15px] font-medium text-slate-700 underline-offset-2 hover:underline"
                >
                  Skip the Chat
                </button>
              </div>
              {onUploadTheme ? (
                <div className="mt-5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#00896F]">
                    <ArrowUpTrayIcon className="h-4 w-4" /> Have a theme file? Upload it — AI makes it editable
                    <input
                      type="file"
                      accept=".json,.html,.htm"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadTheme(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    /* ---------- structured questionnaire ---------- */
    if (step === 'questions' && currentQuestion) {
      return (
        <div className="flex h-full flex-col">
          {topBar}
          <div className="flex flex-1 items-center justify-center px-6">
            <div className="w-full max-w-[680px]">
              <div className="mb-8 h-0.5 w-full overflow-hidden rounded bg-slate-200">
                <div
                  className="h-full bg-[#00896F] transition-all"
                  style={{ width: `${((qIndex + 1) / QUESTION_STEPS.length) * 100}%` }}
                />
              </div>
              <h1 className="text-[34px] font-semibold tracking-tight text-slate-900">
                {currentQuestion.title}
              </h1>
              <input
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (currentQuestion.multi) submitQuestion();
                    else answerQuestion();
                  }
                }}
                placeholder={currentQuestion.placeholder ?? 'Type your answer'}
                autoFocus
                className="mt-8 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-[15px] text-slate-900 shadow-sm outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/25"
              />
              {currentQuestion.chips ? (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {currentQuestion.chips.map((chip) => {
                    const active = currentQuestion.multi ? qChips.has(chip) : qInput === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          if (currentQuestion.multi) {
                            toggleChip(chip);
                          } else {
                            setQInput(chip);
                            answerQuestion(chip);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] transition ${
                          active
                            ? 'border-[#00896F] bg-[#00896F]/10 font-semibold text-[#00896F]'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {active && currentQuestion.multi ? (
                          <CheckIcon className="h-3.5 w-3.5" aria-hidden />
                        ) : null}
                        {chip}
                      </button>
                    );
                  })}
                </div>
              ) : null}
              {currentQuestion.multi ? (
                <p className="mt-3 text-[12.5px] text-slate-400">
                  Select all that apply — or type your own answer above.
                </p>
              ) : null}
              <div className="mt-14 flex items-center justify-between">
                <button
                  type="button"
                  disabled={qIndex === 0}
                  onClick={goBackQuestion}
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40"
                >
                  <ArrowLeftIcon className="h-4 w-4" /> Back
                </button>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => answerQuestion('')}
                    className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentQuestion.multi) submitQuestion();
                      else answerQuestion();
                    }}
                    className="rounded-full bg-[#00896F] px-7 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c]"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* ---------- prompt review ---------- */
    if (step === 'prompt') {
      return (
        <div className="flex h-full flex-col overflow-y-auto">
          {topBar}
          <div className="mx-auto w-full max-w-[760px] px-6 pb-10 pt-10">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white">
                <SparklesIcon className="h-4 w-4" />
              </span>
              <h1 className="text-[22px] font-medium tracking-tight text-slate-900">
                Here&apos;s your prompt.{' '}
                <span className="text-[#00896F]">Edit anything, then I&apos;ll generate your site.</span>
              </h1>
            </div>

            <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
              {promptLoading ? (
                <div className="flex h-36 items-center justify-center text-slate-400">
                  <ArrowPathIcon className="h-5 w-5 animate-spin" />
                </div>
              ) : (
                <textarea
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  rows={6}
                  placeholder="Describe the site you want…"
                  className="w-full resize-y rounded-lg border border-slate-200 p-4 text-[15px] leading-relaxed text-slate-800 outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/20"
                />
              )}
              {showUrlInput ? (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addUrlToPrompt();
                    }}
                    placeholder="https://example.com"
                    autoFocus
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-[13px] outline-none focus:border-[#00896F]"
                  />
                  <button
                    type="button"
                    onClick={addUrlToPrompt}
                    className="rounded-full bg-slate-900 px-4 py-2 text-[13px] font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
              ) : null}
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowUrlInput((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900"
                  >
                    <GlobeAltIcon className="h-4 w-4" /> Create from URL
                  </button>
                  {onUploadTheme ? (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900">
                      <ArrowUpTrayIcon className="h-4 w-4" /> Upload theme
                      <input
                        type="file"
                        accept=".json,.html,.htm"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onUploadTheme(f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={promptLoading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#00896F] px-6 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c] disabled:opacity-50"
                >
                  Generate Site <span aria-hidden>↑</span>
                </button>
              </div>
            </div>

            <p className="mt-4 text-[11px] text-slate-400">
              {usingAi ? 'AI can make mistakes. Always double-check the results.' : 'Theme assistant'}
            </p>

            {catalogThemes.length > 0 ? (
              <div className="mt-10">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-[15px] font-medium text-slate-900">
                    Or, start from a template recommended for you.
                  </h2>
                  <a
                    href="/client/themes"
                    className="text-[13px] text-slate-500 underline-offset-2 hover:underline"
                  >
                    See All
                  </a>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {catalogThemes.slice(0, 6).map((theme) => (
                    <button
                      key={theme._id}
                      type="button"
                      disabled={Boolean(installingThemeId)}
                      onClick={() => void handleUseTemplate(theme._id)}
                      className="group overflow-hidden rounded-xl bg-white text-left shadow-sm ring-1 ring-slate-200/80 transition hover:ring-2 hover:ring-[#00896F] disabled:opacity-60"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                        {theme.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={theme.thumbnailUrl}
                            alt={theme.name}
                            className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-300">
                            <SparklesIcon className="h-8 w-8" />
                          </div>
                        )}
                        {installingThemeId === theme._id ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                            <ArrowPathIcon className="h-5 w-5 animate-spin text-[#00896F]" />
                          </div>
                        ) : null}
                      </div>
                      <div className="px-3 py-2.5">
                        <p className="truncate text-[13px] font-semibold text-slate-900">
                          {theme.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {theme.description || 'Install this theme'}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    /* ---------- generating (Wix-style "planning your site") ---------- */
    if (step === 'analyzing') {
      const planText = composePlan(
        { ...profile, businessName: profile.businessName || activeStore?.storeName },
        selectedAppLabels
      );
      const teaserImgs = catalogThemes
        .map((t) => t.thumbnailUrl)
        .filter((u): u is string => Boolean(u))
        .slice(0, 3);
      const stageIdx = Math.min(GEN_STAGES.length - 1, Math.floor(genElapsed / 7));
      const genPct = Math.min(97, Math.round(100 * (1 - Math.exp(-genElapsed / 45))));
      return (
        <div className="flex h-full flex-col">
          <style>{`
            @keyframes aiOrbit { to { transform: rotate(360deg); } }
            @keyframes aiStripes { from { background-position: 0 0; } to { background-position: 40px 0; } }
            @keyframes aiBreathe { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
            .ai-orbit { animation: aiOrbit 2.8s linear infinite; }
            .ai-stripes { background-image: linear-gradient(45deg, rgba(255,255,255,.28) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.28) 50%, rgba(255,255,255,.28) 75%, transparent 75%); background-size: 40px 40px; animation: aiStripes 1s linear infinite; }
            .ai-breathe { animation: aiBreathe 2.4s ease-in-out infinite; }
          `}</style>
          {topBar}
          <div className="flex flex-1 gap-8 overflow-hidden px-8 pb-6 pt-4">
            {/* left — teaser canvas */}
            <div className="flex flex-1 items-center justify-center">
              <div className="w-full max-w-[560px] text-center">
                <div className="relative mx-auto h-[190px] w-[340px]">
                  {/* orbiting loader ring */}
                  <div className="pointer-events-none absolute -inset-6 z-10">
                    <div className="ai-orbit absolute inset-0">
                      <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-[#00896F] shadow-[0_0_14px_rgba(0,137,111,0.9)]" />
                      <span className="absolute bottom-4 left-3 h-2 w-2 rounded-full bg-[#00896F]/60" />
                    </div>
                    <div className="absolute inset-4 rounded-[28px] border border-dashed border-[#00896F]/30" />
                  </div>
                  {(teaserImgs.length ? teaserImgs : ['', '', '']).map((src, i) => (
                    <div
                      key={i}
                      className="absolute h-[150px] w-[230px] overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-black/10"
                      style={{
                        left: `${i * 55}px`,
                        top: `${i * 14}px`,
                        transform: `rotate(${[-6, 0, 6][i] || 0}deg)`,
                        zIndex: i,
                      }}
                    >
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-[#00896F]/25 via-white to-slate-200" />
                      )}
                    </div>
                  ))}
                </div>
                <h2 className="mt-8 text-[26px] font-semibold tracking-tight text-slate-900">
                  Bringing {profile.businessName || activeStore?.storeName || 'your site'} to life
                </h2>
                <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-relaxed text-slate-500">
                  Crafting sections, copy, colors and fonts matched to{' '}
                  {profile.siteAbout || profile.siteType || 'your business'}.
                </p>

                {/* animated progress bar */}
                <div className="mx-auto mt-7 max-w-[460px]">
                  <div className="flex items-center justify-between text-[12px] font-medium">
                    <span className="text-[#00896F]">{GEN_STAGES[stageIdx]}…</span>
                    <span className="text-slate-400">{genPct}%</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="ai-stripes h-full rounded-full bg-[#00896F] transition-[width] duration-500 ease-out"
                      style={{ width: `${genPct}%` }}
                    />
                  </div>
                </div>

                <div className="mx-auto mt-5 flex max-w-[460px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[12.5px] text-slate-500 shadow-sm">
                  <span aria-hidden>ⓘ</span> This could take a few minutes — we&apos;ll let you know
                  when it&apos;s ready.
                </div>
              </div>
            </div>

            {/* right — plan panel */}
            <aside className="hidden w-[380px] shrink-0 flex-col rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-200/80 md:flex">
              <p className="text-[15px] font-semibold text-slate-900">CODIIC AI</p>
              <p className="mt-5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-700">
                {planText}
              </p>
              <div className="mt-auto pt-6">
                <ul className="space-y-2.5">
                  {GEN_STAGES.map((label, i) => (
                    <li key={label} className="flex items-center gap-3">
                      {i < stageIdx ? (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00896F]">
                          <svg viewBox="0 0 12 12" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2.5 6.5l2.2 2.2 4.8-5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                      ) : i === stageIdx ? (
                        <span className="flex h-5 w-5 items-center justify-center">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#00896F]/25 border-t-[#00896F]" />
                        </span>
                      ) : (
                        <span className="flex h-5 w-5 items-center justify-center">
                          <span className="h-2 w-2 rounded-full bg-slate-200" />
                        </span>
                      )}
                      <span className={`text-[13px] ${i === stageIdx ? 'font-semibold text-slate-900' : 'text-slate-400'}`}>
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-slate-50 px-4 py-3">
                  <SparklesIcon className="h-4 w-4 animate-pulse text-[#00896F]" />
                  <div className="flex-1">
                    <p className="text-[13px] font-semibold text-slate-800">
                      Step {stageIdx + 1} of {GEN_STAGES.length} — building your site
                    </p>
                    <p className="text-[11.5px] text-slate-500">This may take a few minutes…</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      );
    }

    /* ---------- chat / apps (shared layout) ---------- */
    return (
      <div className="flex h-full flex-col">
        {topBar}
        <div className="flex w-full flex-1 gap-8 overflow-hidden px-8 pb-4 pt-6">
          <SiteProfilePanel profile={profile} />

          <div className="flex min-w-0 flex-1 flex-col">
            <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto pr-2 pb-4">
              {messages.map((m, i) => (
                <ChatBubble key={i} msg={m} />
              ))}
              {sending ? (
                <div className="flex items-center gap-2.5 text-slate-400">
                  <Sparkle />
                  <span className="text-[13px]">Thinking…</span>
                </div>
              ) : null}

              {step === 'apps' ? (
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
                  <div className="flex items-start gap-2.5">
                    <Sparkle />
                    <div>
                      <h3 className="text-[17px] font-semibold text-slate-900">
                        Here are apps we recommend to boost your site&apos;s functionality
                      </h3>
                      <p className="mt-1 text-[13px] text-slate-500">
                        We pre-selected the ones that best fit your needs. You can add or remove
                        them anytime.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 border-b border-slate-100 pb-4">
                    <PalettePicker value={paletteId} onChange={setPaletteId} />
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {visibleApps.map((app) => (
                      <li key={app.id}>
                        <button
                          type="button"
                          onClick={() => toggleApp(app.id)}
                          className="flex w-full items-start gap-3 py-3 text-left"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                              checkedApps.has(app.id)
                                ? 'border-[#00896F] bg-[#00896F] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checkedApps.has(app.id) ? <CheckIcon className="h-3.5 w-3.5" /> : null}
                          </span>
                          <span>
                            <span className="block text-[14px] font-semibold text-slate-900">
                              {app.label}
                            </span>
                            <span className="block text-[13px] text-slate-500">
                              {app.description}
                            </span>
                          </span>
                        </button>
                        {app.id === 'forms' && checkedApps.has('forms') ? (
                          <div className="pb-3 pl-8">
                            <select
                              value={pickedFormId}
                              onChange={(e) => setPickedFormId(e.target.value)}
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700 outline-none focus:border-[#00896F]"
                            >
                              <option value="">
                                Let AI design a form (submissions go to Website leads)
                              </option>
                              {(leadForms || []).map((f) => (
                                <option key={f._id} value={f._id}>
                                  Use my form: {f.name}
                                </option>
                              ))}
                            </select>
                            {leadForms === null ? (
                              <p className="mt-1 text-[11px] text-slate-400">Loading your forms…</p>
                            ) : leadForms.length === 0 ? (
                              <p className="mt-1 text-[11px] text-slate-400">
                                No Lead Gen Forms yet — create one under Lead Gen Forms to pick it here.
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center justify-between">
                    {!showMoreApps ? (
                      <button
                        type="button"
                        onClick={() => setShowMoreApps(true)}
                        className="text-[13px] font-medium text-slate-600 underline-offset-2 hover:underline"
                      >
                        Show more apps ⌄
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setCheckedApps(new Set());
                          void enterPromptStep();
                        }}
                        className="text-[13px] font-medium text-slate-600 underline-offset-2 hover:underline"
                      >
                        Skip for now
                      </button>
                      <button
                        type="button"
                        onClick={() => void enterPromptStep()}
                        className="rounded-full bg-[#00896F] px-6 py-2 text-[14px] font-semibold text-white transition hover:bg-[#00705c]"
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

            </div>

            {step === 'chat' ? (
              <div className="pt-2">
                <div className="mb-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      sendUserMessage('Help me answer this — suggest a good answer for me.')
                    }
                    className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                  >
                    Help me answer
                  </button>
                  <button
                    type="button"
                    onClick={() => sendUserMessage('I want to skip this question.')}
                    className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                  >
                    Skip question
                  </button>
                  <button
                    type="button"
                    onClick={startQuestions}
                    className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                  >
                    ⎋ End chat
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendUserMessage(input);
                  }}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-[#00896F]/40"
                >
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Write your answer"
                    disabled={sending}
                    className="flex-1 bg-transparent py-1.5 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={sending || !input.trim()}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00896F] text-white transition hover:bg-[#00705c] disabled:opacity-40"
                    aria-label="Send"
                  >
                    <PaperAirplaneIcon className="h-4 w-4 -translate-x-px translate-y-px rotate-45" />
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  })();

  return createPortal(
    <div className="fixed inset-0 z-[6200] flex flex-col bg-[#eef1f6]">
      <AmbientBackdrop themes={catalogThemes} />
      <div className="relative z-10 flex-1 overflow-hidden">{content}</div>
      {step !== 'prompt' ? (
        <p className="relative z-10 pb-4 text-center text-[11px] text-slate-400">
          {usingAi ? 'AI can make mistakes. Always double-check the results.' : 'Theme assistant'}
        </p>
      ) : null}
    </div>,
    document.body
  );
}

export default AiThemeWizard;
