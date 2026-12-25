'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from '@/components/layout/DashboardIconPacks';
import { showNavBusy } from '@/stores/busyStore';
import { StudioCountBars, StudioChartLegend, StudioShareRing } from './StudioCharts';

const number = (value: number) => Number.isFinite(value) ? Math.max(0,value).toLocaleString('en-IN') : '0';

export default function DashboardBento({sent,received,unread,newContacts,delivery}: {
  sent: number; received: number; unread: number; newContacts: number;
  delivery: {label:string;value:number}[];
}) {
  const traffic=[{label:'Sent today',value:sent},{label:'Received today',value:received}];
  return (
    <section className="studio-bento" aria-label="Workspace highlights">
      <article className="studio-feature studio-feature-messages studio-delivery-feature">
        <header className="studio-feature-heading">
          <div><h2>Message status</h2><span>Delivery activity across your workspace</span></div>
          <Link href="/client/chat" className="studio-round-link" aria-label="Open inbox" title="Open inbox" onClick={()=>showNavBusy('/client/chat')}><ArrowRight className="h-5 w-5"/></Link>
        </header>
        <StudioCountBars items={delivery}/>
      </article>
      <article className="studio-feature studio-feature-audience studio-traffic-feature">
        <header className="studio-feature-heading">
          <div><h2>Messages today</h2><span>Incoming and outgoing activity</span></div>
          <Link href="/client/chat" className="studio-round-link" aria-label="Open inbox" title="Open inbox" onClick={()=>showNavBusy('/client/chat')}><ArrowRight className="h-5 w-5"/></Link>
        </header>
        <div className="studio-traffic-body">
          <StudioChartLegend items={traffic}/>
          <StudioShareRing items={traffic} label="Today's message traffic" centerLabel="Total messages"/>
        </div>
        <div className="studio-traffic-footer">
          <Link href="/client/contacts" onClick={()=>showNavBusy('/client/contacts')}><strong>{number(newContacts)}</strong><span>New contacts (30 days)</span><ArrowRight size={15}/></Link>
          <Link href="/client/chat" onClick={()=>showNavBusy('/client/chat')}><strong>{number(unread)}</strong><span>Unread messages</span><ArrowRight size={15}/></Link>
        </div>
      </article>
    </section>
  );
}
