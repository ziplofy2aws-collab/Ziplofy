"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  ChevronDown,
  Sparkles,
  Building2,
  RefreshCw,
  X,
  Globe,
  LogOut,
  Plus,
  Store,
  PanelLeftClose,
  PanelLeftOpen,
} from "@/components/layout/DashboardIconPacks";
import { displayPersonName, CODIIC_LOGO } from "@/lib/brand";
import { Check } from "lucide-react";
import useBranding from "@/lib/useBranding";
import { GATEWAY_LOGOUT_URL, useAuthStore } from "@/stores/authStore";
import { useStoreStore } from "@/stores/storeStore";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import api from "@/lib/api";
import {
  adminHeaderClass,
  adminHeaderControlClass,
  adminHeaderDropdownClass,
  adminHeaderDropdownItemClass,
  adminHeaderIconButtonClass,
  adminHeaderPlanChipClass,
  workspaceAvatarClass,
} from "./admin-header";
import ClientGlobalSearch from "./ClientGlobalSearch";
import DashboardThemePicker from "./DashboardThemePicker";
import { useDashboardNavigation } from "./dashboard-navigation";
import AppFormModal, { appModalFieldClass, appModalLabelClass } from "@/components/ui/AppFormModal";

function roleDisplay(role?: string | null) {
  if (!role) return "Member";
  if (role === "vendor") return "Vendor";
  if (role === "super_admin") return "Super admin";
  if (role === "admin") return "Admin";
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface Notification {
  _id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
}

type HeaderProps = {
  isAdmin?: boolean;
  /** Black Shopify-style bar (Codiic client admin dashboard) */
  variant?: "default" | "shopify";
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function Header({ isAdmin, variant = "default" }: HeaderProps = {}) {
  const shopify = variant === "shopify";
  const branding = useBranding();
  const { user, workspaces, currentWorkspace, switchWorkspace, logout, features } = useAuthStore();
  const {
    stores,
    activeStoreId,
    fetchStores,
    createStore,
    setActiveStoreId,
  } = useStoreStore();
  const [showWsDropdown, setShowWsDropdown] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [showCreateStore, setShowCreateStore] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [creatingStore, setCreatingStore] = useState(false);
  const [createStoreError, setCreateStoreError] = useState<string | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<HTMLDivElement>(null);
  const { lang, setLang } = useI18n();
  const [showLang, setShowLang] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const [showPlan, setShowPlan] = useState(false);
  const planRef = useRef<HTMLDivElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [navigationPosition] = useDashboardNavigation(user?._id);

  useEffect(() => {
    try {
      setSidebarOpen(localStorage.getItem('clientSidebarOpen') !== '0');
    } catch {
      /* ignore */
    }
    const onToggle = (e: Event) => {
      const open = (e as CustomEvent<{ open?: boolean }>).detail?.open;
      if (typeof open === 'boolean') setSidebarOpen(open);
    };
    window.addEventListener('client-sidebar-toggle', onToggle as EventListener);
    return () => window.removeEventListener('client-sidebar-toggle', onToggle as EventListener);
  }, []);

  const showWallet = !isAdmin && user?.role !== "super_admin" && user?.role !== "admin";
  const canManageStores =
    showWallet && user?.role === "vendor" && features.onlineStore !== false;
  const activeStore = stores.find((s) => s._id === activeStoreId) || stores[0] || null;

  useEffect(() => {
    if (canManageStores) {
      void fetchStores();
    }
  }, [canManageStores, fetchStores]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setShowLang(false);
      if (wsRef.current && !wsRef.current.contains(e.target as Node)) setShowWsDropdown(false);
      if (planRef.current && !planRef.current.contains(e.target as Node)) setShowPlan(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const loadNotifs = async (silent = false) => {
    if (!silent) setNotifLoading(true);
    try {
      const r = await api.get("/notifications", { params: { limit: 20 } });
      setNotifs(r.data.data?.items || []);
      setUnreadCount(r.data.data?.unreadCount || 0);
    } catch {
      if (!silent) setNotifs([]);
    }
    if (!silent) setNotifLoading(false);
  };

  useEffect(() => {
    void loadNotifs(true);
    const t = window.setInterval(() => void loadNotifs(true), 30000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNotif = async (n: Notification) => {
    if (!n.read) {
      setNotifs(prev => prev.map(x => (x._id === n._id ? { ...x, read: true } : x)));
      setUnreadCount(c => Math.max(0, c - 1));
      api.post(`/notifications/${n._id}/read`).catch(() => {});
    }
    setShowNotif(false);
    if (n.link) window.location.assign(n.link);
  };

  const markAllRead = async () => {
    setNotifs(prev => prev.map(x => ({ ...x, read: true })));
    setUnreadCount(0);
    api.post('/notifications/read-all').catch(() => {});
  };

  const handleClearCache = async () => {
    setClearing(true);
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      localStorage.removeItem("next-cache");
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  const profileLabel = displayPersonName(currentWorkspace?.name) || displayPersonName(user?.name) || "Account";

  const openCreateStoreModal = () => {
    setShowWsDropdown(false);
    setCreateStoreError(null);
    setStoreName("");
    setStoreDescription("");
    setShowCreateStore(true);
  };

  const handleCreateStore = async () => {
    setCreatingStore(true);
    setCreateStoreError(null);
    if (!storeName.trim() || storeDescription.trim().length < 10) {
      setCreateStoreError("Name required; description must be at least 10 characters.");
      setCreatingStore(false);
      return;
    }
    const started = Date.now();
    try {
      await createStore({
        storeName: storeName.trim(),
        storeDescription: storeDescription.trim(),
      });
      setShowCreateStore(false);
      setStoreName("");
      setStoreDescription("");
    } catch (e: unknown) {
      setCreateStoreError(
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          (e as Error)?.message ||
          "Failed to create store"
      );
    } finally {
      const wait = Math.max(0, 500 - (Date.now() - started));
      if (wait) await new Promise((r) => window.setTimeout(r, wait));
      setCreatingStore(false);
    }
  };

  const userRole = roleDisplay((user as { role?: string } | null)?.role);
  const planLabel = "Free plan";

  const sidebarToggle = (
    <button
              type="button"
              className="dashboard-sidebar-toggle hidden h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-transparent text-[#101828] transition-colors hover:border-[#e8efe9] hover:bg-[#f4faf5] lg:inline-flex"
              title={sidebarOpen ? 'Collapse '+navigationPosition+' sidebar' : 'Open '+navigationPosition+' sidebar'}
              aria-label={sidebarOpen ? 'Collapse '+navigationPosition+' sidebar' : 'Open '+navigationPosition+' sidebar'}
              aria-expanded={sidebarOpen}
              onClick={() => {
                const next = !sidebarOpen;
                setSidebarOpen(next);
                try {
                  localStorage.setItem('clientSidebarOpen', next ? '1' : '0');
                } catch {
                  /* ignore */
                }
                window.dispatchEvent(new CustomEvent('client-sidebar-toggle', { detail: { open: next } }));
              }}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-[16px] w-[16px]" strokeWidth={1.75} />
              ) : (
                <PanelLeftOpen className="h-[16px] w-[16px]" strokeWidth={1.75} />
              )}
            </button>
  );

  if (shopify) {
    return (
      <>
      <header className={adminHeaderClass}>
        <div className="dashboard-header-grid grid h-full items-center">
          {/* Brand — logo + Free plan dropdown */}
          <div className="dashboard-header-brand relative z-[1] flex min-w-0 items-center justify-start gap-2">
            {navigationPosition === 'left' && sidebarToggle}
            <Link
              href="/client/dashboard"
              className="inline-flex shrink-0 items-center rounded-[10px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b7e4c0]"
              aria-label="Go to dashboard"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {!branding.logo || branding.logo === CODIIC_LOGO ? (
                <span className="dashboard-header-logo codiic-themed-logo max-w-full">
                  <img src={CODIIC_LOGO} alt="Codiic™" />
                </span>
              ) : (
                <img
                  src={branding.logo}
                  alt={branding.name || "Codiic"}
                  className="dashboard-header-logo h-auto max-w-full object-contain"
                />
              )}
            </Link>
            <div className="relative hidden xl:block" ref={planRef}>
              <button
                type="button"
                onClick={() => setShowPlan(!showPlan)}
                className={adminHeaderPlanChipClass}
                aria-expanded={showPlan}
                aria-haspopup="listbox"
                aria-label={`${planLabel} menu`}
              >
                <span>Free Plan</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#5f6f68]" strokeWidth={2.25} />
              </button>
              {showPlan && (
                <div className={`${adminHeaderDropdownClass} left-0 right-auto w-64 animate-[orbitly-pop_140ms_ease-out]`}>
                  <div className="border-b border-[#e8efe9]/80 px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a9a93]">
                      Current plan
                    </p>
                    <p className="mt-0.5 text-[13px] font-semibold text-[#101828]">{planLabel}</p>
                  </div>
                  {(workspaces?.length || 0) > 0 ? (
                    <div className="py-1">
                      <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a9a93]">
                        Workspaces
                      </p>
                      {workspaces.map((ws) => (
                        <button
                          key={ws._id}
                          type="button"
                          onClick={() => {
                            void switchWorkspace(ws._id);
                            setShowPlan(false);
                          }}
                          className={adminHeaderDropdownItemClass(ws._id === currentWorkspace?._id)}
                        >
                          <Building2 className="h-4 w-4 shrink-0 text-[#6b7a74]" />
                          <span className="min-w-0 flex-1 truncate text-left">
                            {displayPersonName(ws.name) || "Workspace"}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {showWallet ? (
                    <div className="border-t border-[#e8efe9]/80 py-1">
                      <Link
                        href="/client/subscriptions"
                        onClick={() => setShowPlan(false)}
                        className={adminHeaderDropdownItemClass()}
                      >
                        <Sparkles className="h-4 w-4 shrink-0 text-[#6b7a74]" />
                        <span>Subscription plans</span>
                      </Link>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          {/* Centered global search (Ctrl + K) */}
          <div className="dashboard-header-search-slot relative z-0 flex w-full min-w-0 justify-self-center justify-center overflow-visible">
            <ClientGlobalSearch mobileIconOnly className="min-w-0 max-w-full" />
          </div>

          {/* Language · compact profile · notifications */}
          <div className="dashboard-header-actions relative z-[1210] flex min-w-0 shrink-0 items-center justify-end">
            <DashboardThemePicker userId={user?._id} />
            {!isAdmin && (
              <div className="relative" ref={langRef}>
                <button
                  type="button"
                  onClick={() => setShowLang(!showLang)}
                  title="Change panel language"
                  className={adminHeaderControlClass}
                >
                  <Globe className="h-4 w-4 text-[#6b7a74]" />
                  <span className="hidden xl:inline">
                    {(LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0]).name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#6b7a74]" />
                </button>
                {showLang && (
                  <div className={`${adminHeaderDropdownClass} max-h-80 w-44 overflow-y-auto py-1 animate-[orbitly-pop_140ms_ease-out]`}>
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          setLang(l.code);
                          setShowLang(false);
                        }}
                        className={adminHeaderDropdownItemClass(l.code === lang)}
                      >
                        {l.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="relative" ref={wsRef}>
              <button
                type="button"
                onClick={() => setShowWsDropdown(!showWsDropdown)}
                className={`${adminHeaderControlClass} gap-2 pl-1.5 pr-2`}
                aria-label="Account menu"
                aria-expanded={showWsDropdown}
                aria-controls="dashboard-account-menu"
              >
                <div className={workspaceAvatarClass}>
                  {getInitials(displayPersonName(user?.name) || profileLabel)}
                </div>
                <div className="hidden min-w-0 text-left xl:block">
                  <div className="max-w-[104px] truncate text-[13px] font-semibold leading-tight text-[#101828]">
                    {displayPersonName(user?.name) || activeStore?.storeName || profileLabel}
                  </div>
                  <div className="max-w-[104px] truncate text-[10px] font-medium leading-tight text-[#8a9a93]">
                    {userRole}
                  </div>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-[#6b7a74] sm:block" />
              </button>
              {showWsDropdown && (
                <div id="dashboard-account-menu" role="dialog" aria-label="Account and stores" className="dashboard-account-menu animate-[orbitly-pop_140ms_ease-out]" onKeyDown={(event) => { if (event.key === 'Escape') { setShowWsDropdown(false); wsRef.current?.querySelector('button')?.focus(); } }}>
                  <div className="dashboard-account-profile">
                    <div className="dashboard-account-avatar">
                        {getInitials(displayPersonName(user?.name) || profileLabel)}
                    </div>
                    <div className="dashboard-account-profile-copy">
                        <div className="dashboard-account-name">
                          {displayPersonName(user?.name) || profileLabel}
                        </div>
                        <div className="dashboard-account-meta">
                          {userRole}
                          {currentWorkspace?.name
                            ? ` \u00b7 ${displayPersonName(currentWorkspace.name)}`
                            : ""}
                        </div>
                    </div>
                  </div>

                  {showWallet && canManageStores && (
                    <div className="dashboard-account-content">
                      {canManageStores ? (
                        <>
                          <div className="dashboard-account-section-title">Stores <span>{stores.length}</span></div>
                          <div className="dashboard-account-stores" role="group" aria-label="Switch store">
                          {stores.map((s) => (
                            <button
                              key={s._id}
                              type="button"
                              onClick={() => {
                                setActiveStoreId(s._id);
                                setShowWsDropdown(false);
                              }}
                              className="dashboard-account-store dashboard-account-row"
                              aria-pressed={s._id === activeStore?._id}
                              title={s.storeName}
                            >
                              <span className="dashboard-account-store-icon"><Store className="h-4 w-4" /></span>
                              <span className="dashboard-account-store-copy">
                              <span className="dashboard-account-store-name">{s.storeName}</span>
                              {s.subdomain?.subdomain ? (
                                <span className="dashboard-account-store-domain">
                                  {s.subdomain.subdomain}
                                </span>
                              ) : null}
                              </span>
                              {s._id === activeStore?._id && <span className="dashboard-account-selected" title="Active store"><Check className="h-3.5 w-3.5" strokeWidth={2.7} /></span>}
                            </button>
                          ))}
                          </div>
                          <button
                            type="button"
                            onClick={openCreateStoreModal}
                            className="dashboard-account-row dashboard-account-create"
                          >
                            <span className="dashboard-account-action-icon"><Plus className="h-4 w-4" /></span>
                            <span>Create new store</span>
                          </button>
                        </>
                      ) : null}
                    </div>
                  )}

                  <div className="dashboard-account-footer">
                    <button
                      type="button"
                      onClick={() => {
                        setShowWsDropdown(false);
                        logout(isAdmin ? undefined : GATEWAY_LOGOUT_URL);
                      }}
                      className="dashboard-account-row dashboard-account-logout"
                    >
                      <span className="dashboard-account-action-icon"><LogOut className="h-4 w-4" /></span>
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setShowNotif(!showNotif);
                  if (!showNotif) loadNotifs();
                }}
                className={`${adminHeaderIconButtonClass} relative`}
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
              {showNotif && (
                <div className={`${adminHeaderDropdownClass} flex max-h-96 w-[min(20rem,calc(100vw-1.5rem))] flex-col overflow-hidden p-0 animate-[orbitly-pop_140ms_ease-out]`}>
                  <div className="flex items-center justify-between border-b border-[#e8efe9]/80 px-3 py-2.5">
                    <h4 className="text-sm font-semibold text-[#101828]">Notifications</h4>
                    <div className="flex items-center gap-1">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#8a8a8a] transition-colors hover:bg-[#f4faf5] hover:text-[#303030]"
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowNotif(false)}
                        className="rounded-lg p-1 text-[#8a8a8a] transition-colors hover:bg-[#f4faf5]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {notifLoading ? (
                      <div className="p-6 text-center text-sm text-[#8a8a8a]">Loading...</div>
                    ) : notifs.length === 0 ? (
                      <div className="p-6 text-center text-sm text-[#8a8a8a]">No notifications yet</div>
                    ) : (
                      notifs.map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => openNotif(n)}
                          className={`block w-full border-b border-[#ebebeb]/80 px-3 py-2.5 text-left transition-colors hover:bg-[#f4faf5]/80 ${n.link ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                          <div className="flex items-start gap-2">
                            {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#00896F]" />}
                            <div className="min-w-0 flex-1">
                              <p className={`text-sm ${n.read ? 'text-[#6b7280]' : 'font-medium text-[#303030]'}`}>{n.title}</p>
                              {n.body ? <p className="mt-0.5 truncate text-xs text-[#8a8a8a]">{n.body}</p> : null}
                              <p className="mt-0.5 text-xs text-[#8a8a8a]">
                                {new Date(n.createdAt).toLocaleString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            {navigationPosition === 'right' && sidebarToggle}
          </div>
        </div>
      </header>

      <AppFormModal
        open={showCreateStore}
        eyebrow="New store"
        title="Create store"
        description="A default Informatic subdomain is assigned automatically when the store is created."
        onClose={() => setShowCreateStore(false)}
        onSubmit={(e) => {
          e.preventDefault();
          void handleCreateStore();
        }}
        confirmLabel="Create store"
        confirmLoadingLabel="Creating…"
        loading={creatingStore}
        error={createStoreError}
      >
        <label className={appModalLabelClass}>
          Store name <span className="text-emerald-600">*</span>
          <input
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className={appModalFieldClass}
            placeholder="Acme Website"
            maxLength={100}
            disabled={creatingStore}
            autoFocus
          />
        </label>
        <label className={appModalLabelClass}>
          Description
          <textarea
            value={storeDescription}
            onChange={(e) => setStoreDescription(e.target.value)}
            rows={3}
            className={`${appModalFieldClass} min-h-[100px] resize-y`}
            placeholder="What this Informatic site is for…"
            maxLength={500}
            disabled={creatingStore}
          />
        </label>
      </AppFormModal>
      </>
    );
  }

  /* Default header (admin panel / legacy) */
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-100 bg-white/80 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80 lg:px-6">
      <div className="flex flex-1 items-center gap-4">
        <div className="relative hidden w-full max-w-md md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            autoComplete="off"
            placeholder="Search..."
            className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:bg-gray-700"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        {!isAdmin && (
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setShowLang(!showLang)}
              title="Change panel language"
              className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">
                {(LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0]).name}
              </span>
              <ChevronDown className="h-3 w-3 text-gray-400" />
            </button>
            {showLang && (
              <div className="absolute right-0 top-full z-50 mt-2 max-h-80 w-44 overflow-hidden overflow-y-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      setLang(l.code);
                      setShowLang(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      l.code === lang
                        ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={handleClearCache}
          disabled={clearing}
          title="Clear Cache & Reload"
          className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-emerald-900/30"
        >
          <RefreshCw className={`h-4 w-4 ${clearing ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Clear Cache</span>
        </button>
        {!isAdmin && workspaces.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowWsDropdown(!showWsDropdown)}
              className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              <Building2 className="h-4 w-4 text-gray-500" />
              <span className="hidden max-w-[120px] truncate dark:text-gray-200 sm:inline">
                {currentWorkspace?.name || "Select"}
              </span>
              <ChevronDown className="h-3 w-3 text-gray-400" />
            </button>
            {showWsDropdown && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                {workspaces.map((ws) => (
                  <button
                    key={ws._id}
                    type="button"
                    onClick={() => {
                      switchWorkspace(ws._id);
                      setShowWsDropdown(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      ws._id === currentWorkspace?._id
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {ws.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotif(!showNotif);
              if (!showNotif) loadNotifs();
            }}
            className="relative rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-gray-800">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 top-full z-50 mt-2 flex max-h-96 w-80 flex-col overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
              <div className="flex items-center justify-between border-b border-gray-100 p-3 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h4>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="rounded-lg px-2 py-1 text-[11px] font-medium text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
                    >
                      Mark all read
                    </button>
                  )}
                  <button type="button" onClick={() => setShowNotif(false)}>
                    <X className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {notifLoading ? (
                  <div className="p-6 text-center text-sm text-gray-400">Loading...</div>
                ) : notifs.length === 0 ? (
                  <div className="p-6 text-center text-sm text-gray-400">No notifications yet</div>
                ) : (
                  notifs.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => openNotif(n)}
                      className={`block w-full border-b border-gray-50 px-3 py-2 text-left transition-colors hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-700/50 ${n.link ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className="flex items-start gap-2">
                        {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#00896F]" />}
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm ${n.read ? 'text-gray-500 dark:text-gray-400' : 'font-medium text-gray-700 dark:text-gray-200'}`}>{n.title}</p>
                          {n.body ? <p className="mt-0.5 truncate text-xs text-gray-400">{n.body}</p> : null}
                          <p className="mt-0.5 text-xs text-gray-400">
                            {new Date(n.createdAt).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
