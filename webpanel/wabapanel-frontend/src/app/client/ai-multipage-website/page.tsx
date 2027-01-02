'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowUpIcon,
  ArrowUpTrayIcon,
  CheckIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import MultipageSiteRenderer from '@/components/ai-multipage/MultipageSiteRenderer';
import {
  generateMultipageSite,
  listMultipageSites,
  refineMultipageSite,
  saveMultipageSite,
  type MultipageKey,
  type MultipageSiteData,
  type SavedMultipageSite,
} from '@/lib/ai-multipage';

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

const SITE_TYPE_OPTIONS = [
  'Online store',
  'Education & courses',
  'Medical & health',
  'Tour & travel',
] as const;

const ENGAGEMENT_OPTIONS = [
  'Buy products',
  'Book appointments',
  'Book services',
] as const;

const PALETTE_OPTIONS = [
  { id: 'luxury-navy', label: 'Luxury Navy', swatches: ['#0c1824', '#c89b3c', '#f9f8f4'] },
  { id: 'emerald-clinical', label: 'Emerald Clinical', swatches: ['#0b2b26', '#00896f', '#f5f9f8'] },
  { id: 'royal-academy', label: 'Royal Academy', swatches: ['#111827', '#4f46e5', '#f8f9fc'] },
  { id: 'warm-editorial', label: 'Warm Editorial', swatches: ['#1f1916', '#b45309', '#fbf8f3'] },
] as const;

const GEN_STAGES = [
  'Designing Main Page',
  'Building Collection & Filter Page',
  'Creating Booking & Checkout Page',
  'Setting up Enquiry Page',
  'Adding Customer Login Portal',
];

const PAGE_TABS: { key: MultipageKey; label: string }[] = [
  { key: 'main', label: '1. Main Page' },
  { key: 'collection', label: '2. Collection' },
  { key: 'booking', label: '3. Booking' },
  { key: 'enquiry', label: '4. Enquiry' },
  { key: 'login', label: '5. Customer Login' },
];

export default function AiMultipageWebsitePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<'welcome' | 'questions' | 'prompt' | 'generating' | 'studio'>('welcome');
  const [qIndex, setQIndex] = useState(0);

  // Inputs
  const [siteAbout, setSiteAbout] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [engagements, setEngagements] = useState<string[]>(['Buy products', 'Book appointments']);
  const [paletteId, setPaletteId] = useState<string>('luxury-navy');
  const [sitePrompt, setSitePrompt] = useState('');

  // Generation & studio state
  const [genStage, setGenStage] = useState(0);
  const [siteData, setSiteData] = useState<MultipageSiteData | null>(null);
  const [savedSiteId, setSavedSiteId] = useState<string | undefined>(undefined);
  const [savedSites, setSavedSites] = useState<SavedMultipageSite[]>([]);
  const [activePage, setActivePage] = useState<MultipageKey>('main');
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refinePrompt, setRefinePrompt] = useState('');
  const [refining, setRefining] = useState(false);

  useEffect(() => {
    setMounted(true);
    listMultipageSites()
      .then((rows) => setSavedSites(rows))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (step !== 'generating') return;
    setGenStage(0);
    const id = window.setInterval(() => {
      setGenStage((prev) => (prev + 1) % GEN_STAGES.length);
    }, 1100);
    return () => window.clearInterval(id);
  }, [step]);

  const toggleEngagement = (val: string) => {
    setEngagements((prev) =>
      prev.includes(val) ? (prev.length > 1 ? prev.filter((x) => x !== val) : prev) : [...prev, val]
    );
  };

  const buildDefaultPrompt = () => {
    const category = siteAbout || 'Online store';
    const name = businessName.trim() || `my ${category.toLowerCase()} brand`;
    const styleLabel = PALETTE_OPTIONS.find((p) => p.id === paletteId)?.label || 'Luxury Navy';
    const goals = engagements.join(', ').toLowerCase();
    const extra = description.trim() ? ` ${description.trim()}` : '';
    return `Create a complete, high-converting 5-page website for ${name} in the ${category} space with a ${styleLabel} visual aesthetic.${extra} Design an editorial Main Page with featured highlights and social proof, a filterable Collection Page with category, type, and price range controls, an interactive Booking & Detail Page so customers can ${goals}, a dedicated Enquiry Page with contact strip and inquiry form, and a Customer Login Page with Sign In and Create Account portal access.`;
  };

  const openPromptScreen = () => {
    setSitePrompt(buildDefaultPrompt());
    setStep('prompt');
  };

  const runGenerate = async (overrideCategory?: string) => {
    const category = overrideCategory || siteAbout || 'Online store';
    setStep('generating');
    try {
      const res = await generateMultipageSite({
        category,
        businessName: businessName.trim(),
        engagement: engagements,
        description: description.trim(),
        paletteId,
        prompt: sitePrompt.trim() || undefined,
      });
      setSiteData(res.siteData);
      setSavedSiteId(undefined);
      setActivePage('main');
      setSelectedItemId(res.siteData.collection.items?.[0]?.id || '');
      setStep('studio');
      toast.success(
        res.ai
          ? 'Generated your 5-page AI website!'
          : 'Generated your 5-page website!'
      );
    } catch (err) {
      toast.error((err as Error)?.message || 'Could not generate website');
      setStep('questions');
    }
  };

  const handleSave = async () => {
    if (!siteData || saving) return;
    setSaving(true);
    try {
      const doc = await saveMultipageSite({
        id: savedSiteId,
        businessName: siteData.brandName,
        category: siteAbout || siteData.category,
        engagement: engagements,
        description,
        status: 'published',
        siteData,
      });
      setSavedSiteId(doc._id);
      setSavedSites((prev) => [doc, ...prev.filter((s) => s._id !== doc._id)]);
      toast.success('5-page website saved!');
    } catch {
      toast.error('Failed to save website');
    } finally {
      setSaving(false);
    }
  };

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteData || !refinePrompt.trim() || refining) return;
    setRefining(true);
    try {
      const res = await refineMultipageSite({
        siteData,
        instruction: refinePrompt.trim(),
        activePage,
      });
      setSiteData(res.siteData);
      setRefinePrompt('');
      toast.success(res.note || 'Updated website');
    } catch {
      toast.error('Could not apply AI edit');
    } finally {
      setRefining(false);
    }
  };

  const openSavedSite = (doc: SavedMultipageSite) => {
    setSiteData(doc.siteData);
    setSavedSiteId(doc._id);
    setSiteAbout(doc.category);
    setBusinessName(doc.businessName);
    setEngagements(doc.engagement?.length ? doc.engagement : ['Buy products']);
    setActivePage('main');
    setSelectedItemId(doc.siteData.collection.items?.[0]?.id || '');
    setStep('studio');
  };

  if (!mounted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-neutral-500">Loading AI Multipage Website…</p>
      </div>
    );
  }

  /* ---------- Full-screen Interactive 5-Page Studio ---------- */
  if (step === 'studio' && siteData) {
    return createPortal(
      <div className="fixed inset-0 z-[6200] flex flex-col bg-slate-100">
        {/* Studio Toolbar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStep('welcome')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <ArrowLeftIcon className="h-4 w-4" /> Wizard
            </button>
            <div className="h-4 w-px bg-slate-200" />
            <span className="text-[14px] font-semibold text-slate-900">{siteData.brandName}</span>
          </div>

          {/* 5-Page Switcher */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            {PAGE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActivePage(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition ${
                  activePage === tab.key
                    ? 'bg-white text-[#00896F] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Preview + Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => setMobilePreview(false)}
                title="Desktop view"
                className={`rounded-md p-1.5 ${!mobilePreview ? 'bg-slate-100 text-slate-900' : 'text-slate-400'}`}
              >
                <ComputerDesktopIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobilePreview(true)}
                title="Mobile view"
                className={`rounded-md p-1.5 ${mobilePreview ? 'bg-slate-100 text-slate-900' : 'text-slate-400'}`}
              >
                <DevicePhoneMobileIcon className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => runGenerate()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowPathIcon className="h-3.5 w-3.5" /> Regenerate
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00896F] px-4 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-[#00705c] disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Site'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/client/themes')}
              className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-slate-500 hover:bg-slate-100"
            >
              Exit
            </button>
          </div>
        </header>

        {/* Live 5-Page Canvas */}
        <main className="flex-1 overflow-y-auto">
          <MultipageSiteRenderer
            site={siteData}
            activePage={activePage}
            selectedItemId={selectedItemId}
            mobile={mobilePreview}
            onNavigate={(page, itemId) => {
              if (itemId) setSelectedItemId(itemId);
              setActivePage(page);
            }}
          />
        </main>

        {/* Bottom AI Edit Bar */}
        <form
          onSubmit={handleRefine}
          className="flex items-center gap-2.5 border-t border-slate-200 bg-white px-4 py-2.5"
        >
          <SparklesIcon className="h-4 w-4 shrink-0 text-[#00896F]" />
          <input
            value={refinePrompt}
            onChange={(e) => setRefinePrompt(e.target.value)}
            placeholder={`Ask AI to edit ${PAGE_TABS.find((t) => t.key === activePage)?.label || 'this site'} (e.g. "Change headline, update prices, or switch accent to gold")…`}
            disabled={refining}
            className="flex-1 bg-transparent text-[13.5px] text-slate-800 outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={refining || !refinePrompt.trim()}
            className="rounded-full bg-[#00896F] px-4 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-[#00705c] disabled:opacity-40"
          >
            {refining ? 'Applying…' : 'Apply AI Edit'}
          </button>
        </form>
      </div>,
      document.body
    );
  }

  /* ---------- Welcome / Questionnaire / Generating Shell ---------- */
  return createPortal(
    <div className="fixed inset-0 z-[6200] flex flex-col bg-[#eef1f6]">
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
        {FLOAT_CARD_SPOTS.map((spot, i) => (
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
            <div className="h-[132px] w-full bg-gradient-to-br from-[#00896F]/25 via-white to-slate-200" />
          </div>
        ))}
      </div>

      <div className="relative z-10 flex-1 overflow-hidden">
        {step === 'welcome' && (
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
                onClick={() => {
                  setQIndex(0);
                  setStep('questions');
                }}
                className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
              >
                Skip
              </button>
            </div>
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6">
              <div className="w-full max-w-[560px] rounded-2xl bg-white px-10 py-12 text-center shadow-lg ring-1 ring-slate-200/70">
                <div className="mx-auto mb-5 flex h-8 w-8 items-center justify-center">
                  <SparklesIcon className="h-7 w-7 text-[#00896F]" />
                </div>
                <h1 className="text-[30px] font-semibold tracking-tight text-slate-900">
                  Bring your multipage sites here
                </h1>
                <p className="mx-auto mt-3 max-w-[400px] text-[15px] leading-relaxed text-slate-600">
                  Build a complete 5-page website — Main, Collection, Booking, Enquiry &amp; Customer Login.
                </p>
                <div className="mt-8 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setQIndex(0);
                      setStep('questions');
                    }}
                    className="rounded-full bg-[#00896F] px-8 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c]"
                  >
                    Let&apos;s Go
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQIndex(0);
                      setStep('questions');
                    }}
                    className="text-[15px] font-medium text-slate-700 underline-offset-2 hover:underline"
                  >
                    Skip the Chat
                  </button>
                </div>
                <div className="mt-5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#00896F]">
                    <ArrowUpTrayIcon className="h-4 w-4" /> Have a theme file? Upload it — AI makes it editable
                    <input type="file" accept=".json,.html,.htm" className="hidden" />
                  </label>
                </div>
              </div>

              {savedSites.length > 0 && (
                <div className="w-full max-w-[560px] rounded-2xl bg-white/85 px-5 py-4 shadow-sm ring-1 ring-slate-200/70 backdrop-blur">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">
                    Recent Multipage Websites
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {savedSites.slice(0, 4).map((doc) => (
                      <button
                        key={doc._id}
                        type="button"
                        onClick={() => openSavedSite(doc)}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-800 hover:border-[#00896F] hover:text-[#00896F]"
                      >
                        <span>{doc.businessName}</span>
                        <span className="text-[11px] text-slate-400">• {doc.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'questions' && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-8 pt-5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => (qIndex === 0 ? setStep('welcome') : setQIndex((i) => i - 1))}
                  className="inline-flex items-center gap-1 text-[14px] font-medium text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeftIcon className="h-4 w-4" /> Back
                </button>
                <span className="text-[15px] font-semibold tracking-wide text-slate-900">CODIIC</span>
              </div>
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => router.push('/client/dashboard')}
                  className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
                >
                  Skip to Dashboard →
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/client/themes')}
                  className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
                >
                  Exit to Themes
                </button>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center px-6">
              <div className="w-full max-w-[680px]">
                <div className="mb-8 h-0.5 w-full overflow-hidden rounded bg-slate-200">
                  <div
                    className="h-full bg-[#00896F] transition-all"
                    style={{ width: `${((qIndex + 1) / 3) * 100}%` }}
                  />
                </div>

                {qIndex === 0 && (
                  <>
                    <h1 className="text-[34px] font-semibold tracking-tight text-slate-900">
                      First, what is your site all about?
                    </h1>
                    <input
                      value={siteAbout}
                      onChange={(e) => setSiteAbout(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setQIndex(1);
                      }}
                      placeholder="A multipage website for..."
                      autoFocus
                      className="mt-8 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-[15px] text-slate-900 shadow-sm outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/25"
                    />
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {SITE_TYPE_OPTIONS.map((chip) => {
                        const active = siteAbout === chip;
                        return (
                          <button
                            key={chip}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSiteAbout(chip);
                              setQIndex(1);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] transition ${
                              active
                                ? 'border-[#00896F] bg-[#00896F]/10 font-semibold text-[#00896F]'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {qIndex === 1 && (
                  <>
                    <h1 className="text-[34px] font-semibold tracking-tight text-slate-900">
                      What&apos;s your business name &amp; offering?
                    </h1>
                    <input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Business name (e.g. Vayora Store, Aurelia Clinic, Lumina Academy)"
                      autoFocus
                      className="mt-7 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-[15px] text-slate-900 shadow-sm outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/25"
                    />
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Briefly describe your products, courses, or medical services…"
                      className="mt-3.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[14.5px] text-slate-900 shadow-sm outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/25"
                    />
                  </>
                )}

                {qIndex === 2 && (
                  <>
                    <h1 className="text-[34px] font-semibold tracking-tight text-slate-900">
                      How will customers use your platform?
                    </h1>
                    <p className="mt-2 text-[14.5px] text-slate-500">
                      Your 5-page site includes Main, Collection, Booking, Enquiry, and Customer Login pages.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2.5">
                      {ENGAGEMENT_OPTIONS.map((opt) => {
                        const active = engagements.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleEngagement(opt)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] transition ${
                              active
                                ? 'border-[#00896F] bg-[#00896F]/10 font-semibold text-[#00896F]'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {active && <CheckIcon className="h-3.5 w-3.5" />}
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-7">
                      <p className="text-[13px] font-semibold text-slate-700">Visual Style</p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {PALETTE_OPTIONS.map((pal) => {
                          const active = paletteId === pal.id;
                          return (
                            <button
                              key={pal.id}
                              type="button"
                              onClick={() => setPaletteId(pal.id)}
                              className={`flex items-center gap-2 rounded-xl border bg-white px-3 py-2.5 text-left text-[12.5px] font-medium transition ${
                                active
                                  ? 'border-[#00896F] ring-2 ring-[#00896F]/25'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <span className="flex -space-x-1">
                                {pal.swatches.map((hex) => (
                                  <span
                                    key={hex}
                                    className="h-4 w-4 rounded-full border border-white shadow-sm"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </span>
                              <span className="truncate text-slate-800">{pal.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                <div className="mt-12 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={qIndex === 0}
                    onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  >
                    <ArrowLeftIcon className="h-4 w-4" /> Back
                  </button>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => (qIndex < 2 ? setQIndex((i) => i + 1) : openPromptScreen())}
                      className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      onClick={() => (qIndex < 2 ? setQIndex((i) => i + 1) : openPromptScreen())}
                      className="rounded-full bg-[#00896F] px-7 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#00705c]"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'prompt' && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-8 pt-5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setQIndex(2);
                    setStep('questions');
                  }}
                  className="inline-flex items-center gap-1 text-[14px] font-medium text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeftIcon className="h-4 w-4" /> Back
                </button>
                <span className="text-[15px] font-semibold tracking-wide text-slate-900">CODIIC</span>
              </div>
              <button
                type="button"
                onClick={() => router.push('/client/themes')}
                className="text-[14px] font-medium text-slate-600 underline-offset-2 hover:underline"
              >
                Exit to Themes
              </button>
            </div>

            <div className="flex flex-1 items-center justify-center px-6">
              <div className="w-full max-w-[760px]">
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm">
                    <SparklesIcon className="h-5 w-5" />
                  </span>
                  <h1 className="text-[24px] font-semibold tracking-tight text-slate-900 sm:text-[26px]">
                    Here&apos;s your prompt.{' '}
                    <span className="text-[#00896F]">
                      Edit anything, then I&apos;ll generate your site.
                    </span>
                  </h1>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200/70">
                  <textarea
                    rows={7}
                    value={sitePrompt}
                    onChange={(e) => setSitePrompt(e.target.value)}
                    placeholder="Describe the 5-page website you want to generate..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-[15px] leading-relaxed text-slate-800 outline-none focus:border-[#00896F] focus:ring-2 focus:ring-[#00896F]/20"
                  />

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-5 text-[13.5px] font-medium text-slate-600">
                      <button
                        type="button"
                        onClick={() => {
                          const url = window.prompt('Enter a reference website URL:');
                          if (url?.trim()) {
                            setSitePrompt((prev) => `${prev}\n\nReference website style: ${url.trim()}`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-[#00896F]"
                      >
                        <GlobeAltIcon className="h-4 w-4" /> Create from URL
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[#00896F]">
                        <ArrowUpTrayIcon className="h-4 w-4" /> Upload theme
                        <input type="file" accept=".json,.html,.htm" className="hidden" />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => runGenerate()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#00896F] px-7 py-2.5 text-[14.5px] font-semibold text-white shadow-sm transition hover:bg-[#00705c]"
                    >
                      <span>Generate Site</span>
                      <ArrowUpIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'generating' && (
          <div className="flex h-full flex-col items-center justify-center px-6">
            <div className="w-full max-w-[460px] rounded-2xl bg-white px-8 py-10 text-center shadow-lg ring-1 ring-slate-200/70">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#00896F]/10">
                <SparklesIcon className="h-6 w-6 animate-pulse text-[#00896F]" />
              </div>
              <h2 className="mt-5 text-[22px] font-semibold text-slate-900">
                Building your 5-page website…
              </h2>
              <p className="mt-2 text-[14px] font-medium text-[#00896F]">{GEN_STAGES[genStage]}</p>
              <div className="mt-6 space-y-2 text-left text-[12.5px] text-slate-500">
                {GEN_STAGES.map((stage, idx) => (
                  <div key={stage} className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        idx <= genStage ? 'bg-[#00896F]' : 'bg-slate-200'
                      }`}
                    />
                    <span className={idx === genStage ? 'font-semibold text-slate-800' : ''}>
                      {stage}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="relative z-10 pb-4 text-center text-[11px] text-slate-400">
        AI can make mistakes. Always double-check the results.
      </p>
    </div>,
    document.body
  );
}
