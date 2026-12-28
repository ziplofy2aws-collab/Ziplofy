'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  LayoutTemplate,
  Loader2,
  Paintbrush,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  INFORMATIC_THEME_EDITOR_DEV_ROUTE,
  THEME_EDITOR_STATIC_CONFIG,
  isStaticInformaticThemeEditorMode,
} from '@/config/informatic-theme-editor-static.config';
import { adminContentColumnClass, adminListPrimaryButtonClass, dashboardNoticeCompactClass } from '@/components/layout/dashboard-ui';
import { InformaticThemePreviewModal } from '@/components/themes/InformaticThemePreviewModal';
import { CustomThemePreviewModal } from '@/components/themes/CustomThemePreviewModal';
import { useStoreSubdomain } from '@/contexts/storeSubdomain.context';
import {
  buildInformaticThemePreviewUrl,
  informaticInstalledThemesApi,
  informaticThemesApi,
  storeCustomThemesApi,
  type InformaticInstalledThemeItem,
  type InformaticThemeCatalogItem,
  type StoreCustomThemeItem,
} from '@/lib/api';
import { BlueprintPreview } from '@/create-theme/ai/AiLandingPageBuilder';
import type { AiThemeBlueprint } from '@/create-theme/ai/ai-theme-builder.types';
import { CreateThemeLivePreview } from '@/create-theme/chrome/CreateThemeLivePreview';
import { buildStorefrontUrl } from '@/lib/storefront-url';
import { useStoreStore, selectActiveStore } from '@/stores/storeStore';

type AvailableThemeItem = {
  id: string;
  name: string;
  description: string;
  version: string;
  kind: 'informatic-local' | 'informatic-catalog';
  badges: string[];
  thumbnailUrl?: string | null;
  plan?: string;
  contentFileCount?: number;
};

const PLACEHOLDER_THUMB =
  'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #172554 100%)';

function buildLocalDevTheme(staticMode: boolean): AvailableThemeItem[] {
  if (!staticMode) return [];
  return [
    {
      id: THEME_EDITOR_STATIC_CONFIG.themeId,
      name: 'Informatic (local dev)',
      description:
        'Content / information site theme — local pack from remote-themes/informatic.',
      version: '0.1.0',
      kind: 'informatic-local',
      badges: ['Local', 'Dev', 'Informatic'],
    },
  ];
}

function mapCatalogTheme(theme: InformaticThemeCatalogItem): AvailableThemeItem {
  return {
    id: theme.id || theme._id,
    name: theme.name,
    description: theme.description || 'Informatic content theme from catalog.',
    version: theme.version || '1.0.0',
    kind: 'informatic-catalog',
    badges: ['Catalog', 'Informatic', ...(theme.hasRemoteTheme ? ['Remote'] : [])],
    thumbnailUrl: theme.thumbnailUrl,
    plan: theme.plan,
    contentFileCount: theme.contentFileCount,
  };
}

function editorHrefForTheme(themeId: string): string {
  return `${INFORMATIC_THEME_EDITOR_DEV_ROUTE}?catalogThemeId=${encodeURIComponent(themeId)}`;
}

function formatThemeDate(iso?: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function ThemeBadges({ badges, overlay }: { badges: string[]; overlay?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${overlay ? 'absolute left-3 top-3' : ''}`}>
      {badges.slice(0, 3).map((b) => (
        <span
          key={b}
          className={
            overlay
              ? 'rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm'
              : `rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  b === 'Dev'
                    ? 'bg-amber-300/95 text-amber-950'
                    : b === 'Catalog'
                      ? 'bg-emerald-300/95 text-emerald-950'
                      : b === 'Local'
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-400/90 text-blue-950'
                }`
          }
        >
          {b}
        </span>
      ))}
    </div>
  );
}

function ThemeThumbnail({
  theme,
}: {
  theme: { name: string; badges: string[]; thumbnailUrl?: string | null };
}) {
  if (theme.thumbnailUrl) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={theme.thumbnailUrl} alt="" className="h-full w-full object-cover" />
        <ThemeBadges badges={theme.badges} overlay />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-[16/10] overflow-hidden"
      style={{ background: PLACEHOLDER_THUMB }}
    >
      <div className="absolute inset-0 flex flex-col justify-between p-4 text-white">
        <ThemeBadges badges={theme.badges} />
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-blue-200">
            Informatic theme
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight">{theme.name}</p>
        </div>
      </div>
    </div>
  );
}

type CurrentThemePreview =
  | { type: 'iframe'; src: string }
  | { type: 'blueprint'; blueprint: AiThemeBlueprint }
  | { type: 'composer'; config: Record<string, unknown> }
  | { type: 'none' };

type CurrentTheme = {
  kind: 'installed' | 'custom';
  name: string;
  description?: string | null;
  addedLabel: string;
  editHref?: string;
  onCustomize?: () => void;
  onPreview?: () => void;
  preview: CurrentThemePreview;
};

const HERO_PREVIEW_WIDTH = 1280;
const HERO_PREVIEW_HEIGHT = 800;

/** AI blueprint rendered as a miniature site screenshot inside a theme card. */
function ScaledBlueprintThumb({ blueprint }: { blueprint: AiThemeBlueprint }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);

  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / HERO_PREVIEW_WIDTH);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={shellRef} className="pointer-events-none absolute inset-0 select-none overflow-hidden bg-white">
      <div
        className="origin-top-left"
        style={{ width: HERO_PREVIEW_WIDTH, transform: `scale(${scale})` }}
      >
        <BlueprintPreview blueprint={blueprint} mobile={false} />
      </div>
    </div>
  );
}

/** Live site rendered inside the hero card — scaled down like a screenshot. */
function ScaledIframePreview({ src, title }: { src: string; title: string }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / HERO_PREVIEW_WIDTH);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={shellRef} className="absolute inset-0 overflow-hidden bg-white">
      {!loaded ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center text-admin-text-subdued">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
        </div>
      ) : null}
      <iframe
        title={title}
        src={src}
        className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
        style={{
          width: HERO_PREVIEW_WIDTH,
          height: HERO_PREVIEW_HEIGHT,
          transform: `scale(${scale})`,
        }}
        onLoad={() => setLoaded(true)}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      />
    </div>
  );
}

/** Online site — current live theme on top, full theme library below. */
export default function ThemesPage() {
  const staticMode = isStaticInformaticThemeEditorMode();
  const activeStore = useStoreStore(selectActiveStore);
  const fetchStores = useStoreStore((s) => s.fetchStores);
  const activeStoreId = activeStore?._id || null;
  const { storeSubdomain, getByStoreId: fetchStoreSubdomain } = useStoreSubdomain();

  const [catalogThemes, setCatalogThemes] = useState<InformaticThemeCatalogItem[]>([]);
  const [installedThemes, setInstalledThemes] = useState<InformaticInstalledThemeItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingInstalled, setLoadingInstalled] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [installingThemeId, setInstallingThemeId] = useState<string | null>(null);
  const [applyingThemeId, setApplyingThemeId] = useState<string | null>(null);
  const [customThemes, setCustomThemes] = useState<StoreCustomThemeItem[]>([]);
  const [loadingCustom, setLoadingCustom] = useState(false);
  const [deletingCustomId, setDeletingCustomId] = useState<string | null>(null);
  const [applyingCustomId, setApplyingCustomId] = useState<string | null>(null);
  const [uninstallingId, setUninstallingId] = useState<string | null>(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    themeId: string;
    themeName: string;
  }>({ isOpen: false, themeId: '', themeName: '' });
  const [customPreview, setCustomPreview] = useState<StoreCustomThemeItem | null>(null);

  useEffect(() => {
    void fetchStores();
  }, [fetchStores]);

  useEffect(() => {
    if (activeStoreId) void fetchStoreSubdomain(activeStoreId);
  }, [activeStoreId, fetchStoreSubdomain]);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setLoadError(null);
    try {
      const res = await informaticThemesApi.list({
        limit: 48,
        industry: activeStore?.industry || '',
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setCatalogThemes(res.data.data);
      } else {
        setCatalogThemes([]);
        setLoadError('Could not load themes from catalog.');
      }
    } catch (e) {
      setCatalogThemes([]);
      setLoadError((e as Error)?.message || 'Failed to fetch Informatic themes.');
    } finally {
      setLoadingCatalog(false);
    }
  }, [activeStore?.industry]);

  const loadInstalled = useCallback(async () => {
    if (!activeStoreId) {
      setInstalledThemes([]);
      return;
    }
    setLoadingInstalled(true);
    try {
      const res = await informaticInstalledThemesApi.list(activeStoreId);
      setInstalledThemes(res.data?.success && Array.isArray(res.data.data) ? res.data.data : []);
    } catch (e) {
      console.warn('[themes] installed themes list failed:', (e as Error)?.message || e);
      setInstalledThemes([]);
    } finally {
      setLoadingInstalled(false);
    }
  }, [activeStoreId]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    void loadInstalled();
  }, [loadInstalled]);

  const installedThemeIds = useMemo(
    () => new Set(installedThemes.map((t) => t.informaticThemeId)),
    [installedThemes]
  );

  const availableThemes = useMemo(() => {
    const local = buildLocalDevTheme(staticMode);
    const remote = catalogThemes.map(mapCatalogTheme);
    return [...local, ...remote];
  }, [catalogThemes, staticMode]);

  const storefrontUrl = useMemo(() => {
    if (!activeStore?.subdomain) return null;
    return buildStorefrontUrl(
      activeStore.subdomain.subdomain,
      activeStore.subdomain.customDomain
    );
  }, [activeStore]);

  const storefrontHost = useMemo(() => {
    if (!storefrontUrl) return '';
    try {
      return new URL(storefrontUrl).host;
    } catch {
      return storefrontUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    }
  }, [storefrontUrl]);

  const openPreview = (themeId: string, themeName: string) => {
    setPreviewModal({ isOpen: true, themeId, themeName });
  };

  const closePreview = () => {
    setPreviewModal({ isOpen: false, themeId: '', themeName: '' });
  };

  const openCustomize = (themeId: string) => {
    window.open(editorHrefForTheme(themeId), '_blank', 'noopener,noreferrer');
  };

  /** Section 1 — whichever theme is currently live on the store. */
  const currentTheme = useMemo<CurrentTheme | null>(() => {
    const appliedCustomId = activeStore?.appliedCustomThemeId
      ? String(activeStore.appliedCustomThemeId)
      : null;
    if (appliedCustomId) {
      const custom = customThemes.find((t) => String(t._id) === appliedCustomId);
      if (custom) {
        const aiBlueprint = (
          custom.themeConfig as { aiBlueprint?: AiThemeBlueprint } | undefined
        )?.aiBlueprint;
        const added = formatThemeDate(custom.updatedAt || custom.createdAt);
        // Render the theme itself — the storefront domain may refuse iframing
        // (X-Frame-Options on custom domains), so never iframe the live store.
        const preview: CurrentThemePreview = aiBlueprint
          ? { type: 'blueprint', blueprint: aiBlueprint }
          : { type: 'composer', config: custom.themeConfig };
        return {
          kind: 'custom',
          name: custom.themeName,
          description: custom.themeDesc || 'Theme built in the visual theme builder',
          addedLabel: added ? `Added ${added}` : 'Custom theme',
          editHref: aiBlueprint
            ? `/client/ai-landing-page?theme=${custom._id}`
            : `/client/themes/create?id=${custom._id}`,
          preview,
        };
      }
    }

    const appliedId = activeStore?.appliedTheme ? String(activeStore.appliedTheme) : null;
    if (appliedId) {
      const installed = installedThemes.find(
        (t) => String(t.informaticThemeId) === appliedId
      );
      if (installed) {
        const added = formatThemeDate(installed.installedAt);
        return {
          kind: 'installed',
          name: installed.name,
          description: installed.description || 'Installed Informatic theme',
          addedLabel: added ? `Added ${added}` : 'Installed theme',
          onCustomize: () => openCustomize(installed.informaticThemeId),
          onPreview: () => openPreview(installed.informaticThemeId, installed.name),
          preview: {
            type: 'iframe',
            src: buildInformaticThemePreviewUrl(installed.informaticThemeId),
          },
        };
      }
    }

    return null;
  }, [activeStore, customThemes, installedThemes]);

  const handleInstall = async (themeId: string) => {
    if (!activeStoreId) {
      window.alert('Select a store before installing a theme.');
      return;
    }
    if (installedThemeIds.has(themeId)) return;

    setInstallingThemeId(themeId);
    try {
      const res = await informaticInstalledThemesApi.install(activeStoreId, themeId);
      if (res.data?.success && Array.isArray(res.data.data)) {
        setInstalledThemes(res.data.data);
      } else {
        await loadInstalled();
      }
    } catch (e) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (e as Error)?.message ||
        'Failed to install theme';
      window.alert(msg);
    } finally {
      setInstallingThemeId(null);
    }
  };

  const handleUninstall = async (installedThemeId: string) => {
    if (!activeStoreId) return;
    if (!window.confirm('Uninstall this theme? Saved customizations will remain until you delete them.')) {
      return;
    }

    setUninstallingId(installedThemeId);
    try {
      const res = await informaticInstalledThemesApi.uninstall(activeStoreId, installedThemeId);
      if (res.data?.success && Array.isArray(res.data.data)) {
        setInstalledThemes(res.data.data);
      } else {
        await loadInstalled();
      }
      await fetchStores();
    } catch (e) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (e as Error)?.message ||
        'Failed to uninstall theme';
      window.alert(msg);
    } finally {
      setUninstallingId(null);
    }
  };

  const handleApply = async (themeId: string) => {
    if (!activeStoreId) {
      window.alert('Select a store before applying a theme.');
      return;
    }

    setApplyingThemeId(themeId);
    try {
      const res = await informaticInstalledThemesApi.apply(activeStoreId, themeId);
      if (res.data?.success) {
        if (Array.isArray(res.data.data?.installedThemes)) {
          setInstalledThemes(res.data.data.installedThemes);
        } else {
          await loadInstalled();
        }
        await fetchStores();
      } else {
        window.alert(res.data?.message || 'Failed to apply theme');
      }
    } catch (e) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (e as Error)?.message ||
        'Failed to apply theme';
      window.alert(msg);
    } finally {
      setApplyingThemeId(null);
    }
  };

  const loadCustomThemes = useCallback(async () => {
    if (!activeStoreId) {
      setCustomThemes([]);
      return;
    }
    setLoadingCustom(true);
    try {
      const res = await storeCustomThemesApi.list(activeStoreId);
      setCustomThemes(res.data?.success && Array.isArray(res.data.data) ? res.data.data : []);
    } catch {
      setCustomThemes([]);
    } finally {
      setLoadingCustom(false);
    }
  }, [activeStoreId]);

  useEffect(() => {
    void loadCustomThemes();
  }, [loadCustomThemes]);

  const handleDeleteCustomTheme = async (theme: StoreCustomThemeItem) => {
    if (!window.confirm(`Delete theme "${theme.themeName}"? This cannot be undone.`)) return;
    setDeletingCustomId(theme._id);
    try {
      await storeCustomThemesApi.remove(theme._id);
      setCustomThemes((prev) => prev.filter((t) => t._id !== theme._id));
      await fetchStores();
    } catch (e) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (e as Error)?.message ||
        'Failed to delete theme';
      window.alert(msg);
    } finally {
      setDeletingCustomId(null);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds(new Set());
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    if (
      !window.confirm(
        `Delete ${ids.length} selected theme${ids.length > 1 ? 's' : ''}? This cannot be undone.`
      )
    )
      return;
    setBulkDeleting(true);
    const results = await Promise.allSettled(ids.map((id) => storeCustomThemesApi.remove(id)));
    const deleted = new Set(ids.filter((_id, i) => results[i].status === 'fulfilled'));
    setCustomThemes((prev) => prev.filter((t) => !deleted.has(t._id)));
    const failed = ids.length - deleted.size;
    if (failed > 0) window.alert(`${failed} theme${failed > 1 ? 's' : ''} could not be deleted.`);
    await fetchStores();
    setBulkDeleting(false);
    exitSelectMode();
  };

  const handleApplyCustomTheme = async (theme: StoreCustomThemeItem) => {
    if (!activeStoreId) return;
    setApplyingCustomId(theme._id);
    try {
      await storeCustomThemesApi.apply(activeStoreId, theme._id);
      await fetchStores();
    } catch (e) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (e as Error)?.message ||
        'Failed to apply theme';
      window.alert(msg);
    } finally {
      setApplyingCustomId(null);
    }
  };

  const refreshAll = () => {
    void loadCatalog();
    void loadInstalled();
    void loadCustomThemes();
  };

  const loadingAny = loadingCatalog || loadingInstalled || loadingCustom;

  return (
    <div className={`${adminContentColumnClass} space-y-6`}>
      {staticMode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-admin-border bg-admin-secondary px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-admin-text">Static Informatic theme editor</p>
            <p className="mt-0.5 text-xs text-admin-text-secondary">
              Dev Editor mode is active — local pack from{' '}
              <code className="rounded bg-admin-fill px-1">remote-themes/informatic</code>.
            </p>
          </div>
          <Link
            href={INFORMATIC_THEME_EDITOR_DEV_ROUTE}
            target="_blank"
            rel="noopener noreferrer"
            className={`shrink-0 ${adminListPrimaryButtonClass}`}
          >
            Open local editor
          </Link>
        </div>
      ) : null}

      {!activeStoreId ? (
        <div className={`${dashboardNoticeCompactClass} py-3 text-[13px]`}>
          Select a store from the header to install themes and save customizations.
        </div>
      ) : null}

      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Paintbrush className="h-5 w-5 shrink-0 text-admin-text-secondary" aria-hidden />
            <h1 className="text-[20px] font-semibold tracking-tight text-admin-text">Online site</h1>
          </div>
          <p className="mt-1 text-[13px] text-admin-text-secondary">
            Your live theme is on top — browse the full theme library below.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {storefrontUrl ? (
            <a
              href={storefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              Visit Store
            </a>
          ) : null}
          <button
            type="button"
            onClick={refreshAll}
            disabled={loadingAny}
            className="inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary disabled:opacity-60"
          >
            {loadingAny ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Refresh
          </button>
        </div>
      </header>

      {loadError ? (
        <div className={`${dashboardNoticeCompactClass} py-3 text-[13px]`}>
          {loadError} Ensure codiic-server is running and{' '}
          <code className="rounded bg-white/70 px-1">CODIIC_API_URL</code> is set on wabapanel-express.
        </div>
      ) : null}

      {/* Section 1 — current live theme */}
      <section className="space-y-3">
        <h2 className="text-[14px] font-semibold text-admin-text">Current theme</h2>
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
          {currentTheme ? (
            <div className="relative">
              <div className="relative aspect-[16/7] max-h-[460px] min-h-[220px] w-full overflow-hidden">
                {currentTheme.preview.type === 'iframe' ? (
                  <ScaledIframePreview
                    src={currentTheme.preview.src}
                    title={`${currentTheme.name} preview`}
                  />
                ) : currentTheme.preview.type === 'blueprint' ? (
                  <div className="pointer-events-none absolute inset-0 select-none overflow-auto bg-white">
                    <BlueprintPreview blueprint={currentTheme.preview.blueprint} mobile={false} />
                  </div>
                ) : currentTheme.preview.type === 'composer' ? (
                  <div className="pointer-events-none absolute inset-0 select-none bg-white">
                    <CreateThemeLivePreview
                      className="h-full min-h-0 w-full flex-1"
                      device="desktop"
                      storeId={activeStoreId ?? ''}
                      storeName={activeStore?.storeName ?? undefined}
                      storefrontOrigin={storeSubdomain?.url ?? null}
                      jsUrl={null}
                      cssUrl={null}
                      config={currentTheme.preview.config}
                      inspectorEnabled={false}
                    />
                  </div>
                ) : (
                  <div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ background: PLACEHOLDER_THUMB }}
                  >
                    <div className="flex flex-col items-center gap-2 text-white/80">
                      <LayoutTemplate className="h-12 w-12" aria-hidden />
                      <p className="text-xl font-semibold tracking-tight text-white">
                        {currentTheme.name}
                      </p>
                    </div>
                  </div>
                )}

                <span className="absolute left-4 top-4 rounded-full bg-emerald-400/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-950">
                  Live
                </span>

                {/* bottom bar — like Shopify's theme card footer */}
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/40 to-transparent px-4 pb-4 pt-16 sm:px-5">
                  <div className="min-w-0 text-white">
                    <p className="truncate text-[15px] font-semibold">
                      {storefrontHost || activeStore?.storeName || 'Your store'}
                    </p>
                    <p className="truncate text-xs text-white/80">
                      {currentTheme.name}
                      {currentTheme.addedLabel ? ` · ${currentTheme.addedLabel}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentTheme.onPreview ? (
                      <button
                        type="button"
                        onClick={currentTheme.onPreview}
                        className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3 py-2 text-[13px] font-medium text-white ring-1 ring-white/30 backdrop-blur-sm hover:bg-white/25"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden />
                        Preview
                      </button>
                    ) : null}
                    {currentTheme.editHref ? (
                      <Link
                        href={currentTheme.editHref}
                        className="inline-flex items-center gap-1.5 rounded-md bg-white px-3.5 py-2 text-[13px] font-semibold text-neutral-900 hover:bg-neutral-100"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden />
                        Edit theme
                      </Link>
                    ) : currentTheme.onCustomize ? (
                      <button
                        type="button"
                        onClick={currentTheme.onCustomize}
                        className="inline-flex items-center gap-1.5 rounded-md bg-white px-3.5 py-2 text-[13px] font-semibold text-neutral-900 hover:bg-neutral-100"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden />
                        Customize
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <Paintbrush className="h-9 w-9 text-admin-text-secondary" aria-hidden />
              <p className="mt-3 text-sm font-medium text-admin-text">No theme is live yet</p>
              <p className="mt-1 max-w-md text-[13px] text-admin-text-secondary">
                {loadingAny
                  ? 'Loading your themes…'
                  : 'Install or apply a theme from the library below to make it live on your online site.'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Installed themes — always visible; an empty state shows when none. */}
      <section className="space-y-3">
        <h2 className="text-[14px] font-semibold text-admin-text">Installed themes</h2>
        <div className="rounded-xl border border-admin-border bg-[#fafafa] p-4 sm:p-5">
          {installedThemes.length === 0 ? (
            <p className="text-[13px] text-admin-text-secondary">
              {loadingInstalled
                ? 'Loading installed themes…'
                : 'No installed themes — browse the Theme library below and click Install.'}
            </p>
          ) : null}
          {installedThemes.length > 0 ? (
            <div className="flex snap-x gap-4 overflow-x-auto pb-2">
              {installedThemes.map((theme) => {
                const isUninstalling = uninstallingId === theme.installedThemeId;
                const isApplying = applyingThemeId === theme.informaticThemeId;
                const isApplied =
                  activeStore?.appliedTheme != null &&
                  String(activeStore.appliedTheme) === String(theme.informaticThemeId);

                return (
                  <article
                    key={theme.installedThemeId}
                    className="flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-admin-border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
                  >
                    <ThemeThumbnail
                      theme={{
                        name: theme.name,
                        badges: ['Installed', 'Informatic'],
                        thumbnailUrl: theme.thumbnailUrl,
                      }}
                    />

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate text-[14px] font-semibold text-admin-text">
                            {theme.name}
                          </h2>
                          {isApplied ? (
                            <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                              Live
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-admin-text-secondary">
                          {theme.description || 'Installed Informatic theme'}
                        </p>
                        <p className="mt-2 text-[11px] text-admin-text-secondary">
                          v{theme.version || '1.0.0'}
                          {theme.installedAt
                            ? ` · installed ${formatThemeDate(theme.installedAt)}`
                            : ''}
                        </p>
                      </div>

                      <div className="mt-auto flex flex-wrap gap-2">
                        {!isApplied ? (
                          <button
                            type="button"
                            disabled={isApplying || isUninstalling}
                            className={`${adminListPrimaryButtonClass} inline-flex items-center gap-1.5`}
                            onClick={() => void handleApply(theme.informaticThemeId)}
                          >
                            {isApplying ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                            )}
                            {isApplying ? 'Applying…' : 'Apply'}
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className={
                            isApplied
                              ? `${adminListPrimaryButtonClass} inline-flex items-center gap-1.5`
                              : 'inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary'
                          }
                          onClick={() => openCustomize(theme.informaticThemeId)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          Customize
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
                          onClick={() => openPreview(theme.informaticThemeId, theme.name)}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                          Preview
                        </button>
                        <Link
                          href={`/client/ai-landing-page?importTheme=${encodeURIComponent(theme.informaticThemeId)}`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          AI Edit
                        </Link>
                        <button
                          type="button"
                          disabled={isUninstalling}
                          className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-2 text-[13px] font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                          onClick={() => void handleUninstall(theme.installedThemeId)}
                        >
                          {isUninstalling ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          )}
                          Uninstall
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 2 — all themes */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold text-admin-text">Theme library</h2>
          <div className="flex items-center gap-2">
            {customThemes.length > 0 ? (
              selectMode ? (
                <>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-admin-text-secondary">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === customThemes.length && customThemes.length > 0}
                      onChange={(e) =>
                        setSelectedIds(
                          e.target.checked ? new Set(customThemes.map((t) => t._id)) : new Set()
                        )
                      }
                      className="h-4 w-4 accent-[#00896F]"
                    />
                    All
                  </label>
                  <button
                    type="button"
                    disabled={selectedIds.size === 0 || bulkDeleting}
                    onClick={() => void handleBulkDelete()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-600 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {bulkDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    )}
                    Delete ({selectedIds.size})
                  </button>
                  <button
                    type="button"
                    onClick={exitSelectMode}
                    className="rounded-md border border-admin-border bg-white px-3 py-1.5 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
                  >
                    Done
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectMode(true)}
                  className="rounded-md border border-admin-border bg-white px-3 py-1.5 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
                >
                  Select
                </button>
              )
            ) : null}
          </div>
        </div>

        <div className="rounded-xl border border-admin-border bg-[#fafafa] p-4 sm:p-5">
          {loadingAny && installedThemes.length === 0 && customThemes.length === 0 && availableThemes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-admin-border bg-white px-6 py-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-admin-text-secondary" aria-hidden />
              <p className="mt-3 text-sm font-medium text-admin-text">Loading themes…</p>
            </div>
          ) : null}

          {/* All themes — one horizontal scrollable strip */}
          {customThemes.length > 0 || availableThemes.length > 0 ? (
            <div className="flex snap-x gap-4 overflow-x-auto pb-2">
              {customThemes.map((theme) => {
                  const isApplied =
                    Boolean(activeStore?.appliedCustomThemeId) &&
                    String(activeStore?.appliedCustomThemeId) === String(theme._id);
                  const isDeleting = deletingCustomId === theme._id;
                  const isApplying = applyingCustomId === theme._id;
                  const isSelected = selectedIds.has(theme._id);
                  const cfg = theme.themeConfig as
                    | { aiBlueprint?: unknown; isAiDraft?: unknown }
                    | undefined;
                  const isDraft =
                    cfg?.isAiDraft === true || /\(draft\)\s*$/i.test(theme.themeName || '');

                  return (
                    <article
                      key={theme._id}
                      className={`flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)] ${
                        selectMode && isSelected
                          ? 'border-[#00896F] ring-2 ring-[#00896F]/40'
                          : 'border-admin-border'
                      }`}
                    >
                      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-neutral-50 to-neutral-100">
                        {selectMode ? (
                          <label className="absolute left-3 top-3 z-10 flex cursor-pointer items-center rounded-md bg-white/90 p-1 shadow-sm">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(theme._id)}
                              className="h-4 w-4 accent-[#00896F]"
                            />
                          </label>
                        ) : null}
                        {isDraft ? (
                          <span
                            className="absolute right-3 top-3 z-10 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                            style={{
                              borderColor: 'var(--dt-line, #e2e8f0)',
                              background: 'var(--dt-selected, #fef3c7)',
                              color: 'var(--dt-accent-ink, #92400e)',
                            }}
                          >
                            Draft
                          </span>
                        ) : null}
                        {cfg?.aiBlueprint ? (
                          <ScaledBlueprintThumb blueprint={cfg.aiBlueprint as AiThemeBlueprint} />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <LayoutTemplate className="h-10 w-10 text-neutral-300" aria-hidden />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-4">
                        <div className="min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="truncate text-[14px] font-semibold text-admin-text">
                              {theme.themeName}
                            </h2>
                            {isDraft ? (
                              <span
                                className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                                style={{
                                  background: 'var(--dt-selected, #fef3c7)',
                                  color: 'var(--dt-accent-ink, #92400e)',
                                }}
                              >
                                Draft
                              </span>
                            ) : null}
                            {cfg?.aiBlueprint ? (
                              <span className="shrink-0 rounded-full bg-[#00896F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#00896F]">
                                AI
                              </span>
                            ) : null}
                            {isApplied ? (
                              <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                                Live
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-admin-text-secondary">
                            {theme.themeDesc || 'Theme built in the visual theme builder'}
                          </p>
                          <p className="mt-2 text-[11px] text-admin-text-secondary">
                            {theme.updatedAt
                              ? `Updated ${formatThemeDate(theme.updatedAt)}`
                              : 'Custom theme'}
                          </p>
                        </div>
                        <div className="mt-auto flex flex-wrap gap-2">
                          {!isApplied ? (
                            <button
                              type="button"
                              disabled={isApplying || isDeleting}
                              className={`${adminListPrimaryButtonClass} inline-flex items-center gap-1.5`}
                              onClick={() => void handleApplyCustomTheme(theme)}
                            >
                              {isApplying ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                              )}
                              {isApplying ? 'Applying…' : 'Apply'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
                            onClick={() => {
                              setCustomPreview(theme);
                              if (activeStoreId) void fetchStoreSubdomain(activeStoreId);
                            }}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden />
                            Preview
                          </button>
                          <Link
                            href={
                              cfg?.aiBlueprint
                                ? `/client/ai-landing-page?theme=${theme._id}`
                                : `/client/themes/create?id=${theme._id}`
                            }
                            className={
                              isApplied
                                ? `${adminListPrimaryButtonClass} inline-flex items-center gap-1.5`
                                : 'inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary'
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden />
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={isDeleting}
                            className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-2 text-[13px] font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                            onClick={() => void handleDeleteCustomTheme(theme)}
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            )}
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}

              {availableThemes.map((theme) => {
                  const isInstalled = installedThemeIds.has(theme.id);
                  const isLocal = theme.kind === 'informatic-local';
                  const isInstalling = installingThemeId === theme.id;

                  return (
                    <article
                      key={theme.id}
                      className="flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-admin-border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
                    >
                      <ThemeThumbnail theme={theme} />

                      <div className="flex flex-1 flex-col gap-3 p-4">
                        <div className="min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="truncate text-[14px] font-semibold text-admin-text">
                              {theme.name}
                            </h2>
                            {isLocal ? (
                              <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                Dev
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-green-700">
                                {theme.plan || 'catalog'}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-admin-text-secondary">
                            {theme.description}
                          </p>
                          <p className="mt-2 text-[11px] text-admin-text-secondary">
                            v{theme.version} · react-remote
                          </p>
                        </div>

                        <div className="mt-auto flex flex-wrap gap-2">
                          {!isLocal ? (
                            <>
                              <button
                                type="button"
                                className="inline-flex items-center gap-1.5 rounded-md border border-admin-border bg-white px-3 py-2 text-[13px] font-medium text-admin-text hover:bg-admin-secondary"
                                onClick={() => openPreview(theme.id, theme.name)}
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden />
                                Preview
                              </button>
                              {isInstalled ? (
                                <button
                                  type="button"
                                  disabled
                                  className="inline-flex items-center gap-1.5 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-[13px] font-medium text-green-800"
                                >
                                  Installed
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isInstalling || !activeStoreId}
                                  className={`${adminListPrimaryButtonClass} inline-flex items-center gap-1.5`}
                                  onClick={() => void handleInstall(theme.id)}
                                >
                                  {isInstalling ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Download className="h-3.5 w-3.5" aria-hidden />
                                  )}
                                  {isInstalling ? 'Installing…' : 'Install'}
                                </button>
                              )}
                            </>
                          ) : (
                            <Link
                              href={INFORMATIC_THEME_EDITOR_DEV_ROUTE}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${adminListPrimaryButtonClass} inline-flex items-center gap-1.5`}
                            >
                              <LayoutTemplate className="h-3.5 w-3.5" aria-hidden />
                              Open dev editor
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
              })}
            </div>
          ) : null}

          {/* Empty state — nothing in the library */}
          {!loadingAny &&
          customThemes.length === 0 &&
          availableThemes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-admin-border bg-white px-6 py-12 text-center">
              <Paintbrush className="mx-auto h-8 w-8 text-admin-text-secondary" aria-hidden />
              <p className="mt-3 text-sm font-medium text-admin-text">No themes yet</p>
              <p className="mt-1 text-[13px] text-admin-text-secondary">
                Upload Informatic themes from the Codiic admin panel under{' '}
                <strong>Developer → Informatic Themes</strong>, then refresh this page.
              </p>
              <Link
                href="/client/themes/create"
                className={`${adminListPrimaryButtonClass} mt-4 inline-flex items-center gap-1.5`}
              >
                <Paintbrush className="h-3.5 w-3.5" aria-hidden />
                Create theme
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <InformaticThemePreviewModal
        isOpen={previewModal.isOpen}
        onClose={closePreview}
        themeId={previewModal.themeId}
        themeName={previewModal.themeName}
      />
      <CustomThemePreviewModal
        theme={customPreview}
        storeId={activeStoreId}
        storeName={activeStore?.storeName ?? undefined}
        storefrontOrigin={storeSubdomain?.url ?? null}
        onClose={() => setCustomPreview(null)}
      />
    </div>
  );
}
