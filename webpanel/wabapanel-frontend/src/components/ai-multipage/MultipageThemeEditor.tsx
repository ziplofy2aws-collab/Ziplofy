'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownIcon,
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  CloudIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  DocumentTextIcon,
  EllipsisHorizontalIcon,
  EyeIcon,
  InformationCircleIcon,
  PlusIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
  Squares2X2Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import MultipageSiteRenderer from './MultipageSiteRenderer';
import type {
  MultipageKey,
  MultipagePalette,
  MultipageSiteData,
} from '@/lib/ai-multipage';

const EDITOR_PALETTES: { id: string; label: string; palette: MultipagePalette }[] = [
  {
    id: 'luxury-navy',
    label: 'Luxury Navy',
    palette: {
      navBg: '#0c1824',
      navText: '#ffffff',
      pageBg: '#f9f8f4',
      surface: '#ffffff',
      text: '#111827',
      muted: '#64748b',
      accent: '#c89b3c',
      buttonBg: '#0c1824',
      buttonText: '#ffffff',
    },
  },
  {
    id: 'emerald-clinical',
    label: 'Emerald Clinical',
    palette: {
      navBg: '#0b2b26',
      navText: '#ffffff',
      pageBg: '#f5f9f8',
      surface: '#ffffff',
      text: '#0f172a',
      muted: '#64748b',
      accent: '#00896f',
      buttonBg: '#00896f',
      buttonText: '#ffffff',
    },
  },
  {
    id: 'royal-academy',
    label: 'Royal Academy',
    palette: {
      navBg: '#111827',
      navText: '#ffffff',
      pageBg: '#f8f9fc',
      surface: '#ffffff',
      text: '#111827',
      muted: '#64748b',
      accent: '#4f46e5',
      buttonBg: '#111827',
      buttonText: '#ffffff',
    },
  },
  {
    id: 'warm-editorial',
    label: 'Neo-Editorial Luxury',
    palette: {
      navBg: '#1f1916',
      navText: '#ffffff',
      pageBg: '#fbf8f3',
      surface: '#ffffff',
      text: '#1c1917',
      muted: '#78716c',
      accent: '#b45309',
      buttonBg: '#1f1916',
      buttonText: '#ffffff',
    },
  },
];

const PAGE_LIST: { key: MultipageKey; label: string }[] = [
  { key: 'main', label: 'Home' },
  { key: 'collection', label: 'Collection' },
  { key: 'booking', label: 'Booking' },
  { key: 'enquiry', label: 'Enquiry' },
  { key: 'login', label: 'Customer Login' },
];

const ZOOM_OPTIONS = [
  { label: 'Fit (100%)', scale: 1 },
  { label: '90%', scale: 0.9 },
  { label: '75%', scale: 0.75 },
  { label: '110%', scale: 1.1 },
];

type ChatMsg = { role: 'user' | 'assistant'; text: string };

type Props = {
  siteData: MultipageSiteData;
  onSiteChange: (next: MultipageSiteData) => void;
  activePage: MultipageKey;
  onPageChange: (page: MultipageKey) => void;
  selectedItemId: string;
  onSelectItem: (itemId: string) => void;
  saving: boolean;
  onSave: () => Promise<void>;
  onRegenerate: () => void;
  onDiscard: () => void;
  onOpenThemes: () => void;
  onRefine: (instruction: string, activePage: MultipageKey) => Promise<{ ok: boolean; note?: string }>;
};

export default function MultipageThemeEditor({
  siteData,
  onSiteChange,
  activePage,
  onPageChange,
  selectedItemId,
  onSelectItem,
  saving,
  onSave,
  onRegenerate,
  onDiscard,
  onOpenThemes,
  onRefine,
}: Props) {
  const [undoStack, setUndoStack] = useState<MultipageSiteData[]>([]);
  const [redoStack, setRedoStack] = useState<MultipageSiteData[]>([]);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [aiSidebarOpen, setAiSidebarOpen] = useState(true);
  const [zoomScale, setZoomScale] = useState(1);

  // Dropdown menus
  const [openMenu, setOpenMenu] = useState<
    null | 'theme' | 'business' | 'brand' | 'zoom' | 'page' | 'pagesRail'
  >(null);

  // Codiic AI sidebar state
  const [aiTab, setAiTab] = useState<'type' | 'suggestions'>('type');
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);

  const applySiteUpdate = (next: MultipageSiteData) => {
    setUndoStack((prev) => [...prev.slice(-19), siteData]);
    setRedoStack([]);
    onSiteChange(next);
  };

  const handleUndo = () => {
    if (!undoStack.length) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, siteData]);
    onSiteChange(prev);
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, siteData]);
    onSiteChange(next);
  };

  const currentPaletteName = useMemo(() => {
    const match = EDITOR_PALETTES.find(
      (ep) => ep.palette.navBg.toLowerCase() === siteData.palette.navBg.toLowerCase()
    );
    return match?.label || 'Neo-Editorial Luxury';
  }, [siteData.palette.navBg]);

  const activePageLabel =
    PAGE_LIST.find((p) => p.key === activePage)?.label || 'Home';

  const pageSuggestions = useMemo(() => {
    if (activePage === 'main') {
      return [
        'Make the hero headline bolder and more luxurious',
        'Update the stats strip with stronger social proof',
        'Rewrite the subheadline to highlight instant online booking',
      ];
    }
    if (activePage === 'collection') {
      return [
        'Add a premium VIP package to the collection',
        'Lower entry prices by 15% for a seasonal launch',
        'Update collection title and subtitle for higher conversion',
      ];
    }
    if (activePage === 'booking') {
      return [
        'Add weekend express time slots on the booking page',
        'Enhance the package highlights and inclusions',
        'Add two new 5-star customer reviews',
      ];
    }
    if (activePage === 'enquiry') {
      return [
        'Update contact hours to 24/7 concierge support',
        'Add a Corporate / Bulk enquiry option to the dropdown',
      ];
    }
    return [
      'Add VIP member perks to the Customer Login portal',
      'Make the login portal copy warmer and more welcoming',
    ];
  }, [activePage]);

  const sendAiInstruction = async (raw: string) => {
    const text = raw.trim();
    if (!text || chatBusy) return;
    setChatInput('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setChatBusy(true);
    setUndoStack((prev) => [...prev.slice(-19), siteData]);
    setRedoStack([]);
    try {
      const res = await onRefine(text, activePage);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.note || `Updated the ${activePageLabel} page based on your request.`,
        },
      ]);
    } finally {
      setChatBusy(false);
    }
  };

  const cyclePage = (dir: -1 | 1) => {
    const idx = PAGE_LIST.findIndex((p) => p.key === activePage);
    const nextIdx = (idx + dir + PAGE_LIST.length) % PAGE_LIST.length;
    onPageChange(PAGE_LIST[nextIdx].key);
  };

  const domainSlug =
    siteData.brandName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'your-domain';

  return (
    <div
      className="fixed inset-0 z-[6200] flex flex-col bg-[#f3f5f8] text-slate-900"
      onClick={() => {
        if (openMenu) setOpenMenu(null);
      }}
    >
      {/* TOP BAR ROW 1 */}
      <header className="relative z-40 flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenThemes}
            className="flex items-center gap-2 text-left"
          >
            <span className="text-[15px] font-bold tracking-wide text-slate-900">CODIIC</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00896F] text-[11px] font-bold text-white">
              C
            </span>
          </button>

          {/* Theme Style Dropdown */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'theme' ? null : 'theme')}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              <span>{currentPaletteName}</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
            </button>
            {openMenu === 'theme' && (
              <div className="absolute left-0 top-9 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                {EDITOR_PALETTES.map((ep) => (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      applySiteUpdate({ ...siteData, palette: ep.palette });
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] text-slate-700 hover:bg-slate-100"
                  >
                    <span>{ep.label}</span>
                    <span className="flex -space-x-1">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white"
                        style={{ backgroundColor: ep.palette.navBg }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white"
                        style={{ backgroundColor: ep.palette.accent }}
                      />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* My Business Dropdown */}
          <div className="relative hidden sm:block" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'business' ? null : 'business')}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              <span>My Business</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
            </button>
            {openMenu === 'business' && (
              <div className="absolute left-0 top-9 w-72 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-500">
                    Business Name
                  </label>
                  <input
                    value={siteData.brandName}
                    onChange={(e) =>
                      applySiteUpdate({ ...siteData, brandName: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-[13px] outline-none focus:border-[#00896F]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-500">
                    Tagline
                  </label>
                  <input
                    value={siteData.tagline}
                    onChange={(e) =>
                      applySiteUpdate({ ...siteData, tagline: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-[13px] outline-none focus:border-[#00896F]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Brand Colors Dropdown */}
          <div className="relative hidden md:block" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'brand' ? null : 'brand')}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              <span>Brand</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
            </button>
            {openMenu === 'brand' && (
              <div className="absolute left-0 top-9 w-64 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <p className="text-[12px] font-semibold text-slate-700">Brand Colors</p>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span>Navbar &amp; Primary</span>
                  <input
                    type="color"
                    value={siteData.palette.navBg}
                    onChange={(e) =>
                      applySiteUpdate({
                        ...siteData,
                        palette: {
                          ...siteData.palette,
                          navBg: e.target.value,
                          buttonBg: e.target.value,
                        },
                      })
                    }
                    className="h-6 w-9 cursor-pointer rounded border border-slate-200"
                  />
                </div>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span>Accent Color</span>
                  <input
                    type="color"
                    value={siteData.palette.accent}
                    onChange={(e) =>
                      applySiteUpdate({
                        ...siteData,
                        palette: { ...siteData.palette, accent: e.target.value },
                      })
                    }
                    className="h-6 w-9 cursor-pointer rounded border border-slate-200"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center Zoom Dropdown */}
        <div className="relative hidden lg:block" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'zoom' ? null : 'zoom')}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[13px] font-medium text-slate-600 hover:bg-slate-100"
          >
            <span>
              {ZOOM_OPTIONS.find((z) => z.scale === zoomScale)?.label || 'Fit (100%)'}
            </span>
            <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
          </button>
          {openMenu === 'zoom' && (
            <div className="absolute left-1/2 top-9 w-36 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
              {ZOOM_OPTIONS.map((z) => (
                <button
                  key={z.label}
                  type="button"
                  onClick={() => {
                    setZoomScale(z.scale);
                    setOpenMenu(null);
                  }}
                  className="block w-full rounded-lg px-3 py-1.5 text-left text-[12.5px] text-slate-700 hover:bg-slate-100"
                >
                  {z.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toast.success('All 5 multipage website features are active!')}
            className="hidden px-2 text-[13px] font-medium text-indigo-600 hover:underline sm:inline"
          >
            Upgrade
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!undoStack.length}
            title="Undo"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
          >
            <ArrowUturnLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!redoStack.length}
            title="Redo"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
          >
            <ArrowUturnRightIcon className="h-4 w-4" />
          </button>
          <span
            title={saving ? 'Saving…' : 'Saved'}
            className="hidden rounded-md p-1.5 text-slate-400 sm:inline-flex"
          >
            <CloudIcon className="h-4 w-4" />
          </span>
          <button
            type="button"
            onClick={() => setPreviewOnly((v) => !v)}
            className={`rounded-md px-2.5 py-1.5 text-[13px] font-medium transition ${
              previewOnly
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {previewOnly ? 'Back to Editor' : 'Preview'}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="rounded-md bg-red-600 px-3.5 py-1.5 text-[13px] font-semibold text-white transition hover:bg-red-700"
          >
            Discard Theme
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-md bg-[#00896F] px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#00705c] disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Update'}
          </button>
        </div>
      </header>

      {/* TOP BAR ROW 2 (Editor Sub-bar) */}
      {!previewOnly && (
        <div className="relative z-30 flex h-10 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3">
          <button
            type="button"
            onClick={() => {
              setAiSidebarOpen(true);
              setAiTab('type');
              setChatInput(`Add a new featured item to the ${activePageLabel} page: `);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <PlusIcon className="h-3.5 w-3.5" /> Add
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[12.5px] font-semibold text-slate-700">Codiic AI</span>
            <button
              type="button"
              onClick={() => setPreviewOnly((v) => !v)}
              title="Toggle Preview"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
            >
              <EyeIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAiSidebarOpen((v) => !v)}
              title="Toggle Codiic AI panel"
              className={`rounded-md p-1 transition ${
                aiSidebarOpen
                  ? 'bg-[#00896F]/10 text-[#00896F]'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <SparklesIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* MAIN BODY: LEFT RAIL + CENTER CANVAS + RIGHT CODIIC AI SIDEBAR */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Vertical Icon Rail */}
        {!previewOnly && (
          <aside className="relative z-30 flex w-11 shrink-0 flex-col items-center justify-between border-r border-slate-200 bg-white py-3">
            <div className="flex flex-col items-center gap-2">
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  title="Pages (5)"
                  onClick={() => setOpenMenu(openMenu === 'pagesRail' ? null : 'pagesRail')}
                  className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <DocumentTextIcon className="h-4 w-4" />
                </button>
                {openMenu === 'pagesRail' && (
                  <div className="absolute left-11 top-0 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                    <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      5 Website Pages
                    </p>
                    {PAGE_LIST.map((pg, idx) => (
                      <button
                        key={pg.key}
                        type="button"
                        onClick={() => {
                          onPageChange(pg.key);
                          setOpenMenu(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] ${
                          activePage === pg.key
                            ? 'bg-[#00896F]/10 font-semibold text-[#00896F]'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span>
                          {idx + 1}. {pg.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                title="Previous Page"
                onClick={() => cyclePage(-1)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowUpIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Next Page"
                onClick={() => cyclePage(1)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowDownIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Regenerate Site"
                onClick={onRegenerate}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <EllipsisHorizontalIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                title="Open Themes"
                onClick={onOpenThemes}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <Squares2X2Icon className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Help"
                onClick={() => {
                  setAiSidebarOpen(true);
                  setMessages((prev) => [
                    ...prev,
                    {
                      role: 'assistant',
                      text: 'Switch between all 5 pages (Home, Collection, Booking, Enquiry, Customer Login) using the Page dropdown above the preview, or type any edit in Codiic AI.',
                    },
                  ]);
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <QuestionMarkCircleIcon className="h-4 w-4" />
              </button>
            </div>
          </aside>
        )}

        {/* Center Browser-Frame Canvas */}
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#f3f5f8]">
          {/* Browser Chrome Bar */}
          {!previewOnly && (
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>

                {/* Page: Home dropdown */}
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'page' ? null : 'page')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12.5px] font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <span>Page: {activePageLabel}</span>
                    <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                  {openMenu === 'page' && (
                    <div className="absolute left-0 top-9 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      {PAGE_LIST.map((pg, idx) => (
                        <button
                          key={pg.key}
                          type="button"
                          onClick={() => {
                            onPageChange(pg.key);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-[13px] ${
                            activePage === pg.key
                              ? 'bg-[#00896F]/10 font-semibold text-[#00896F]'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span>
                            {idx + 1}. {pg.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden items-center gap-1.5 text-[12px] text-slate-500 xl:flex">
                  <InformationCircleIcon className="h-4 w-4 text-[#00896F]" />
                  <span>{domainSlug}.com is available!</span>
                  <button
                    type="button"
                    onClick={() => toast.success('Connect Domain is available once you publish your site.')}
                    className="font-medium text-slate-700 underline underline-offset-2 hover:text-[#00896F]"
                  >
                    Connect Domain
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMobilePreview(false)}
                  title="Desktop"
                  className={`rounded-md p-1.5 ${
                    !mobilePreview
                      ? 'bg-[#00896F]/15 text-[#00896F]'
                      : 'text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <ComputerDesktopIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePreview(true)}
                  title="Mobile"
                  className={`rounded-md p-1.5 ${
                    mobilePreview
                      ? 'bg-[#00896F]/15 text-[#00896F]'
                      : 'text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <DevicePhoneMobileIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Live 5-Page Site Renderer */}
          <div className="flex-1 overflow-y-auto">
            <div
              style={
                zoomScale !== 1
                  ? {
                      transform: `scale(${zoomScale})`,
                      transformOrigin: 'top center',
                      width: `${100 / zoomScale}%`,
                    }
                  : undefined
              }
            >
              <MultipageSiteRenderer
                site={siteData}
                activePage={activePage}
                selectedItemId={selectedItemId}
                mobile={mobilePreview}
                onNavigate={(page, itemId) => {
                  if (itemId) onSelectItem(itemId);
                  onPageChange(page);
                }}
              />
            </div>
          </div>
        </section>

        {/* Right Collapsible Codiic AI Assistant Sidebar */}
        {!previewOnly && aiSidebarOpen && (
          <aside className="flex w-[330px] shrink-0 flex-col border-l border-slate-200 bg-white">
            {/* Sidebar Header */}
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-100 px-4">
              <span className="text-[13.5px] font-semibold text-slate-900">Codiic AI</span>
              <div className="flex items-center gap-1.5 text-slate-400">
                <button
                  type="button"
                  title="New chat"
                  onClick={() => setMessages([])}
                  className="rounded p-1 hover:bg-slate-100 hover:text-slate-700"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Preview site"
                  onClick={() => setPreviewOnly(true)}
                  className="rounded p-1 hover:bg-slate-100 hover:text-slate-700"
                >
                  <EyeIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Close Codiic AI"
                  onClick={() => setAiSidebarOpen(false)}
                  className="rounded p-1 hover:bg-slate-100 hover:text-slate-700"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Sidebar Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-5">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-[#4ade80] shadow-sm">
                    <SparklesIcon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-[17px] font-semibold text-blue-600">
                    Hello {siteData.brandName}
                  </h2>
                  <p className="mt-1 text-[13.5px] text-slate-600">What can I help you with?</p>

                  {/* 2x2 Action Pills */}
                  <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={onRegenerate}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <ArrowPathIcon className="h-3.5 w-3.5" /> Generate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAiTab('type');
                        setChatInput(`Add a new item on the ${activePageLabel} page: `);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <PlusIcon className="h-3.5 w-3.5" /> Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenMenu('theme')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <SparklesIcon className="h-3.5 w-3.5" /> Design
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setMessages([
                          {
                            role: 'assistant',
                            text: 'Use "Page: Home" at the top of the canvas to inspect all 5 generated pages (Home, Collection, Booking, Enquiry, Customer Login), or ask me below to customize headlines, packages, pricing, or colors.',
                          },
                        ])
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <QuestionMarkCircleIcon className="h-3.5 w-3.5" /> How to?
                    </button>
                  </div>

                  {/* What's next section */}
                  <div className="mt-7 w-full text-left">
                    <p className="text-[13px] font-semibold text-slate-800">
                      What&apos;s next for your site?
                    </p>
                    <button
                      type="button"
                      onClick={onOpenThemes}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#00896F] py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#00705c]"
                    >
                      Open Themes →
                    </button>

                    <div className="mt-4 space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Jump to page
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {PAGE_LIST.map((pg) => (
                          <button
                            key={pg.key}
                            type="button"
                            onClick={() => onPageChange(pg.key)}
                            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
                              activePage === pg.key
                                ? 'border-[#00896F] bg-[#00896F]/10 text-[#00896F]'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {pg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                        m.role === 'user'
                          ? 'ml-6 bg-[#00896F] text-white'
                          : 'mr-4 bg-slate-100 text-slate-800'
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                  {chatBusy && (
                    <div className="mr-4 rounded-2xl bg-slate-100 px-3.5 py-2.5 text-[12.5px] text-slate-500">
                      Applying your changes to {activePageLabel}…
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Composer */}
            <div className="border-t border-slate-100 p-3.5">
              {/* Type | Suggestions toggle */}
              <div className="mb-3 grid grid-cols-2 rounded-full bg-slate-100 p-0.5 text-[12.5px] font-medium">
                <button
                  type="button"
                  onClick={() => setAiTab('type')}
                  className={`rounded-full py-1.5 transition ${
                    aiTab === 'type' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Type
                </button>
                <button
                  type="button"
                  onClick={() => setAiTab('suggestions')}
                  className={`rounded-full py-1.5 transition ${
                    aiTab === 'suggestions'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Suggestions
                </button>
              </div>

              {aiTab === 'suggestions' ? (
                <div className="mb-2 space-y-1.5">
                  {pageSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={chatBusy}
                      onClick={() => sendAiInstruction(s)}
                      className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-[12px] text-slate-700 transition hover:border-[#00896F] hover:bg-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAiInstruction(chatInput);
                  }}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm focus-within:border-[#00896F]"
                >
                  <button
                    type="button"
                    onClick={() => setAiTab('suggestions')}
                    className="text-slate-400 hover:text-slate-700"
                    title="View suggestions"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={chatBusy}
                    placeholder="Ask me to change anything..."
                    className="min-w-0 flex-1 bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={chatBusy || !chatInput.trim()}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00896F] text-white transition hover:bg-[#00705c] disabled:opacity-40"
                  >
                    <SparklesIcon className="h-4 w-4" />
                  </button>
                </form>
              )}

              <p className="mt-2.5 text-center text-[10.5px] text-slate-400">
                AI can make mistakes. Always double-check the results.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
