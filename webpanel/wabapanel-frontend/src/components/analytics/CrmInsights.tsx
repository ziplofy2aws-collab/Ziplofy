'use client';
import React, { useId, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import './crm-insights.css';

export type InsightRow = { id: string; name: string; count: number };
type FlowProps = { rows: InsightRow[]; label?: string; selected?: string; onSelect?: (id: string) => void };
const number = (value: number) => value.toLocaleString('en-IN');
const clean = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

/** Proportional stage distribution, with animated flow and independently readable labels. */
export function StageFlow({ rows, label = 'Stage entries', selected, onSelect }: FlowProps) {
  const id = 'ci-flow-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [hovered,setHovered]=useState<string>();
  const active=hovered || selected;
  const total=rows.reduce((n,r)=>n+clean(r.count),0);
  const height=Math.max(120,rows.length*54);
  const sourceHeight=Math.min(80,height*.65);
  const mid=height/2;
  let cursor=mid-sourceHeight/2;
  const branches=rows.map((r,i)=>{
    const count=clean(r.count);
    const thickness=total?count/total*sourceHeight:0;
    const start=cursor;cursor+=thickness;
    const end=(i+.5)*height/rows.length;
    return {...r,count,thickness,start,end};
  });
  if(!rows.length)return <div className="ci-empty">No stage data in this view.</div>;
  return <div className="ci-flow-scroll">
    <div className="ci-flow" style={{'--ci-flow-height':height+'px'} as React.CSSProperties}>
      <div className="ci-flow-origin"><div><span className="ci-origin-icon" aria-hidden="true"> <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="14" height="5" rx="2"/><path d="M5 12h10m-8 3h6"/></svg></span><strong>{number(total)}</strong><span>{label}</span></div></div>
      <svg className="ci-flow-ribbons" viewBox={'0 0 160 '+height} preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="var(--ci-accent)" stopOpacity=".35"/><stop offset="100%" stopColor="var(--ci-accent)" stopOpacity=".92"/></linearGradient>
          <linearGradient id={id+'-sheen'}><stop offset="0%" stopColor="var(--ci-surface)" stopOpacity="0"/><stop offset="50%" stopColor="var(--ci-surface)" stopOpacity=".9"/><stop offset="100%" stopColor="var(--ci-surface)" stopOpacity="0"/></linearGradient>
        </defs>
        {branches.map((b,i)=>{
          const center='M 0 '+(b.thickness?b.start+b.thickness/2:mid)+' C 66 '+(b.thickness?b.start+b.thickness/2:mid)+', 94 '+b.end+', 160 '+b.end;
          if(b.thickness<=0)return <path key={b.id} d={center} stroke="var(--ci-line)" strokeDasharray="3 5" fill="none"/>;
          const half=Math.min(b.thickness/2,20);
          const shape='M 0 '+b.start+' C 66 '+b.start+', 94 '+(b.end-half)+', 160 '+(b.end-half)+' L 160 '+(b.end+half)+' C 94 '+(b.end+half)+', 66 '+(b.start+b.thickness)+', 0 '+(b.start+b.thickness)+' Z';
          return <g key={b.id} className="ci-ribbon-group" data-muted={!!active&&active!==b.id} style={{'--ci-delay':(i*70)+'ms'} as React.CSSProperties}>
            <path className="ci-ribbon-shape" d={shape} fill={'url(#'+id+')'}/>
            <path className="ci-ribbon-pulse" d={center} pathLength="100" fill="none" stroke={'url(#'+id+'-sheen)'} strokeWidth={Math.min(3,b.thickness*.4)} strokeLinecap="round"/>
          </g>;
        })}
      </svg>
      <div className="ci-flow-nodes" style={{gridTemplateRows:'repeat('+rows.length+', minmax(0,1fr))'}}>
        {branches.map(b=>{
          const portion=total?Math.round(b.count/total*100):0;
          const body=<><span className="ci-node-name">{b.name}</span><span className="ci-node-meta"><b>{number(b.count)}</b><small>{portion}%</small></span></>;
          const props={className:'ci-flow-node',title:b.name+': '+b.count+' ('+portion+'%)','data-active':active===b.id};
          return onSelect?<button key={b.id} type="button" {...props} aria-pressed={selected===b.id} onClick={()=>onSelect(b.id)} onPointerEnter={()=>setHovered(b.id)} onPointerLeave={()=>setHovered(undefined)} onFocus={()=>setHovered(b.id)} onBlur={()=>setHovered(undefined)}>{body}</button>:<div key={b.id} {...props}>{body}</div>;
        })}
      </div>
    </div>
  </div>;
}

/** A compact segmented arc. Values are derived from the supplied counts, never sampled. */
export function InsightGauge({value,total,label,caption}: {value:number; total:number; label:string; caption:string}) {
  const percent=total>0?Math.max(0,Math.min(100,Math.round(value/total*100))):null;
  const segments=29;
  const filled=percent===null?0:Math.round(percent/100*segments);
  return <div className="ci-gauge" role="img" aria-label={label+': '+(percent===null?'No data':percent+'%')+', '+caption}>
    <div className="ci-gauge-arc"><svg viewBox="0 0 220 121" aria-hidden="true">{Array.from({length:segments},(_,i)=>{
      const angle=Math.PI-(i/(segments-1))*Math.PI;
      const x1=110+81*Math.cos(angle), y1=108-81*Math.sin(angle), x2=110+99*Math.cos(angle),y2=108-99*Math.sin(angle);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="ci-gauge-line" data-filled={i<filled} style={{animationDelay:(i*14)+'ms'}} strokeLinecap="round"/>;
    })}</svg><div className="ci-gauge-value"><strong>{percent===null?'—':percent+'%'}</strong><span>{label}</span></div></div>
    <div className="ci-gauge-caption">{caption}</div>
  </div>;
}

export function InsightStats({ items, columns = 4 }: { items: { label: string; value: React.ReactNode; icon: React.ReactNode; onClick?: () => void; detail?: string; progress?: number }[]; columns?: number }) {
  if(!items.length) return null;
  return <div className="ci-stats" style={{'--ci-columns':columns} as React.CSSProperties}>{items.map((item) => {
    const content = <><div className="ci-stat-top"><span>{item.label}</span><span className="ci-stat-icon">{item.icon}</span></div><strong>{item.value}</strong>{item.progress !== undefined && <div className="ci-stat-progress"><span style={{width:Math.max(0,Math.min(100,item.progress))+'%'}}/></div>}{item.detail && <small>{item.detail}</small>}{item.onClick && <ArrowUpRight className="ci-stat-arrow" size={14} aria-hidden="true"/>}</>;
    return item.onClick ? <button type="button" className="ci-stat" key={item.label} onClick={item.onClick}>{content}</button> : <article className="ci-stat" key={item.label}>{content}</article>;
  })}</div>;
}

export function InsightRank({ rows, onSelect }: { rows: InsightRow[]; onSelect?: (id: string) => void }) {
  const max=Math.max(1,...rows.map(r=>clean(r.count)));
  if(!rows.length) return <div className="ci-empty">No records in this view.</div>;
  return <div className="ci-rank">{rows.map(r=>{
    const body=<><div className="ci-rank-label"><span>{r.name}</span><b>{number(r.count)}</b></div><div className="ci-rank-track"><span style={{width:`${clean(r.count)/max*100}%`}}/></div></>;
    return onSelect ? <button type="button" key={r.id} onClick={()=>onSelect(r.id)} className="ci-rank-row">{body}</button> : <div key={r.id} className="ci-rank-row">{body}</div>;
  })}</div>;
}

export function InsightTrend({ series }: { series: { date: string; count: number }[] }) {
  // Keep the current date window, aggregating only when there are too many bars to read.
  const groupSize=Math.max(1,Math.ceil(series.length/24));
  const bins=Array.from({length:Math.ceil(series.length/groupSize)},(_,i)=>{
    const group=series.slice(i*groupSize,(i+1)*groupSize);
    return { key:group[0].date,label:group[0].date.slice(5), period:group.length===1?group[0].date:`${group[0].date} – ${group[group.length-1].date}`, count:group.reduce((n,s)=>n+clean(s.count),0) };
  });
  const peak=Math.max(0,...bins.map(b=>b.count));
  const max=Math.max(2,Math.ceil(peak/2)*2);
  if(!bins.length)return <div className="ci-empty">No activity in this date range.</div>;
  return <><div className="ci-trend-summary"><strong>{number(bins.reduce((n,b)=>n+b.count,0))}</strong><span>new leads</span></div><div className="ci-trend"><div className="ci-trend-axis"><span>{number(max)}</span><span>{number(Math.round(max/2))}</span><span>0</span></div><div className="ci-trend-main"><div className="ci-trend-bars" style={{gridTemplateColumns:`repeat(${bins.length},minmax(0,1fr))`}}>{bins.map((b,i)=><div key={b.key} className="ci-trend-slot" title={`${b.period}: ${b.count} new leads`}><span className="ci-trend-bar" data-highlighted={b.count===peak && b.count>0} style={{height:`${b.count/max*100}%`}}/>{(i===0 || i===bins.length-1 || (i===Math.floor(bins.length/2) && bins.length>3))&&<small>{b.label}</small>}</div>)}</div></div></div></>;
}
