'use client';
import React, { useMemo, useState } from 'react';
import { Wallet, BadgeCheck, BriefcaseBusiness, Target, CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import type { Pipeline, Deal } from '@/types';
import { getAnalytics, money } from './pipeline-analytics';
import { StageFlow } from '@/components/analytics/CrmInsights';
import { StudioShareRing, StudioChartLegend } from '@/components/dashboard/StudioCharts';

type Props = { pipeline: Pipeline; deals: Record<string, Deal[]>; activeStage: string; onStageChange: (stage: string) => void; activeWeek: number | null; onWeekChange: (week: number | null) => void };
export default function PipelineOverview({ pipeline, deals, activeStage, onStageChange, activeWeek, onWeekChange }: Props) {
  const [weekCount,setWeekCount]=useState(8);
  const data = useMemo(() => getAnalytics(pipeline, deals, new Date(), weekCount), [pipeline, deals, weekCount]);
  const [metric, setMetric] = useState<'flow' | 'count' | 'value'>('count');
  const measure = metric === 'value' ? 'value' : 'count';
  const [showCharts, setShowCharts] = useState(true);
  const currency = (pipeline as Pipeline & { currency?: string }).currency || 'INR';
  const format = (v: number) => money(v, currency, true);
  const actualMax = Math.max(0, ...data.stages.map(s => Math.abs(s[measure])));
  const max = actualMax || 1;
  const maxWeek = Math.max(1, ...data.weeks.map(w => w.count));
  const outcome = data.categories;
  const outcomeItems = [
    { label: 'Open', value: outcome.open.count },
    { label: 'Won', value: outcome.won.count },
    { label: 'Lost', value: outcome.lost.count },
  ];
  const pct = (n: number) => data.total ? n / data.total * 100 : 0;
  const closedShare = pct(data.closed);
  // Highlight the selected stage, or the largest non-empty stage by default.
  const peakStage = data.stages.find(s => Math.abs(s[measure]) === actualMax && s[measure] !== 0)?.name;
  return (
    <section className="pl-overview" aria-label="Pipeline analytics">
      <header className="pl-overview-header"><h2>Overview</h2><button type="button" className="pl-chart-toggle" aria-expanded={showCharts} onClick={()=>setShowCharts(v=>!v)}>{showCharts ? <ChevronUp size={16}/> : <ChevronDown size={16}/>} {showCharts ? "Hide charts" : "Show charts"}</button></header>
      <div className="pl-metrics">
        <article className="pl-metric pl-metric-feature">
          <span className="pl-metric-label">Open pipeline <span className="pl-metric-icon"><Wallet size={18}/></span></span>
          <strong title={money(outcome.open.value, currency)}>{format(outcome.open.value)}</strong>
          <div className="pl-metric-foot"><span className="pl-mini-dot"/>{outcome.open.count} active {outcome.open.count === 1 ? 'deal' : 'deals'}</div>
        </article>
        <article className="pl-metric">
          <span className="pl-metric-label">Won revenue <span className="pl-metric-icon pl-positive"><BadgeCheck size={18}/></span></span>
          <strong title={money(outcome.won.value,currency)}>{format(outcome.won.value)}</strong>
          <div className="pl-metric-foot">{outcome.won.count} won {outcome.won.count === 1 ? 'deal' : 'deals'}</div>
        </article>
        <article className="pl-metric">
          <span className="pl-metric-label">Total deals <span className="pl-metric-icon"><BriefcaseBusiness size={18}/></span></span>
          <strong>{data.total.toLocaleString('en-IN')}</strong>
          <div className="pl-metric-foot"><span>{data.stages.length} stages</span><span className="pl-metric-divider"/> <span>{format(data.totalValue)} total value</span></div>
        </article>
        <article className="pl-metric">
          <span className="pl-metric-label">Win rate <span className="pl-metric-icon"><Target size={18}/></span></span>
          <strong>{data.winRate === null ? '—' : `${Math.round(data.winRate)}%`}</strong>
          <div className="pl-win-track"><span style={{width:`${data.winRate || 0}%`}}/></div>
          <div className="pl-metric-foot">{data.closed ? `${outcome.won.count} of ${data.closed} closed deals` : 'No closed deals yet'}</div>
        </article>
      </div>
      {showCharts && <div className="pl-analytics-grid">
        <article className="pl-panel pl-stage-chart">
          <header className="pl-panel-header">
            <div><h2>Stage distribution</h2><p>Current deals by stage</p></div>
            <div className="pl-segments" aria-label="Chart measure">
              <button type="button" aria-pressed={metric==='flow'} onClick={()=>setMetric('flow')}>Flow</button>
              <button type="button" aria-pressed={metric==='count'} onClick={()=>setMetric('count')}>Deals</button>
              <button type="button" aria-pressed={metric==='value'} onClick={()=>setMetric('value')}>Value</button>
            </div>
          </header>
          {metric==='flow' ? <StageFlow rows={data.stages.map(s=>({id:s.name,name:s.name,count:s.count}))} label="Total deals" selected={activeStage==='all'?undefined:activeStage} onSelect={name=>onStageChange(activeStage===name?'all':name)}/> : !data.stages.length ? <div className="pl-chart-empty">Add a stage to see distribution.</div> :
            <div className="pl-bar-scroll"><div className="pl-bar-chart" style={{gridTemplateColumns:`repeat(${data.stages.length}, minmax(68px,1fr))`}}>
              {data.stages.map(s => {
                const amount = s[measure]; const active = activeStage === s.name;
                const highlighted = activeStage === "all" ? s.name === peakStage : active;
                return <button type="button" key={s.name} onClick={()=>onStageChange(active ? 'all' : s.name)} aria-pressed={active} title={`${s.name}: ${s.count} deals · ${money(s.value,currency)}. Filter board.`} className="pl-bar-col" data-highlighted={highlighted} style={{"--stage-color":pipeline.stages.find(stage=>stage.name===s.name)?.color || "var(--studio-ink)"} as React.CSSProperties}>
                  <span className="pl-bar-area"><span className="pl-bar-backdrop"/><span className="pl-bar-fill" style={{height:`${Math.abs(amount)/max*100}%`}}>{amount !== 0 && <b>{metric==='count' ? amount : format(amount)}</b>}</span>{amount===0 && <span className="pl-bar-zero">0</span>}</span>
                  <span className="pl-bar-label"><span/>{s.name}</span>
                </button>;
              })}
            </div></div>}
          <footer className="pl-chart-caption"><span>Select a stage to filter deals</span>{activeStage !== 'all' && <button type="button" onClick={()=>onStageChange('all')}>Clear filter</button>}</footer>
        </article>
        <article className="pl-panel pl-outcomes">
          <header className="pl-panel-header"><div><h2>Deal outcomes</h2><p>Pipeline completion</p></div><span className="pl-gauge-badge" title="Closed deals as a share of total deals">{data.total ? Math.round(closedShare) + '% closed' : 'No deals'}</span></header>
          <div className="studio-pipeline-outcomes">
            <StudioShareRing items={outcomeItems} label="Deal outcomes" centerLabel="Total deals"/>
            <StudioChartLegend items={outcomeItems}/>
          </div>
          <p className="studio-closed-caption">{data.closed} of {data.total} deals closed</p>
        </article>
        <article className="pl-panel pl-activity">
          <header className="pl-panel-header"><div><h2>New deals</h2><p>Choose a week to filter deals</p></div><label className="pl-week-range"><CalendarDays size={15}/><select aria-label="New deals date range" value={weekCount} onChange={e=>{setWeekCount(Number(e.target.value));onWeekChange(null);}}>{[4,8,12].map(n=><option key={n} value={n}>Last {n} weeks</option>)}</select><ChevronDown size={12}/></label></header>
          <div className="pl-activity-total"><strong>{activeWeek===null?data.createdRecently:(data.weeks.find(w=>w.date.getTime()===activeWeek)?.count||0)}</strong><span>{activeWeek===null?'created in period':'created that week'}</span></div>
          <div className="pl-week-bars" style={{gridTemplateColumns:'repeat('+data.weeks.length+', minmax(25px, 1fr))'}} aria-label="Deals created by week">
            {data.weeks.map((w,i)=>{
              const selected=activeWeek===w.date.getTime();
              const current=activeWeek===null?i===data.weeks.length-1:selected;
              return <button type="button" key={w.date.getTime()} aria-pressed={selected} aria-label={w.label+': '+w.count+' new deals. Filter board'} title={w.label+': '+w.count+' new deals'} className="pl-week-col" onClick={()=>onWeekChange(selected?null:w.date.getTime())}>
                <span className="pl-week-value">{w.count}</span><div className="pl-week-track"><div className="pl-week-fill" data-current={current} style={{height:w.count/maxWeek*100+'%'}}/></div><span className="pl-week-label">{i===0||i===Math.floor((data.weeks.length-1)/2)||i===data.weeks.length-1||selected?w.label:''}</span>
              </button>;
            })}
          </div>
          <div className="pl-chart-caption"><span>{!data.dated&&data.total>0?'Creation dates unavailable':activeWeek!==null?'Board filtered by selected week':'Select any bar to filter'}</span>{activeWeek!==null&&<button type="button" onClick={()=>onWeekChange(null)}>Clear filter</button>}</div>
        </article>
      </div>}
    </section>
  );
}
