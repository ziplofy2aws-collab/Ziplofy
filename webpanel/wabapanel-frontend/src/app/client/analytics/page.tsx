'use client';
import React, { useState, useEffect, useCallback, useId, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Send, CheckCheck, Eye, AlertCircle, MessageSquare, Users, Phone, Megaphone, Wallet,
  TrendingUp, Download, Clock, Timer, BarChart3, RefreshCw, ArrowUpRight,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area,
} from 'recharts';
import api from '@/lib/api';
import { cachedRequest, getCached } from '@/lib/clientDashboardCache';
import useBranding from '@/lib/useBranding';
import { InsightStats, InsightGauge, InsightRank, StageFlow } from '@/components/analytics/CrmInsights';
import './growth-analytics.css';

interface DashData {
  contacts: number;
  conversations: { total: number; active: number };
  messages: { sent: number; delivered: number; read: number; failed: number; total: number };
  messageChart: { _id: string; sent: number; received: number; total: number }[];
  campaigns?: { total: number; running: number; scheduled: number; completed: number; draft: number; paused: number; failed: number; sentTotal: number };
  templates?: { total: number; approved: number; pending: number; rejected: number };
  aiCalls?: { total: number; completed: number; failed: number; minutes: number };
  callChart?: { _id: string; count: number; seconds: number }[];
  contactChart?: { _id: string; count: number }[];
  newContacts?: number;
  spend?: number;
  unreadCount?: number;
  walletBalance?: number;
  hourlyActivity?: { hour: number; count: number }[];
  weekdayActivity?: { day: number; count: number }[];
  topCustomers?: { _id: string; name?: string; phone?: string; total: number; inbound: number; outbound: number; lastAt: string }[];
  campaignTable?: { _id: string; name: string; type: string; status: string; createdAt: string; stats?: { sent?: number; delivered?: number; read?: number; failed?: number; skipped?: number } }[];
  typeBreakdown?: { source: string; count: number }[];
  responseTime?: { avgMinutes: number; medianMinutes: number; samples: number };
}

const RANGES = [
  { value: 7, label: '7 Days' },
  { value: 30, label: '30 Days' },
  { value: 90, label: '90 Days' },
];

const WEEKDAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SOURCE_LABELS: Record<string, string> = {
  manual: 'Manual / Chat',
  template: 'Meta Template',
  preset: 'Preset (Inbox)',
  preset_campaign: 'Preset Campaign',
  campaign: 'Broadcast Campaign',
  drip: 'Drip Campaign',
  keyword_auto_reply: 'Keyword Auto-Reply',
  ai_auto_reply: 'AI Auto-Reply',
  ai_call: 'AI Call',
  ai_call_summary: 'AI Call Summary',
  ai_handoff: 'AI Handoff',
  preset_button_value: 'Button Auto-Reply',
  welcome: 'Welcome Message',
  out_of_office: 'Out of Office',
  automation: 'Automation',
};

const sourceLabel = (s: string) =>
  SOURCE_LABELS[s] || (s.startsWith('appointment') ? 'Appointment' : s.replace(/_/g, ' '));

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
const fmtHour = (h: number) => `${((h % 12) || 12)}${h < 12 ? 'am' : 'pm'}`;
const fmtMins = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${m} min`);

const palette = { accent:'var(--ci-accent)', secondary:'var(--gm-secondary)', grid:'var(--ci-line)', muted:'var(--ci-muted)' };
const fmtNum = (v: number) => Number(v || 0).toLocaleString('en-IN');
const fmtCurrency = (v: number, compact=false) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:compact?1:2,...(compact?{notation:'compact' as const}:{})}).format(v);
const axisTick = {fill:palette.muted,fontSize:11};
const tooltipStyle = {background:'var(--ci-surface)',border:'1px solid var(--ci-line)',borderRadius:10,color:'var(--ci-ink)',fontSize:12,boxShadow:'0 6px 18px #0001'};

function CampaignStatusPill({status}:{status:string}) {
  return <span className="gm-status" data-status={status}><i/>{status}</span>;
}
function ChartEmpty({message}:{message:string}) {
  return <div className="gm-empty"><BarChart3 size={24}/><p>{message}</p></div>;
}
type ChartSeries={key:string; label:string};
type ChartDatum=Record<string,string|number>;
function GrowthChart({data, xKey, series, mode='bar', unit=''}:{data:ChartDatum[];xKey:string;series:ChartSeries[];mode?:'bar'|'area';unit?:string}) {
  const id='gm-chart-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const [animate,setAnimate]=useState(false);
  useEffect(()=>{
    const query=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setAnimate(!query.matches);
    update();query.addEventListener('change',update);
    return ()=>query.removeEventListener('change',update);
  },[]);
  if(!data.length)return <ChartEmpty message="No data in this period."/>;
  const colors=[palette.accent,palette.secondary];
  const axes=<><CartesianGrid vertical={false} strokeDasharray="3 5" stroke={palette.grid}/><XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={axisTick} minTickGap={20}/><YAxis width={42} allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} tickFormatter={v=>new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(v)}/><Tooltip contentStyle={tooltipStyle} labelStyle={{color:'var(--ci-muted)'}} itemStyle={{color:'var(--ci-ink)'}} cursor={{fill:'var(--ci-soft)',opacity:.65}}/>{series.length>1 && <Legend wrapperStyle={{fontSize:11,color:palette.muted}} iconType="circle"/>}</>;
  return <div className="gm-chart" aria-label={series.map(s=>s.label).join(' and ')+(unit?' ('+unit+')':'')}>
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      {mode==='area'? <AreaChart data={data} margin={{top:10,right:8,left:0,bottom:0}}>
        <defs>{series.map((s,i)=><linearGradient key={s.key} id={id+i} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors[i%2]} stopOpacity={.27}/><stop offset="100%" stopColor={colors[i%2]} stopOpacity={.02}/></linearGradient>)}</defs>
        {axes}{series.map((s,i)=><Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={colors[i%2]} strokeWidth={2.4} fill={'url(#'+id+i+')'} isAnimationActive={animate} animationDuration={650} dot={false} activeDot={{r:4,stroke:'var(--ci-surface)',strokeWidth:2}}/>)}
      </AreaChart>:<BarChart data={data} margin={{top:10,right:8,left:0,bottom:0}} barGap={3} barCategoryGap="23%">
        {axes}{series.map((s,i)=><Bar key={s.key} dataKey={s.key} name={s.label} fill={colors[i%2]} radius={[6,6,2,2]} maxBarSize={34} isAnimationActive={animate} animationDuration={600}/>)}
      </BarChart>}
    </ResponsiveContainer>
  </div>;
}
function Panel({title,description,action,children,className=''}:{title:string;description?:string;action?:React.ReactNode;children:React.ReactNode;className?:string}) {
  return <section className={'ci-panel gm-panel '+className}><div className="ci-panel-head"><div><h2>{title}</h2>{description&&<p>{description}</p>}</div>{action}</div>{children}</section>;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const brand = useBranding();
  const [data, setData] = useState<DashData | null>(() => getCached<DashData>('dashboard/client?days=30'));
  const [loading, setLoading] = useState(() => !getCached<DashData>('dashboard/client?days=30'));
  const [days, setDays] = useState(30);
  const [campStatus, setCampStatus] = useState('all');
  const [campType, setCampType] = useState('all');
  const [showAllCamps, setShowAllCamps] = useState(false);
  const [chartMode,setChartMode]=useState<'bar'|'area'>('bar');
  const [callMode,setCallMode]=useState<'calls'|'minutes'>('calls');
  const [timingMode,setTimingMode]=useState<'hour'|'day'>('day');
  const [error,setError]=useState(false);
  const request=useRef(0);

  const fetchData = useCallback(async () => {
    const current=++request.current;
    const key='dashboard/client?days='+days;
    // Stale-while-revalidate: show the last payload instantly, refresh silently.
    const cached=getCached<DashData>(key);
    if(cached)setData(cached);
    setLoading(true);setError(false);
    const res = await cachedRequest(key, () => api.get('/dashboard/client?days='+days));
    if(current===request.current){
      if(res)setData(res.data.data);
      else{setError(true);setData(null);}
      setLoading(false);
    }
  }, [days]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const chartData = (data?.messageChart || []).map((d) => ({
    date: fmtDate(d._id), sent: d.sent, received: d.received, total: d.total,
  }));
  const contactData = (data?.contactChart || []).map((d) => ({ date: fmtDate(d._id), contacts: d.count }));
  const callData = (data?.callChart || []).map((d) => ({
    date: fmtDate(d._id), calls: d.count, minutes: Math.round((d.seconds || 0) / 60),
  }));

  const hourlyData = Array.from({ length: 24 }, (_, h) => ({
    hour: fmtHour(h),
    replies: (data?.hourlyActivity || []).find((x) => x.hour === h)?.count || 0,
  }));
  const weekdayData = [1, 2, 3, 4, 5, 6, 7].map((d) => ({
    day: WEEKDAYS[d],
    replies: (data?.weekdayActivity || []).find((x) => x.day === d)?.count || 0,
  }));
  const bestHour = (data?.hourlyActivity || []).slice().sort((a, b) => b.count - a.count)[0];
  const bestDay = (data?.weekdayActivity || []).slice().sort((a, b) => b.count - a.count)[0];

  const typeData = (data?.typeBreakdown || []).map((t) => ({ name: sourceLabel(t.source), value: t.count }));

  const totalMessages = data?.messages?.total || 0;
  const totalSent = data?.messages?.sent || 0;
  const totalDelivered = data?.messages?.delivered || 0;
  const totalRead = data?.messages?.read || 0;
  const totalFailed = data?.messages?.failed || 0;
  const outbound = totalSent + totalDelivered + totalRead + totalFailed;

  const deliveryRate = outbound > 0 ? (((totalDelivered + totalRead) / outbound) * 100).toFixed(1) : '0';
  const readRate = outbound > 0 ? ((totalRead / outbound) * 100).toFixed(1) : '0';
  const failRate = outbound > 0 ? ((totalFailed / outbound) * 100).toFixed(1) : '0';

  const c = data?.campaigns;
  const campaignPie = [
    { name: 'Completed', value: c?.completed || 0 },
    { name: 'Draft', value: c?.draft || 0 },
    { name: 'Running', value: c?.running || 0 },
    { name: 'Scheduled', value: c?.scheduled || 0 },
    { name: 'Failed', value: c?.failed || 0 },
    { name: 'Paused', value: c?.paused || 0 },
  ].filter((d) => d.value > 0);

  const allCamps = data?.campaignTable || [];
  const campTypes = Array.from(new Set(allCamps.map((cp) => cp.type).filter(Boolean)));
  const campStatuses = Array.from(new Set(allCamps.map((cp) => cp.status).filter(Boolean)));
  const filteredCamps = allCamps.filter(
    (cp) => (campStatus === 'all' || cp.status === campStatus) && (campType === 'all' || cp.type === campType),
  );
  const visibleCamps = showAllCamps ? filteredCamps : filteredCamps.slice(0, 10);

  const exportCSV = () => {
    if (!data) return;
    const lines: string[] = [];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    lines.push(`${brand.name} Analytics Export,Last ${days} days,Generated ${new Date().toLocaleString('en-IN')}`);
    lines.push('');
    lines.push('SUMMARY');
    lines.push(`Total Messages,${totalMessages}`);
    lines.push(`Delivered,${totalDelivered},Delivery Rate,${deliveryRate}%`);
    lines.push(`Read,${totalRead},Read Rate,${readRate}%`);
    lines.push(`Failed,${totalFailed},Fail Rate,${failRate}%`);
    lines.push(`Contacts,${data.contacts},New Contacts,${data.newContacts || 0}`);
    lines.push(`Conversations,${data.conversations?.total || 0},Active,${data.conversations?.active || 0}`);
    lines.push(`AI Calls,${data.aiCalls?.total || 0},Minutes,${data.aiCalls?.minutes || 0}`);
    lines.push(`Spend,₹${(data.spend || 0).toFixed(2)}`);
    lines.push(`Avg Response Time (min),${data.responseTime?.avgMinutes || 0},Median (min),${data.responseTime?.medianMinutes || 0}`);
    lines.push('');
    lines.push('DAILY MESSAGES');
    lines.push('Date,Sent,Received,Total');
    (data.messageChart || []).forEach((d) => lines.push(`${d._id},${d.sent},${d.received},${d.total}`));
    lines.push('');
    lines.push('MESSAGE TYPES (OUTBOUND)');
    lines.push('Type,Count');
    (data.typeBreakdown || []).forEach((t) => lines.push(`${esc(sourceLabel(t.source))},${t.count}`));
    lines.push('');
    lines.push('TOP CUSTOMERS');
    lines.push('Name,Phone,Total Messages,Received,Sent,Last Activity');
    (data.topCustomers || []).forEach((t) =>
      lines.push(`${esc(t.name)},${esc(t.phone)},${t.total},${t.inbound},${t.outbound},${new Date(t.lastAt).toLocaleString('en-IN')}`),
    );
    lines.push('');
    lines.push('CAMPAIGNS');
    lines.push('Name,Type,Status,Sent,Delivered,Read,Failed,Skipped,Created');
    (data.campaignTable || []).forEach((cp) =>
      lines.push(`${esc(cp.name)},${cp.type},${cp.status},${cp.stats?.sent || 0},${cp.stats?.delivered || 0},${cp.stats?.read || 0},${cp.stats?.failed || 0},${cp.stats?.skipped || 0},${new Date(cp.createdAt).toLocaleDateString('en-IN')}`),
    );
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${days}days-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const route=(path:string)=>()=>router.push(path);
  const deliveryCount=totalDelivered+totalRead;
  const messageCards=[
    {label:'Total messages',value:fmtNum(totalMessages),icon:<Send/>,detail:'Last '+days+' days',onClick:route('/client/chat')},
    {label:'Delivery rate',value:deliveryRate+'%',icon:<CheckCheck/>,detail:fmtNum(deliveryCount)+' delivered',progress:Number(deliveryRate),onClick:route('/client/chat')},
    {label:'Read rate',value:readRate+'%',icon:<Eye/>,detail:fmtNum(totalRead)+' read',progress:Number(readRate),onClick:route('/client/chat')},
    {label:'Failed messages',value:fmtNum(totalFailed),icon:<AlertCircle/>,detail:failRate+'% of outbound',onClick:route('/client/chat')},
  ];
  const businessCards=[
    {label:'Contacts',value:fmtNum(data?.contacts||0),icon:<Users/>,detail:fmtNum(data?.newContacts||0)+' new contacts',onClick:route('/client/contacts')},
    {label:'Conversations',value:fmtNum(data?.conversations?.total||0),icon:<MessageSquare/>,detail:fmtNum(data?.conversations?.active||0)+' active',onClick:route('/client/chat')},
    {label:'AI calls',value:fmtNum(data?.aiCalls?.total||0),icon:<Phone/>,detail:fmtNum(data?.aiCalls?.minutes||0)+' minutes',onClick:route('/client/ai-calling')},
    {label:'Spend',value:fmtCurrency(data?.spend||0,true),icon:<Wallet/>,detail:fmtCurrency(data?.spend||0),onClick:route('/client/transactions')},
  ];
  const campaignCards=[
    {label:'Campaigns',value:fmtNum(c?.total||0),icon:<Megaphone/>,detail:fmtNum(c?.running||0)+' running',onClick:route('/client/broadcasts')},
    {label:'Campaign messages sent',value:fmtNum(c?.sentTotal||0),icon:<Send/>,onClick:route('/client/broadcasts')},
    {label:'AI calls completed',value:fmtNum(data?.aiCalls?.completed||0),icon:<CheckCheck/>,onClick:route('/client/ai-calling')},
  ];
  return <main className="ci-scope gm-page">
    <header className="ci-heading gm-heading"><div><h1>Growth &amp; Marketing</h1><p>Analytics for messages, customer growth and campaigns over the last {days} days.</p></div><div className="ci-actions">
      <div className="gm-segment" aria-label="Date range">{RANGES.map(r=><button key={r.value} aria-pressed={days===r.value} onClick={()=>setDays(r.value)}>{r.label}</button>)}</div>
      <button className="ci-button" onClick={fetchData} disabled={loading}><RefreshCw size={15} className={loading?'animate-spin':''}/> Refresh</button>
      <button className="ci-button gm-primary" disabled={!data||loading} onClick={exportCSV}><Download size={15}/> Export CSV</button>
    </div></header>
    {loading&&!data?<div className="gm-loading" role="status" aria-label="Loading analytics">{Array.from({length:8},(_,i)=><div key={i}/>)}</div>:error||!data?<section className="ci-panel gm-empty" role="status"><AlertCircle size={26}/><p>Analytics could not be loaded.</p><button className="ci-button" onClick={fetchData}>Try again</button></section>:<>
      <InsightStats items={messageCards}/>
      <div className="gm-grid gm-main-grid">
        <Panel title="Message activity" description="Sent and received messages by day" className="gm-hero" action={<div className="gm-segment"><button aria-pressed={chartMode==='bar'} onClick={()=>setChartMode('bar')}>Bars</button><button aria-pressed={chartMode==='area'} onClick={()=>setChartMode('area')}>Trend</button></div>}>
          <div className="gm-chart-total"><strong>{fmtNum(totalMessages)}</strong><span>messages</span></div>
          <GrowthChart data={chartData} xKey="date" mode={chartMode} series={[{key:'sent',label:'Sent'},{key:'received',label:'Received'}]}/>
        </Panel>
        <Panel title="Delivery performance" description="Share of outbound messages delivered or read" className="gm-performance"><InsightGauge value={deliveryCount} total={outbound} label="Delivered" caption={fmtNum(deliveryCount)+' of '+fmtNum(outbound)+' outbound'}/>
          <InsightRank rows={[{id:'read',name:'Read',count:totalRead},{id:'delivered',name:'Delivered (not read)',count:totalDelivered},{id:'sent',name:'Sent',count:totalSent},{id:'failed',name:'Failed',count:totalFailed}]}/>
        </Panel>
      </div>
      <h2 className="ci-section-title">Business growth</h2><InsightStats items={businessCards}/>
      <div className="gm-grid">
        <Panel title="Contact growth" description="New contacts added in this period" action={<Users size={19}/>}><div className="gm-chart-total"><strong>{fmtNum(data.newContacts||0)}</strong><span>new contacts</span></div><GrowthChart data={contactData} mode="area" xKey="date" series={[{key:'contacts',label:'New contacts'}]}/></Panel>
        <Panel title="Customer reply activity" description={timingMode==='hour'?'By hour (IST)':'By day of the week'} action={<div className="gm-segment"><button aria-pressed={timingMode==='day'} onClick={()=>setTimingMode('day')}>By day</button><button aria-pressed={timingMode==='hour'} onClick={()=>setTimingMode('hour')}>By hour</button></div>}>
          <div className="gm-timing"><div><Clock size={16}/><span>Peak hour<strong>{bestHour&&bestHour.count>0?fmtHour(bestHour.hour):'—'}</strong></span></div><div><TrendingUp size={16}/><span>Peak day<strong>{bestDay&&bestDay.count>0?WEEKDAYS[bestDay.day]:'—'}</strong></span></div></div>
          <GrowthChart data={timingMode==='hour'?hourlyData:weekdayData} xKey={timingMode} series={[{key:'replies',label:'Replies'}]}/>
        </Panel>
        <Panel title="Response time" description="Measured from message response samples" action={<Timer size={19}/>}><div className="gm-response"><div><span>Average</span><strong>{data.responseTime?.samples?fmtMins(data.responseTime.avgMinutes):'—'}</strong></div><div><span>Median</span><strong>{data.responseTime?.samples?fmtMins(data.responseTime.medianMinutes):'—'}</strong></div><small>{fmtNum(data.responseTime?.samples||0)} measured responses</small></div></Panel>
        <Panel title="AI calling activity" description="Daily call volume and duration" action={<div className="gm-segment"><button aria-pressed={callMode==='calls'} onClick={()=>setCallMode('calls')}>Calls</button><button aria-pressed={callMode==='minutes'} onClick={()=>setCallMode('minutes')}>Minutes</button></div>}><GrowthChart data={callData} xKey="date" series={[{key:callMode,label:callMode==='calls'?'Calls':'Minutes'}]}/></Panel>
      </div>
      <h2 className="ci-section-title">Marketing performance</h2><InsightStats items={campaignCards} columns={3}/>
      <div className="gm-grid">
        <Panel title="Campaign distribution" description="Campaigns by current status" action={<Megaphone size={19}/>}><StageFlow rows={campaignPie.map(x=>({id:x.name,name:x.name,count:x.value}))} label="Campaigns"/></Panel>
        <Panel title="Outbound message types" description="Volume by message source" action={<Send size={19}/>}><InsightRank rows={typeData.slice().sort((a,b)=>b.value-a.value).map(x=>({id:x.name,name:x.name,count:x.value}))}/></Panel>
      </div>
      <Panel title="Campaign performance" description="Compare delivery, read rates and campaign status" action={<button className="ci-button" onClick={route('/client/broadcasts')}>View broadcasts <ArrowUpRight size={14}/></button>}>
        <div className="gm-table-filters"><select aria-label="Campaign status" value={campStatus} onChange={e=>{setCampStatus(e.target.value);setShowAllCamps(false);}}><option value="all">All statuses</option>{campStatuses.map(x=><option key={x}>{x}</option>)}</select><select aria-label="Campaign type" value={campType} onChange={e=>{setCampType(e.target.value);setShowAllCamps(false);}}><option value="all">All types</option>{campTypes.map(x=><option key={x}>{x}</option>)}</select><span>{filteredCamps.length} campaigns</span></div>
        <div className="gm-table-wrap"><table className="gm-table"><thead><tr>{['Campaign','Type','Status','Sent','Delivered','Read','Failed','Read rate','Created'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>
          {visibleCamps.length?visibleCamps.map(cp=>{const sent=cp.stats?.sent||0,read=cp.stats?.read||0,rr=sent?Math.round(read/sent*100):null;return <tr key={cp._id}><td><button className="gm-table-link" onClick={route(cp.type==='preset'?'/client/save-money/campaigns':'/client/broadcasts')}>{cp.name}</button></td><td>{cp.type}</td><td><CampaignStatusPill status={cp.status}/></td><td>{fmtNum(sent)}</td><td>{fmtNum(cp.stats?.delivered||0)}</td><td>{fmtNum(read)}</td><td>{fmtNum(cp.stats?.failed||0)}</td><td><div className="gm-rate"><span>{rr===null?'—':rr+'%'}</span>{rr!==null&&<i><b style={{width:Math.max(0,Math.min(100,rr))+'%'}}/></i>}</div></td><td>{fmtDate(cp.createdAt)}</td></tr>}):<tr><td colSpan={9} className="gm-table-empty">No campaigns found.</td></tr>}
        </tbody></table></div>{filteredCamps.length>10&&<button className="ci-button gm-more" onClick={()=>setShowAllCamps(v=>!v)}>{showAllCamps?'Show less':'Show all ('+filteredCamps.length+')'}</button>}
      </Panel>
      <Panel title="Top customers" description="Most active conversations in this period" action={<button className="ci-button" onClick={route('/client/chat')}>Open inbox <ArrowUpRight size={14}/></button>}>
        <div className="gm-table-wrap"><table className="gm-table"><thead><tr>{['Customer','Total','Received','Sent','Last active'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{(data.topCustomers||[]).length?(data.topCustomers||[]).map(t=><tr key={t._id}><td><button className="gm-customer gm-table-link" onClick={route('/client/chat')}><span className="gm-avatar">{(t.name||t.phone||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}</span><span>{t.name||t.phone||'Unknown contact'}<small>{t.name?t.phone:''}</small></span></button></td><td>{fmtNum(t.total)}</td><td>{fmtNum(t.inbound)}</td><td>{fmtNum(t.outbound)}</td><td>{fmtDate(t.lastAt)}</td></tr>):<tr><td colSpan={5} className="gm-table-empty">No customer activity yet.</td></tr>}</tbody></table></div>
      </Panel>
    </>}
  </main>;
}
