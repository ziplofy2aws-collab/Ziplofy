'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowLeftRight, Check, ChevronDown, Moon, Palette, SlidersHorizontal, Sun, Shapes, Shuffle, RotateCcw, X } from 'lucide-react';
import { LayoutDashboard, Users, MessageCircle, Settings } from './DashboardIconPacks';
import { ICON_PACKS, DEFAULT_ICONS, applyIconSettings, readIconSettings, type IconSettings } from './dashboard-icon-settings';
import { ARTWORKS, createDashboardRestyle, type Artwork } from './dashboard-restyle';
import { playDashboardThemeWave } from './dashboard-theme-wave';
import { useDashboardNavigation } from './dashboard-navigation';

const THEMES = [
  { id: 'studio', name: 'Studio', colors: ['#eee9df', '#f5f0e5', '#df824f'] },
  { id: 'day', name: 'Daylight', colors: ['#ffffff', '#f1f5f9', '#2563eb'] },
  { id: 'night', name: 'Midnight', colors: ['#192235', '#0b1220', '#818cf8'] },
  { id: 'plain', name: 'Minimal', colors: ['#ffffff', '#e9eaec', '#374151'] },
  { id: 'mint', name: 'Mint Breeze', colors: ['#d7f5e5', '#eefbf7', '#00896f'] },
  { id: 'ocean', name: 'Ocean Blue', colors: ['#cde9ff', '#eef5ff', '#2563eb'] },
  { id: 'lavender', name: 'Lavender', colors: ['#e7ddff', '#f5efff', '#7c3aed'] },
  { id: 'rose', name: 'Rose Quartz', colors: ['#ffdae5', '#fff1f5', '#be185d'] },
  { id: 'sunset', name: 'Golden Hour', colors: ['#ffe0bd', '#fff5e5', '#b45309'] },
  { id: 'aurora', name: 'Aurora', colors: ['#d0f6f5', '#e8edff', '#0e7490'] },
] as const;

type ThemeId = typeof THEMES[number]['id'] | 'custom';
type CustomTheme = { primary: string; secondary: string; mode: 'solid' | 'gradient'; angle: number; intensity: number; artwork: Artwork };
const DEFAULT_THEME: ThemeId = 'studio';
const DEFAULT_CUSTOM: CustomTheme = { primary: '#0ea5a2', secondary: '#8b5cf6', mode: 'gradient', angle: 135, intensity: 28, artwork: 'none' };
const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
function isThemeId(value: string | null): value is ThemeId { return value === 'custom' || THEMES.some((theme) => theme.id === value); }
function readCustom(value: string | null): CustomTheme {
  if (!value) return DEFAULT_CUSTOM;
  try {
    const c = JSON.parse(value) as Partial<CustomTheme> | null;
    if (!c) return DEFAULT_CUSTOM;
    return {
      primary: isHex(c.primary) ? c.primary : DEFAULT_CUSTOM.primary,
      secondary: isHex(c.secondary) ? c.secondary : DEFAULT_CUSTOM.secondary,
      mode: c.mode === 'solid' ? 'solid' : 'gradient',
      angle: typeof c.angle === 'number' && Number.isFinite(c.angle) ? Math.max(0, Math.min(360, c.angle)) : DEFAULT_CUSTOM.angle,
      intensity: typeof c.intensity === 'number' && Number.isFinite(c.intensity) ? Math.max(8, Math.min(45, c.intensity)) : DEFAULT_CUSTOM.intensity,
      artwork: ARTWORKS.some((item) => item.id === c.artwork) ? c.artwork! : 'none',
    };
  } catch { return DEFAULT_CUSTOM; }
}
// Preserve the chosen hue while darkening light accents enough for white CTA text.
function accessibleAccent(hex: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminance = (channels: number[]) => channels.reduce((sum, channel, i) => {
    const c = channel / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
  let factor = 1;
  while ((1.05 / (luminance(rgb.map((v) => Math.round(v * factor))) + 0.05)) < 4.5 && factor > 0.1) factor -= 0.02;
  return '#' + rgb.map((v) => Math.round(v * factor).toString(16).padStart(2, '0')).join('');
}
const CUSTOM_PROPERTIES = ['--dt-custom-primary', '--dt-custom-secondary', '--dt-custom-accent', '--dt-custom-accent-end', '--dt-custom-angle', '--dt-custom-intensity'];
function applyCustom(custom: CustomTheme | null) {
  const body = document.body;
  if (!custom) {
    CUSTOM_PROPERTIES.forEach((property) => body.style.removeProperty(property));
    delete body.dataset.dashboardGradient;
    delete body.dataset.dashboardArtwork;
    return;
  }
  const secondary = custom.mode === 'solid' ? custom.primary : custom.secondary;
  body.style.setProperty('--dt-custom-primary', custom.primary);
  body.style.setProperty('--dt-custom-secondary', secondary);
  body.style.setProperty('--dt-custom-accent', accessibleAccent(custom.primary));
  body.style.setProperty('--dt-custom-accent-end', accessibleAccent(secondary));
  body.style.setProperty('--dt-custom-angle', custom.angle + 'deg');
  body.style.setProperty('--dt-custom-intensity', custom.intensity + '%');
  body.dataset.dashboardGradient = custom.mode;
  body.dataset.dashboardArtwork = custom.artwork;
}
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [draft, setDraft] = useState(value.toUpperCase());
  useEffect(() => setDraft(value.toUpperCase()), [value]);
  return (
    <div className="dashboard-custom-color">
      <label className="dashboard-custom-color-label">{label}</label>
      <div className="dashboard-custom-color-field">
        <input type="color" aria-label={label + ' picker'} value={value} onChange={(event) => onChange(event.target.value)} />
        <input type="text" aria-label={label + ' hex code'} value={draft} maxLength={7} spellCheck={false} onChange={(event) => {
          const text = event.target.value;
          setDraft(text);
          if (isHex(text)) onChange(text.toLowerCase());
        }} onBlur={() => setDraft(value.toUpperCase())} />
      </div>
    </div>
  );
}

export default function DashboardThemePicker({ userId }: { userId?: string }) {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [custom, setCustom] = useState<CustomTheme>(DEFAULT_CUSTOM);
  const [icons, setIcons] = useState<IconSettings>(DEFAULT_ICONS);
  const [tab, setTab] = useState<'presets' | 'custom' | 'icons' | 'layout'>('presets');
  const [navPosition,chooseNavPosition] = useDashboardNavigation(userId);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const lastLight = useRef<ThemeId>(DEFAULT_THEME);
  const wave = useRef<AbortController | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const storageKey = 'codiic.dashboard.theme.' + (userId || 'local');

  useEffect(() => {
    let selected: ThemeId = DEFAULT_THEME;
    let savedCustom = DEFAULT_CUSTOM;
    let savedIcons = DEFAULT_ICONS;
    try {
      const saved = localStorage.getItem(storageKey);
      const previousLight = localStorage.getItem(storageKey + '.light');
      savedCustom = readCustom(localStorage.getItem(storageKey + '.custom'));
      savedIcons = readIconSettings(localStorage.getItem(storageKey + '.icons'));
      if (isThemeId(saved)) selected = saved;
      lastLight.current = isThemeId(previousLight) && previousLight !== 'night' ? previousLight : DEFAULT_THEME;
    } catch { /* storage may be disabled */ }
    if (selected !== 'night') lastLight.current = selected;
    setTheme(selected);
    setCustom(savedCustom);
    setIcons(savedIcons);
    setTab(selected === 'custom' ? 'custom' : 'presets');
    setReady(true);
    const root = document.documentElement;
    const previousDark = root.classList.contains('dark');
    document.body.dataset.dashboardTheme = selected;
    applyCustom(selected === 'custom' ? savedCustom : null);
    applyIconSettings(savedIcons);
    root.classList.toggle('dark', selected === 'night');
    return () => {
      wave.current?.abort();
      wave.current = null;
      delete document.body.dataset.dashboardTheme;
      applyCustom(null);
      applyIconSettings(null);
      root.classList.toggle('dark', previousDark);
      setReady(false);
    };
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    document.body.dataset.dashboardTheme = theme;
    applyCustom(theme === 'custom' ? custom : null);
    document.documentElement.classList.toggle('dark', theme === 'night');
  }, [theme, custom, ready]);

  useEffect(() => {
    if (ready) applyIconSettings(icons);
  }, [icons, ready]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function choose(next: ThemeId) {
    if (next !== 'night') lastLight.current = next;
    setTheme(next);
    try {
      localStorage.setItem(storageKey, next);
      localStorage.setItem(storageKey + '.light', lastLight.current);
    } catch { /* still apply for this session */ }
  }

  function chooseWithWave(next: ThemeId, origin: HTMLElement) {
    if (next === theme || wave.current) return;
    if ((next === 'night') === (theme === 'night')) { choose(next); return; }
    const controller = new AbortController();
    wave.current = controller;
    void playDashboardThemeWave(origin, next === 'night', () => {
      // Flush React and the body palette together before the browser captures
      // the new dashboard snapshot; no intermediate light/dark frame.
      flushSync(() => choose(next));
      document.body.dataset.dashboardTheme = next;
      applyCustom(next === 'custom' ? custom : null);
      document.documentElement.classList.toggle('dark', next === 'night');
    }, controller.signal).finally(() => {
      if (wave.current === controller) wave.current = null;
    });
  }

  function updateCustom(patch: Partial<CustomTheme>) {
    const next = { ...custom, ...patch };
    setCustom(next);
    choose('custom');
    try { localStorage.setItem(storageKey + '.custom', JSON.stringify(next)); } catch { /* session-only */ }
  }

  function updateIcons(patch: Partial<IconSettings>) {
    const next = { ...icons, ...patch };
    setIcons(next);
    try { localStorage.setItem(storageKey + '.icons', JSON.stringify(next)); } catch { /* session-only */ }
  }

  function restyle() {
    const generated = createDashboardRestyle(custom.primary);
    updateCustom(generated.theme);
    updateIcons(generated.icons);
    setTab('custom');
  }

  const current = theme === 'custom' ? { name: 'Custom', colors: [custom.primary, custom.secondary, accessibleAccent(custom.primary)] } : (THEMES.find((item) => item.id === theme) || THEMES[0]);
  const preview = custom.mode === 'solid' ? custom.primary : 'linear-gradient(' + custom.angle + 'deg, ' + custom.primary + ', ' + custom.secondary + ')';
  const closeMenu = () => { setOpen(false); trigger.current?.focus(); };

  return (
    <div ref={wrapper} className="dashboard-appearance relative flex shrink-0 items-center">
      <button type="button" className="dashboard-theme-control dashboard-mode-toggle" onClick={(event) => chooseWithWave(theme === 'night' ? lastLight.current : 'night', event.currentTarget)} title={theme === 'night' ? 'Switch to day view' : 'Switch to night view'} aria-label={theme === 'night' ? 'Switch to day view' : 'Switch to night view'}>
        {theme === 'night' ? <Sun className="h-[17px] w-[17px]" /> : <Moon className="h-[17px] w-[17px]" />}
      </button>
      <button ref={trigger} type="button" className="dashboard-theme-control dashboard-palette-trigger" aria-label="Choose dashboard theme" aria-expanded={open} aria-controls="dashboard-theme-options" title="Choose dashboard theme" onClick={() => { if (!open) setTab(theme === 'custom' ? 'custom' : 'presets'); setOpen(!open); }}>
        <Palette className="h-[17px] w-[17px]" />
        <span className="dashboard-theme-label">Theme</span>
        <ChevronDown className={'h-3.5 w-3.5 transition-transform ' + (open ? 'rotate-180' : '')} />
      </button>
      {open && (
        <div id="dashboard-theme-options" role="dialog" aria-label="Dashboard appearance" className="dashboard-theme-menu">
          <div className="dashboard-theme-heading">
            <div><h2>Appearance</h2><p>Make your workspace yours.</p></div>
            <div className="dashboard-theme-heading-actions">
              <span className="dashboard-theme-current"><span style={{ background: current.colors[2] }} />{current.name}</span>
              <button type="button" className="dashboard-theme-close" aria-label="Close appearance" onClick={closeMenu}><X className="h-4 w-4" /></button>
            </div>
          </div>
          <button type="button" className="dashboard-restyle" onClick={restyle}>
            <span className="dashboard-restyle-icon"><Shuffle className="h-5 w-5" strokeWidth={2} /></span>
            <span className="dashboard-restyle-copy"><strong>Re-style</strong><small>New colors, artwork and icons</small></span>
          </button>
          <div className="dashboard-theme-tabs" role="group" aria-label="Theme type">
            <button type="button" aria-pressed={tab === 'presets'} onClick={() => setTab('presets')}><Palette className="h-4 w-4" /> Presets</button>
            <button type="button" aria-pressed={tab === 'custom'} onClick={(event) => { setTab('custom'); chooseWithWave('custom', event.currentTarget); }}><SlidersHorizontal className="h-4 w-4" /> Custom</button>
            <button type="button" aria-pressed={tab === 'icons'} onClick={() => setTab('icons')}><Shapes className="h-4 w-4" /> Icons</button>
            <button type="button" aria-pressed={tab === 'layout'} onClick={() => setTab('layout')}><LayoutDashboard className="h-4 w-4" /> Layout</button>
          </div>
          <div className="dashboard-theme-scroll">
          {tab === 'presets' ? (
          <div className="dashboard-theme-grid" role="group" aria-label="Color themes">
            {THEMES.map((item) => (
              <button type="button" key={item.id} className="dashboard-theme-option" aria-pressed={theme === item.id} onClick={(event) => chooseWithWave(item.id, event.currentTarget)}>
                <div className="dashboard-theme-preview" style={{ background: item.colors[1], borderColor: item.colors[0] }}>
                  <div className="dashboard-theme-preview-sidebar" style={{ background: item.colors[0] }}><i style={{ background: item.colors[2] }} /><i /><i /></div>
                  <div className="dashboard-theme-preview-content"><i style={{ background: item.colors[2] }} /><span style={item.id === "studio" ? {background:"#e8e66f"} : undefined}/><span style={item.id === "studio" ? {background:"#f5af83"} : undefined}/></div>
                  {theme === item.id && <span className="dashboard-theme-checked" style={{ background: item.colors[2] }}><Check className="h-3 w-3" strokeWidth={3} /></span>}
                </div>
                <span className="dashboard-theme-name">{item.name}</span>
              </button>
            ))}
          </div>
          ) : tab === 'layout' ? (
            <div className="dashboard-layout-editor">
              <h3>Navigation position</h3><p>Choose where your workspace navigation appears.</p>
              <div className="dashboard-layout-grid" role="group" aria-label="Navigation position">
                {(['left','right','bottom'] as const).map(position=><button key={position} type="button" className="dashboard-layout-option" aria-pressed={navPosition===position} onClick={()=>chooseNavPosition(position)}>
                  <span className="dashboard-layout-diagram" data-position={position} aria-hidden="true"><span className="dashboard-layout-top"/><span className="dashboard-layout-rail"><i/><i/><i/></span><span className="dashboard-layout-content"><i/><i/><i/></span></span>
                  <span className="dashboard-layout-label">{position==='left'?'Left sidebar':position==='right'?'Right sidebar':'Bottom dock'}{navPosition===position&&<Check size={14}/>}</span>
                  <span className="dashboard-layout-note">{position==='bottom'?'Quick links + all tools':'Full navigation rail'}</span>
                </button>)}
              </div>
              <p className="dashboard-layout-hint">Your choice is saved in this browser. All workspace features remain available.</p>
            </div>
          ) : tab === 'icons' ? (
            <div className="dashboard-icon-editor">
              <div className="dashboard-icon-grid" role="group" aria-label="Icon packs">
                {ICON_PACKS.map((pack) => (
                  <button type="button" key={pack.id} className="dashboard-icon-option" aria-pressed={icons.pack === pack.id} onClick={() => updateIcons({ pack: pack.id })}>
                    <div className="dashboard-icon-preview" data-icon-preview={pack.id} aria-hidden="true">
                      <LayoutDashboard previewPack={pack.id} /><Users previewPack={pack.id} /><MessageCircle previewPack={pack.id} /><Settings previewPack={pack.id} />
                    </div>
                    <span className="dashboard-icon-option-label">{pack.name}{icons.pack === pack.id && <Check className="h-3.5 w-3.5" strokeWidth={3} />}</span>
                    <span className="dashboard-icon-description">{pack.description}</span>
                  </button>
                ))}
              </div>
              <div className="dashboard-icon-custom">
                <span className="dashboard-custom-color-label">Icon color</span>
                <div className="dashboard-icon-segments" role="group" aria-label="Icon color">
                  {(['original', 'theme', 'custom'] as const).map((mode) => <button key={mode} type="button" aria-pressed={icons.colorMode === mode} onClick={() => updateIcons({ colorMode: mode })}>{mode === 'original' ? 'Original' : mode === 'theme' ? 'Match theme' : 'Custom'}</button>)}
                </div>
                {icons.colorMode === 'custom' && <ColorField label="Custom icon color" value={icons.color} onChange={(color) => updateIcons({ color })} />}
                <span className="dashboard-custom-color-label">Navigation icon size</span>
                <div className="dashboard-icon-segments" role="group" aria-label="Icon size">
                  {(['compact', 'standard', 'large'] as const).map((size) => <button key={size} type="button" aria-pressed={icons.size === size} onClick={() => updateIcons({ size })}>{size === 'compact' ? 'Small' : size === 'standard' ? 'Medium' : 'Large'}</button>)}
                </div>
              </div>
            </div>
          ) : (
            <div className="dashboard-custom-editor">
              <div className="dashboard-custom-section-heading">Colors</div>
              <div className="dashboard-custom-mode" role="group" aria-label="Color fill">
                <button type="button" aria-pressed={custom.mode === 'solid'} onClick={() => updateCustom({ mode: 'solid' })}><span style={{ background: custom.primary }} /> Solid</button>
                <button type="button" aria-pressed={custom.mode === 'gradient'} onClick={() => updateCustom({ mode: 'gradient' })}><span style={{ background: 'linear-gradient(135deg, ' + custom.primary + ', ' + custom.secondary + ')' }} /> Gradient</button>
              </div>
              <div className="dashboard-custom-colors">
                <ColorField label={custom.mode === 'gradient' ? 'Start color' : 'Theme color'} value={custom.primary} onChange={(primary) => updateCustom({ primary })} />
                {custom.mode === 'gradient' && <>
                  <button type="button" className="dashboard-custom-swap" title="Swap colors" aria-label="Swap gradient colors" onClick={() => updateCustom({ primary: custom.secondary, secondary: custom.primary })}><ArrowLeftRight className="h-4 w-4" /></button>
                  <ColorField label="End color" value={custom.secondary} onChange={(secondary) => updateCustom({ secondary })} />
                </>}
              </div>
              {custom.mode === 'gradient' && <label className="dashboard-custom-range"><span>Gradient direction <strong>{custom.angle}&deg;</strong></span><input type="range" min={0} max={360} step={5} value={custom.angle} onChange={(event) => updateCustom({ angle: Number(event.target.value) })} aria-label="Gradient direction" /></label>}
              <label className="dashboard-custom-range"><span>Color intensity <strong>{custom.intensity}%</strong></span><input type="range" min={8} max={45} value={custom.intensity} onChange={(event) => updateCustom({ intensity: Number(event.target.value) })} aria-label="Color intensity" /></label>
              <div className="dashboard-artwork-control">
                <span className="dashboard-custom-color-label">Background artwork</span>
                <div className="dashboard-artwork-grid" role="group" aria-label="Background artwork">
                  {ARTWORKS.map((artwork) => <button type="button" key={artwork.id} aria-pressed={custom.artwork === artwork.id} onClick={() => updateCustom({ artwork: artwork.id })}><span data-artwork-preview={artwork.id} className="dashboard-artwork-swatch" style={{ background: preview }} />{artwork.name}</button>)}
                </div>
              </div>
            </div>
          )}
          </div>
          <div className="dashboard-theme-footer">
            <button type="button" className="dashboard-theme-reset" onClick={(event) => { if (tab === 'layout') chooseNavPosition('left'); else if (tab === 'icons') updateIcons(DEFAULT_ICONS); else { chooseWithWave(DEFAULT_THEME, event.currentTarget); setTab('presets'); } }}><RotateCcw className="h-3.5 w-3.5" />{tab === 'layout' ? 'Reset layout' : tab === 'icons' ? 'Reset icons' : 'Reset theme'}</button>
            <button type="button" className="dashboard-custom-done" onClick={closeMenu}><Check className="h-4 w-4" /> Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
