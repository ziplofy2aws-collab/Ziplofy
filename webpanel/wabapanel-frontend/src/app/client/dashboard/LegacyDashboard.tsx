'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MessageSquare, Send, CheckCheck, Eye, AlertCircle, Users, WifiOff, Wallet, ArrowRight, Kanban,
  Megaphone, LayoutTemplate, Phone, Calendar, ShoppingBag, Zap, Clock, TrendingUp, BellRing,
} from '@/components/layout/DashboardIconPacks';
import Badge from '@/components/ui/Badge';
import DashboardBento from '@/components/dashboard/DashboardBento';
import { getClientDashboardCache, requestClientDashboard } from '@/lib/clientDashboardCache';
import { useAuthStore } from '@/stores/authStore';
import { displayPersonName } from '@/lib/brand';
import AppStatusScreen from '@/components/status/AppStatusScreen';
import { useBusyStore } from '@/stores/busyStore';
import {
  adminContentColumnClass,
  dashboardChartCardShell,
} from '@/components/layout/dashboard-ui';
import {
  ShopifyPanel,
  ShopifySection,
  ShopifyStatCard,
  StatusBadge,
} from '@/components/dashboard/ShopifyDashboard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
} from 'recharts';

interface DashboardData {
  contacts: number;
  conversations: { total: number; active: number };
  messages: { sent: number; delivered: number; read: number; failed: number; total: number };
  messageChart: Array<{ _id: string; sent: number; received: number; total: number }>;
  recentConversations: Array<{ _id: string; contact: { name: string; phone: string }; lastMessage: { text: string }; updatedAt: string }>;
  walletBalance: number;
  rateCard?: { marketing: number; utility: number; authentication: number; service: number } | null;
  whatsappConnected: boolean;
  campaigns?: { total: number; running: number; scheduled: number; completed: number; draft: number; paused: number; failed: number; sentTotal: number };
  recentCampaigns?: Array<{ _id: string; name: string; type: string; status: string; stats?: { sent?: number; failed?: number }; createdAt: string }>;
  templates?: { total: number; approved: number; pending: number; rejected: number };
  presets?: number;
  aiCalls?: { total: number; completed: number; failed: number; minutes: number };
  appointments?: { total: number; upcoming: number };
  orders?: { total: number; revenue: number };
  keywords?: number;
  unreadCount?: number;
  newContacts?: number;
  contactChart?: Array<{ _id: string; count: number }>;
  spend?: number;
  today?: { sent: number; received: number };
  todayAppointments?: Array<{ _id: string; title: string; contactName: string; contactPhone: string; startTime: string; status: string; date?: string }>;
  dueReminders?: Array<{ _id: string; text: string; remindAt: string; contact?: { name?: string; phone?: string } }>;
  resolvedCount?: number;
  botFlowsActive?: number;
}



const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

const listRowClass = 'cd-list-row flex items-center justify-between gap-3 border-b border-[#eef3ef] py-2.5 last:border-0';

export default function DashboardPage() {
  const { user, currentWorkspace } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(() => getClientDashboardCache<DashboardData>());
  const [loading, setLoading] = useState(() => !getClientDashboardCache<DashboardData>());
  const [animateCharts, setAnimateCharts] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimateCharts(!preference.matches);
    sync(); preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  // Nav already shows ActionBusyOverlay — don't stack a second Lottie under it.
  const navBusy = useBusyStore((s) => s.count > 0 || s.navPending);

  // Stale-while-revalidate: cached data renders instantly, fresh data swaps in silently.
  useEffect(() => {
    let cancelled = false;
    requestClientDashboard<DashboardData>().then((fresh) => {
      if (cancelled) return;
      if (fresh) setData(fresh);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const m = data?.messages;
  const chartData = (data?.messageChart || []).map((d) => ({
    date: fmtDate(d._id),
    sent: d.sent,
    received: d.received,
    total: d.total,
  }));
  const contactData = (data?.contactChart || []).map((d) => ({
    date: fmtDate(d._id),
    contacts: d.count,
  }));

  const delivery = [
    { label: 'Failed', value: m?.failed || 0 },
    { label: 'Read', value: m?.read || 0 },
    { label: 'Delivered', value: m?.delivered || 0 },
    { label: 'Sent', value: m?.sent || 0 },
  ];

  const whatsappConnected = !!(currentWorkspace?.whatsapp?.isConnected || data?.whatsappConnected);

  if (loading) {
    if (navBusy) {
      return <div className={`${adminContentColumnClass} min-h-[60vh]`} aria-busy="true" />;
    }
    return (
      <div className={`${adminContentColumnClass} flex min-h-[60vh] items-center justify-center`}>
        <AppStatusScreen variant="loading" fullScreen={false} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="cd-dashboard cd-overview">
        <header className="cd-welcome"><div className="cd-welcome-copy"><h1>Dashboard</h1><p>Workspace overview</p></div></header>
        <div className="studio-data-unavailable" role="alert">
          <AlertCircle className="h-6 w-6"/>
          <div><h2>Dashboard data is unavailable</h2><p>Refresh the page to try loading your workspace activity again.</p></div>
          <button type="button" className="cd-button cd-button-secondary" onClick={()=>window.location.reload()}>Refresh</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cd-dashboard cd-overview">
      <div className="cd-dashboard-stack">
        <header className="cd-welcome">
          <div className="cd-welcome-copy">
            <h1>Dashboard</h1>
            <p>Welcome back{displayPersonName(user?.name) ? ', ' + displayPersonName(user?.name) : ''}. Here&apos;s your workspace at a glance.</p>
            <div className="cd-welcome-actions">
              <Link href="/client/chat" className="cd-button cd-button-primary"><MessageSquare className="h-4 w-4"/> Open inbox <ArrowRight className="h-4 w-4"/></Link>
              {(user?.role !== 'agent' || !(user as unknown as {permissions?: string[]})?.permissions?.length || (user as unknown as {permissions?: string[]})?.permissions?.includes('pipelines')) && (
                <Link href="/client/pipelines" className="cd-button cd-button-secondary"><Kanban className="h-4 w-4"/> Sales pipeline</Link>
              )}
            </div>
          </div>
          <div className="cd-welcome-status">
            <StatusBadge connected={whatsappConnected} connectedLabel="WhatsApp connected" disconnectedLabel="WhatsApp disconnected"/>
            <div className="cd-hero-date"><Calendar className="h-4 w-4"/> {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</div>
          </div>
        </header>
        <DashboardBento sent={data?.today?.sent || 0} received={data?.today?.received || 0}
          unread={data?.unreadCount || 0} newContacts={data?.newContacts || 0} delivery={delivery}/>
        <ShopifySection title="Analytics & trends" icon={<TrendingUp />} accent="purple">
          <div className="cd-panel-grid cd-chart-primary-grid">
            <div className={`cd-chart-card cd-chart-wide ${dashboardChartCardShell}`}>
              <h3 className="text-[13px] font-semibold text-[#101828]">Message analytics (30 days)</h3>
              <p className="mt-0.5 text-[12px] text-[#6b7a74]">Sent vs received messages</p><div className="cd-chart-legend"><span><i style={{background:"var(--studio-chart-a)"}}/> Sent</span><span><i style={{background:"var(--studio-chart-b)"}}/> Received</span></div>
              <div className="mt-4 h-64">
                {chartData.length ? (
<ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barCategoryGap="22%">
                    <defs>
                      <linearGradient id="studio-sent-gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--studio-chart-a)" stopOpacity="1"/>
                        <stop offset="100%" stopColor="var(--studio-chart-a)" stopOpacity=".45"/>
                      </linearGradient>
                      <pattern id="studio-received-stripes" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(40)">
                        <rect width="6" height="6" fill="var(--studio-chart-b)" fillOpacity=".2"/>
                        <rect width="2.5" height="6" fill="var(--studio-chart-b)"/>
                      </pattern>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--cd-line)" />
                    <XAxis dataKey="date" fontSize={11} tick={{ fill: 'var(--cd-muted)' }} />
                    <YAxis fontSize={11} tick={{ fill: 'var(--cd-muted)' }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--cd-line)', backgroundColor: 'var(--cd-card)', color: 'var(--cd-ink)', fontSize: 12 }} />
                    <Bar isAnimationActive={animateCharts} animationDuration={700} dataKey="sent" fill="url(#studio-sent-gradient)" name="Sent" radius={[6, 6, 0, 0]} />
                    <Bar isAnimationActive={animateCharts} animationDuration={800} dataKey="received" fill="url(#studio-received-stripes)" name="Received" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                ) : <div className="cd-chart-empty">No messages in this period yet</div>}
              </div>
            </div>

            <div className={`cd-chart-card ${dashboardChartCardShell}`}>
              <h3 className="text-[13px] font-semibold text-[#101828]">Delivery overview</h3>
              <p className="mt-0.5 text-[12px] text-[#6b7a74]">Individual message counts by status</p>
              <div className="studio-detail-status">
                {[...delivery].reverse().map((item,i)=><div className="studio-detail-row" key={item.label}>
                  <div><span>{item.label}</span><strong>{item.value.toLocaleString('en-IN')}</strong></div>
                  <div className="studio-detail-track"><span data-pattern={i} style={{width:item.value/Math.max(1,...delivery.map(row=>row.value))*100+'%'}}/></div>
                </div>)}
              </div>
            </div>
          </div>

          <div className="cd-panel-grid">
            <div className={`cd-chart-card ${dashboardChartCardShell}`}>
              <h3 className="text-[13px] font-semibold text-[#101828]">Contact growth (30 days)</h3>
              <div className="mt-4 h-56">
                {contactData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={contactData}>
                      <defs>
                        <linearGradient id="studio-contact-gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--studio-chart-a)" stopOpacity=".40"/>
                          <stop offset="100%" stopColor="var(--studio-chart-a)" stopOpacity=".02"/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--cd-line)" />
                      <XAxis dataKey="date" fontSize={11} tick={{ fill: 'var(--cd-muted)' }} />
                      <YAxis fontSize={11} allowDecimals={false} tick={{ fill: 'var(--cd-muted)' }} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--cd-line)', backgroundColor: 'var(--cd-card)', color: 'var(--cd-ink)', fontSize: 12 }} />
                      <Area isAnimationActive={animateCharts} animationDuration={750} type="monotone" dataKey="contacts" stroke="var(--studio-chart-a)" strokeWidth={2.5} fill="url(#studio-contact-gradient)" name="New contacts" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-[13px] text-admin-text-subdued">
                    No new contacts yet
                  </div>
                )}
              </div>
            </div>

            <ShopifyPanel title="Recent campaigns" actionLabel="View all" actionHref="/client/broadcasts" accent="purple">
              <div className="space-y-0">
                {(data?.recentCampaigns || []).length ? (
                  (data?.recentCampaigns || []).map((c) => (
                    <div key={c._id} className={listRowClass}>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-admin-text">{c.name}</p>
                        <p className="text-[12px] text-admin-text-subdued">
                          {c.type} · sent {c.stats?.sent || 0}
                          {c.stats?.failed ? ` · failed ${c.stats.failed}` : ''}
                        </p>
                      </div>
                      <Badge variant={c.status === 'completed' || c.status === 'running' ? 'success' : c.status === 'failed' ? 'danger' : 'default'}>
                        {c.status}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-[13px] text-admin-text-subdued">No campaigns yet</p>
                )}
              </div>
            </ShopifyPanel>

            <ShopifyPanel title="Recent conversations" actionLabel="Open inbox" actionHref="/client/chat" accent="emerald">
              <div className="space-y-0">
                {(data?.recentConversations || []).length ? (
                  (data?.recentConversations || []).map((c) => (
                    <div key={c._id} className={listRowClass}>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-admin-text">
                          {c.contact?.name || c.contact?.phone}
                        </p>
                        <p className="truncate text-[12px] text-admin-text-subdued">{c.lastMessage?.text || ''}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1 text-[11px] text-admin-text-subdued">
                        <Clock className="h-3 w-3" />
                        {new Date(c.updatedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-[13px] text-admin-text-subdued">No conversations yet</p>
                )}
              </div>
            </ShopifyPanel>
          </div>
        </ShopifySection>

        <ShopifySection title="Action needed today" icon={<BellRing />} accent="red">
          <div className="cd-panel-grid">
            <ShopifyPanel title="Upcoming appointments" actionLabel="View all" actionHref="/client/appointments" accent="blue">
              <div className="space-y-0">
                {(data?.todayAppointments || []).length ? (
                  (data?.todayAppointments || []).map((a) => (
                    <div key={a._id} className={listRowClass}>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-admin-text">{a.title}</p>
                        <p className="truncate text-[12px] text-admin-text-subdued">{a.contactName || a.contactPhone}</p>
                      </div>
                      <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                        {a.date ? `${new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} ` : ''}
                        {a.startTime}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-[13px] text-admin-text-subdued">No upcoming appointments</p>
                )}
              </div>
            </ShopifyPanel>

            <ShopifyPanel title="Due reminders" actionLabel="Open inbox" actionHref="/client/chat" accent="red">
              <div className="space-y-0">
                {(data?.dueReminders || []).length ? (
                  (data?.dueReminders || []).map((r) => (
                    <div key={r._id} className={listRowClass}>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-red-600">
                          {r.contact?.name || r.contact?.phone || 'Contact'}
                        </p>
                        <p className="truncate text-[12px] text-admin-text-subdued">{r.text}</p>
                      </div>
                      <span className="shrink-0 text-[11px] text-red-500">
                        {new Date(r.remindAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-[13px] text-admin-text-subdued">No pending reminders</p>
                )}
              </div>
            </ShopifyPanel>

            <div className="cd-action-stats">
              <ShopifyStatCard title="Active chats" value={data?.conversations?.active || 0} subtitle={`${data?.resolvedCount || 0} resolved`} icon={<MessageSquare />} href="/client/chat" color="blue" />
              <ShopifyStatCard title="Active bot flows" value={data?.botFlowsActive || 0} subtitle="Auto-replying 24×7" icon={<Zap />} href="/client/bot-flows" color="purple" />
              <ShopifyStatCard title="AI follow-ups" value="Review" subtitle="Needs reply / gone quiet" icon={<TrendingUp />} href="/client/followups" color="indigo" />
            </div>
          </div>
        </ShopifySection>

        {data?.rateCard && (
          <ShopifyPanel title="Message rate card" accent="purple">
            <p className="mb-3 text-[12px] text-admin-text-subdued">Price per delivered message in INR</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  { label: 'Marketing', rate: data.rateCard.marketing, box: 'border-[#aee9d1]/80 bg-gradient-to-br from-[#eef8f0]/95 via-white/55 to-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md', text: 'text-[#0f766e]' },
                  { label: 'Utility', rate: data.rateCard.utility, box: 'border-[#aee9d1]/70 bg-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md', text: 'text-[#00896F]' },
                  { label: 'Authentication', rate: data.rateCard.authentication, box: 'border-white/70 bg-[#eef8f0]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md', text: 'text-[#0f766e]' },
                  { label: 'Service', rate: data.rateCard.service, box: 'border-[#aee9d1]/80 bg-gradient-to-br from-white/60 via-[#eef8f0]/80 to-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md', text: 'text-[#00896F]' },
                ] as const
              ).map(({ label, rate, box, text }) => (
                <div key={label} className={`rounded-lg border px-3 py-2.5 ${box}`}>
                  <p className={`text-[12px] ${text}`}>{label}</p>
                  <p className={`mt-1 text-lg font-semibold tabular-nums ${text}`}>
                    ₹{Number(rate || 0).toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          </ShopifyPanel>
        )}

        <ShopifySection title="Messaging & contacts" icon={<MessageSquare />} accent="emerald">
          <div className="cd-stat-grid">
            <ShopifyStatCard title="Total contacts" value={data?.contacts || 0} icon={<Users />} href="/client/contacts" color="blue" />
            <ShopifyStatCard title="Messages sent (30d)" value={m?.sent || 0} icon={<Send />} href="/client/chat" color="emerald" />
            <ShopifyStatCard title="Delivered" value={m?.delivered || 0} icon={<CheckCheck />} href="/client/chat" color="purple" />
            <ShopifyStatCard title="Read" value={m?.read || 0} icon={<Eye />} href="/client/chat" color="orange" />
          </div>
          <div className="cd-stat-grid">
            <ShopifyStatCard title="Conversations" value={data?.conversations?.total || 0} icon={<MessageSquare />} href="/client/chat" color="blue" />
            <ShopifyStatCard title="Failed" value={m?.failed || 0} icon={<AlertCircle />} href="/client/chat" color="red" />
            <ShopifyStatCard title="Campaigns" value={`${data?.campaigns?.running || 0} running / ${data?.campaigns?.total || 0}`} icon={<Megaphone />} href="/client/broadcasts" color="purple" />
          </div>
        </ShopifySection>

        <ShopifySection title="Business & operations" icon={<Phone />} accent="indigo">
          <div className="cd-stat-grid">
            <ShopifyStatCard title="AI calls" value={`${data?.aiCalls?.total || 0} (${data?.aiCalls?.minutes || 0} min)`} icon={<Phone />} href="/client/ai-calling" color="blue" />
            <ShopifyStatCard title="Appointments" value={`${data?.appointments?.upcoming || 0} upcoming / ${data?.appointments?.total || 0}`} icon={<Calendar />} href="/client/appointments" color="orange" />
            <ShopifyStatCard title="Templates" value={`${data?.templates?.approved || 0} approved / ${data?.templates?.total || 0}`} icon={<LayoutTemplate />} href="/client/templates" color="purple" />
            <ShopifyStatCard title="Spend (30d)" value={`₹${(data?.spend || 0).toFixed(2)}`} icon={<Zap />} href="/client/transactions" color="red" />
          </div>
        </ShopifySection>

        {/* Quick tools */}
        <ShopifySection title="Quick tools" icon={<Zap />} accent="rose">
          <div className="cd-stat-grid">
            <ShopifyStatCard title="Preset templates" value={data?.presets || 0} icon={<Zap />} href="/client/save-money/templates" color="emerald" />
            <ShopifyStatCard title="Auto-reply keywords" value={data?.keywords || 0} icon={<Zap />} href="/client/keywords" color="blue" />
            <ShopifyStatCard title="Orders" value={data?.orders?.total || 0} icon={<ShoppingBag />} href="/client/orders" color="purple" />
            <ShopifyStatCard title="Order revenue" value={`₹${(data?.orders?.revenue || 0).toFixed(0)}`} icon={<Wallet />} href="/client/orders" color="orange" />
          </div>
        </ShopifySection>

        {!whatsappConnected && (
          <div className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-[#b7e4c0] bg-white/90 px-5 py-4 shadow-[0_8px_24px_rgba(15,61,46,0.04)] sm:flex-row sm:items-center sm:justify-between">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#eef8f0] to-[#f0fdf9]" aria-hidden />
            <div className="relative flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d4f4d8]">
                <WifiOff className="h-4 w-4 text-[#0f766e]" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#0f3d2e]">Connect WhatsApp to start messaging</p>
                <p className="mt-0.5 text-[12px] text-[#3d4a45]/80">
                  Link your WhatsApp Business account to send broadcasts and manage inbox conversations.
                </p>
              </div>
            </div>
            <Link
              href="/client/whatsapp"
              className="relative inline-flex shrink-0 items-center justify-center rounded-xl bg-[#00896F] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,137,111,0.25)] transition-all duration-200 hover:bg-[#007a63]"
            >
              Connect WhatsApp
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
