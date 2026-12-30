'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { crmApi } from '@/lib/api';
import { getCached, cachedRequest } from '@/lib/clientDashboardCache';
import {
  Users, CheckCircle2, XCircle, Trophy, IndianRupee, Package,
  MessageCircle, RefreshCw, Milestone, Tags, UserRound, Layers, LayoutDashboard,
} from 'lucide-react';
import { StageFlow, InsightStats, InsightTrend, InsightRank, InsightGauge } from '@/components/analytics/CrmInsights';

interface Breakdown { _id: string; name: string; color?: string; count: number }
interface DashboardData {
  totalLeads: number; closedTotal: number; wonCount: number; openLeads: number;
  totalValue: number; totalItems: number; msgIn: number; msgOut: number;
  stageBreakdown: Breakdown[]; labelBreakdown: Breakdown[]; agentBreakdown: Breakdown[];
  unassigned: number; closeReasons: { reason: string; count: number }[];
  series: { date: string; count: number }[];
}

const fmt = (d: Date) => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");

function presetRange(key: string): { from: string; to: string } {
  const now = new Date();
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const end = new Date(now); end.setHours(0, 0, 0, 0);
  if (key === 'today') { /* same day */ }
  else if (key === 'yesterday') { start.setDate(start.getDate() - 1); end.setDate(end.getDate() - 1); }
  else if (key === 'tomorrow') { start.setDate(start.getDate() + 1); end.setDate(end.getDate() + 1); }
  else if (key === '7d') { start.setDate(start.getDate() - 6); }
  else if (key === '30d') { start.setDate(start.getDate() - 29); }
  else if (key === '12m') { start.setMonth(start.getMonth() - 12); }
  else if (key === 'all') { return { from: '', to: '' }; }
  return { from: fmt(start), to: fmt(end) };
}

const PRESETS: { k: string; label: string }[] = [
  { k: 'today', label: 'Today' },
  { k: 'yesterday', label: 'Yesterday' },
  { k: 'tomorrow', label: 'Tomorrow' },
  { k: '7d', label: 'Last 7 days' },
  { k: '30d', label: 'Last 30 days' },
  { k: '12m', label: 'Last 12 months' },
  { k: 'all', label: 'All time' },
];

export default function LeadDashboardPage() {
  const router = useRouter();
  const [preset, setPreset] = useState('30d');
  const [from, setFrom] = useState(presetRange('30d').from);
  const [to, setTo] = useState(presetRange('30d').to);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const request = useRef(0);

  const load = useCallback(() => {
    const current = ++request.current;
    // SWR: render the cached dashboard instantly, then silently refresh.
    const key = `crm:dashboard:${from || ''}:${to || ''}`;
    const cached = getCached<{ data: { data: DashboardData } }>(key);
    if (cached) { setData(cached.data.data); setLoading(false); }
    else setLoading(true);
    cachedRequest(key, () => crmApi.dashboard({ from: from || undefined, to: to || undefined }))
      .then(r => {
        if (current !== request.current) return;
        if (r) setData(r.data.data);
        else if (!cached) setData(null);
        setLoading(false);
      });
  }, [from, to]);

  useEffect(() => { load(); }, [load]);

  const applyPreset = (k: string) => {
    setPreset(k);
    if (k !== 'custom') { const r = presetRange(k); setFrom(r.from); setTo(r.to); }
  };

  // Drill down into Lead Report with the current time window + a dimension filter.
  const drill = (extra: Record<string, string>) => {
    const p = new URLSearchParams();
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
    router.push(`/client/call-center?${p.toString()}`);
  };


  const formatMoney = (v: number) => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:0}).format(v);
  const mapRows = (rows: Breakdown[]) => rows.map(r=>({id:r._id,name:r.name,count:r.count}));
  const cards = data ? [
    {label:'Total leads',value:data.totalLeads,icon:<Users/>,onClick:()=>drill({})},
    {label:'Open leads',value:data.openLeads,icon:<MessageCircle/>,onClick:()=>drill({tab:'leads'})},
    {label:'Closed leads',value:data.closedTotal,icon:<CheckCircle2/>,onClick:()=>drill({tab:'closed'})},
    {label:'Won leads',value:data.wonCount,icon:<Trophy/>,progress: data.closedTotal ? data.wonCount/data.closedTotal*100 : undefined, detail: data.closedTotal ? `${Math.round(data.wonCount/data.closedTotal*100)}% of closed leads` : 'No closed leads'},
    {label:'Deal value',value:formatMoney(data.totalValue),icon:<IndianRupee/>},
    {label:'Items ordered',value:data.totalItems,icon:<Package/>},
    {label:'Messages received',value:data.msgIn,icon:<MessageCircle/>},
    {label:'Messages sent',value:data.msgOut,icon:<MessageCircle/>},
  ] : [];
  return (
    <main className="ci-scope ci-lead-dashboard">
      <header className="ci-heading"><div><h1>Lead dashboard</h1><p>Monitor lead activity, sales opportunities and team performance.</p></div><div className="ci-actions"><button type="button" className="ci-button" onClick={()=>drill({})}>View report</button><button type="button" onClick={load} disabled={loading} className="ci-button"><RefreshCw size={16} className={loading?'animate-spin':''}/> Refresh</button></div></header>
      <div className="ci-toolbar"><div className="ci-filter" aria-label="Date range">{PRESETS.map(p=><button key={p.k} type="button" onClick={()=>applyPreset(p.k)} aria-pressed={preset===p.k}>{p.label}</button>)}</div><div className="ci-date-range"><input type="date" aria-label="Start date" value={from} onChange={e=>{setFrom(e.target.value);setPreset('custom');}}/><span>to</span><input type="date" aria-label="End date" value={to} onChange={e=>{setTo(e.target.value);setPreset('custom');}}/></div></div>
      {loading && !data ? <div className="ci-panel ci-empty" role="status">Loading lead insights…</div> : !data ? <div className="ci-panel ci-empty" role="status"><div>Lead insights could not load. <button type="button" onClick={load} className="ci-button">Retry</button></div></div> : <>
        <InsightStats items={cards}/>
        <div className="ci-analytics-grid ci-lead-grid">
          <section className="ci-panel ci-lead-flow"><div className="ci-panel-head"><div><h2>Lead distribution</h2><p>Stage assignments · select a stage to view leads</p></div><Milestone size={18}/></div><StageFlow rows={mapRows(data.stageBreakdown || [])} label="Stage entries" onSelect={id=>drill({stage:id})}/></section>
          <section className="ci-panel ci-lead-trend"><div className="ci-panel-head"><div><h2>New leads over time</h2><p>New lead activity in the selected date range</p></div><LayoutDashboard size={17}/></div><InsightTrend series={data.series || []}/></section>
          <section className="ci-panel ci-lead-conversion"><div className="ci-panel-head"><div><h2>Lead conversion</h2><p>Won share of closed leads</p></div><Trophy size={18}/></div><InsightGauge value={data.wonCount} total={data.closedTotal} label="Win rate" caption={data.wonCount+" of "+data.closedTotal+" closed leads"}/></section><section className="ci-panel"><div className="ci-panel-head"><div><h2>Labels, products &amp; services</h2><p>Lead assignments by label</p></div><Tags size={18}/></div><InsightRank rows={mapRows(data.labelBreakdown || [])} onSelect={id=>drill({tag:id})}/></section>
          <section className="ci-panel"><div className="ci-panel-head"><div><h2>Agent performance</h2><p>Leads assigned to each team member</p></div><UserRound size={18}/></div><InsightRank rows={mapRows([...(data.agentBreakdown||[]),...(data.unassigned?[{_id:'__none__',name:'Unassigned',count:data.unassigned}]:[])])} onSelect={id=>drill({agent:id})}/></section>
          <section className="ci-panel"><div className="ci-panel-head"><div><h2>Close reasons</h2><p>Outcomes for closed leads</p></div><Layers size={18}/></div><InsightRank rows={(data.closeReasons||[]).map(c=>({id:c.reason,name:c.reason.replace(/_/g,' ').replace(/^./,v=>v.toUpperCase()),count:c.count}))}/></section>
          <section className="ci-panel"><div className="ci-panel-head"><div><h2>Message activity</h2><p>Inbound and outbound messages</p></div><MessageCircle size={18}/></div><InsightRank rows={[{id:'in',name:'Received',count:data.msgIn},{id:'out',name:'Sent',count:data.msgOut}]}/></section>
        </div>
      </>}
    </main>
  );
}
