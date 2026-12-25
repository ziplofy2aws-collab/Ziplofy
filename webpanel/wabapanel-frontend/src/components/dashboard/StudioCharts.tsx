'use client';

import React from 'react';

type Datum = { label: string; value: number };
const clean = (value: number) => Number.isFinite(value) ? Math.max(0,value) : 0;
const format = (value: number) => clean(value).toLocaleString('en-IN');

/** Only use for mutually exclusive categories. The angles represent real shares. */
export function StudioShareRing({items, label, centerLabel}: {items: Datum[]; label: string; centerLabel: string}) {
  const total = items.reduce((sum,item)=>sum+clean(item.value),0);
  let offset=0;
  const circumference=2*Math.PI*70;
  const id=React.useId().replace(/:/g,'');
  return <div className="studio-share" aria-label={label}>
    <svg className="studio-share-svg" viewBox="0 0 184 184" role="img" aria-label={label+': '+items.map(item=>item.label+' '+format(item.value)).join(', ')}>
      <defs>
        <linearGradient id={id+'-shade'} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="var(--studio-ring-ink,var(--studio-ink))"/><stop offset="1" stopColor="var(--studio-ring-ink,var(--studio-ink))" stopOpacity=".65"/></linearGradient>
        <pattern id={id+'-stripe'} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(35)"><rect width="7" height="7" fill="var(--studio-ring-soft,var(--studio-b))"/><rect width="2.6" height="7" fill="var(--studio-ring-ink,var(--studio-ink))"/></pattern>
        <pattern id={id+'-dots'} patternUnits="userSpaceOnUse" width="7" height="7"><rect width="7" height="7" fill="var(--studio-ring-soft,var(--studio-b))"/><circle cx="3.5" cy="3.5" r="1.9" fill="var(--studio-ring-ink,var(--studio-ink))"/></pattern>
      </defs>
      <circle cx="92" cy="92" r="70" fill="none" stroke="var(--studio-ring-ink,var(--studio-ink))" strokeOpacity=".09" strokeWidth="35"/>
      {items.map((item,i)=>{
        const length=total ? clean(item.value)/total*circumference : 0;
        const start=offset;offset+=length;
        if(!length)return null;
        return <circle key={item.label} className="studio-share-segment" cx="92" cy="92" r="70" fill="none" stroke={'url(#'+id+['-shade','-stripe','-dots'][i%3]+')'} strokeWidth="35" strokeDasharray={length+' '+Math.max(0,circumference-length)} strokeDashoffset={-start} transform="rotate(-90 92 92)"><title>{item.label+": "+format(item.value)}</title></circle>;
      })}
    </svg>
    <div className="studio-share-center" aria-hidden="true"><strong>{format(total)}</strong><span>{centerLabel}</span></div>
  </div>;
}

export function StudioChartLegend({items}: {items: Datum[]}) {
  return <ul className="studio-chart-key">{items.map((item,i)=><li key={item.label}><i aria-hidden="true" data-pattern={i%3}/><span>{item.label}</span><strong>{format(item.value)}</strong></li>)}</ul>;
}

/** The quantities are independent counts, not portions of a whole. */
export function StudioCountBars({items}: {items: Datum[]}) {
  const max=Math.max(1,...items.map(item=>clean(item.value)));
  return <div className="studio-count-bars" aria-label="Message delivery counts">
    {items.map((item,i)=><div className="studio-count-column" key={item.label} title={item.label+': '+format(item.value)}>
      <div className="studio-count-position" style={{height:(clean(item.value)/max*100)+'%'}}>
        <div className="studio-count-label"><strong>{format(item.value)}</strong><span>{item.label}</span></div>
        <div className="studio-count-fill" data-pattern={i%4} style={{animationDelay:i*70+'ms'}} aria-hidden="true"/>
      </div>
    </div>)}
  </div>;
}
