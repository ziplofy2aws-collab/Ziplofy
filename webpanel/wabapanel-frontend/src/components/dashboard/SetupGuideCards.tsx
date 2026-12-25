'use client';
import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { useStoreStore } from '@/stores/storeStore';
import { ArrowRight, CheckCheck, Globe, LayoutTemplate, Kanban, MessageCircle, Link2 } from '@/components/layout/DashboardIconPacks';
import { FaWhatsapp } from 'react-icons/fa';
import { showNavBusy } from '@/stores/busyStore';

type SetupKind = 'website' | 'domain' | 'whatsapp' | 'crm';

function SetupPreview({ kind }: { kind: SetupKind }) {
  return (
    <div className="cd-setup-art" data-kind={kind} aria-hidden="true">
      <div className="cd-art-window">
        <div className="cd-art-window-top"><i/><i/><i/><span/></div>
        {kind === 'website' ? (
          <div className="cd-art-site"><div><i/><i/><i/><b/></div><span/><section><i/><i/><i/></section></div>
        ) : kind === 'domain' ? (
          <div className="cd-art-domain"><Globe/><div><Link2/><span/></div><div className="cd-art-domain-check"><CheckCheck/></div></div>
        ) : kind === 'whatsapp' ? (
          <div className="cd-art-chat"><i/><i/><i/><div><span/><b/></div></div>
        ) : (
          <div className="cd-art-kanban">{[0,1,2].map((n)=><div key={n}><b/><i/><i/>{n===0&&<i/>}</div>)}</div>
        )}
      </div>
      <div className="cd-art-float">{kind==='website'?<LayoutTemplate/>:kind==='domain'?<Globe/>:kind==='whatsapp'?<FaWhatsapp/>:<Kanban/>}</div>
    </div>
  );
}

type SetupCardProps = { kind: SetupKind; title: string; description: string; ctaLabel: string; href: string; connected: boolean };

function SetupCard({ kind, title, description, ctaLabel, href, connected }: SetupCardProps) {
  return (
    <article className="cd-setup-card" data-complete={connected} data-kind={kind}>
      <div className="cd-setup-card-top">
        <h3>{title}</h3>
        <span className="cd-setup-status" data-complete={connected}>
          {connected ? <CheckCheck className="h-3.5 w-3.5"/> : <i/>}{connected ? 'Complete' : 'To do'}
        </span>
      </div>
      <p>{description}</p>
      <SetupPreview kind={kind}/>
      <Link href={href} className="cd-setup-cta" onClick={()=>showNavBusy(href)}>
        {ctaLabel}<ArrowRight className="h-4 w-4"/>
      </Link>
    </article>
  );
}

// Per-tenant WhatsApp onboarding page (embedded signup / manual / coexistence).
const WHATSAPP_CONNECT_URL = '/client/whatsapp';

export function useSetupFlags() {
  const { currentWorkspace, user, features } = useAuthStore();
  const stores = useStoreStore((s) => s.stores);
  const featureOverrides = (user as unknown as { featureOverrides?: Record<string, unknown> })?.featureOverrides || {};
  return {
    websiteDone: stores.length > 0,
    domainDone: stores.some((s) => !!s.subdomain?.customDomain),
    waConnected: !!currentWorkspace?.whatsapp?.isConnected,
    crmDone: Boolean(
      featureOverrides.industry ||
      (features as Record<string, unknown> | undefined)?.industry ||
      (user as unknown as { industry?: string })?.industry
    ),
  };
}

export default function SetupGuideCards() {
  const { user } = useAuthStore();
  const { websiteDone, domainDone, waConnected, crmDone } = useSetupFlags();
  const firstName = (user?.name || '').trim().split(' ')[0] || 'there';
  const tasks: SetupCardProps[] = [
    {kind:'website',title:'Create your website',description:'Build a storefront with themes, pages, products and your branding.',ctaLabel:websiteDone?'Manage website':'Open themes',href:'/client/themes',connected:websiteDone},
    {kind:'domain',title:'Connect your domain',description:'Use your own web address so customers can find your business.',ctaLabel:domainDone?'Manage domain':'Add domain',href:'/client/settings/domains',connected:domainDone},
    {kind:'whatsapp',title:'Connect WhatsApp',description:'Connect Cloud API or your existing WhatsApp Business app number.',ctaLabel:waConnected?'Manage WhatsApp':'Connect WhatsApp',href:WHATSAPP_CONNECT_URL,connected:waConnected},
    {kind:'crm',title:'Set up your CRM',description:'Choose a business type to tailor CRM, pipelines and inbox to your industry.',ctaLabel:crmDone?'Manage business':'Set up CRM',href:'/client/choose-business',connected:crmDone},
  ];
  const completed = tasks.filter(task=>task.connected).length;
  return (
    <section aria-label="Workspace setup guide" className="cd-dashboard cd-setup">
      <header className="cd-welcome cd-setup-welcome">
        <div className="cd-welcome-copy">
          <h1>Welcome, {firstName}</h1>
          <p>Get your workspace ready to connect with customers and manage your business.</p>
          <div className="cd-welcome-actions">
            <Link href="/client/online-store" className="cd-button cd-button-primary" onClick={()=>showNavBusy('/client/online-store')}><Globe className="h-4 w-4"/> Open store <ArrowRight className="h-4 w-4"/></Link>
          </div>
        </div>
        <div className="cd-setup-progress">
          <div className="cd-progress-heading"><span>Setup progress</span><strong>{completed} of {tasks.length} complete</strong></div>
          <div className="cd-progress-track" role="progressbar" aria-label="Workspace setup" aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={completed}>
            {tasks.map(task=><span key={task.kind} data-done={task.connected}/>)}
          </div>
          <div className="cd-progress-list">{tasks.map(task=><div key={task.kind} data-done={task.connected}><span>{task.connected?<CheckCheck className="h-3.5 w-3.5"/>:<i/>}</span>{task.title}</div>)}</div>
        </div>
      </header>
      <div className="cd-section-heading"><h2>Set up your business</h2><span>{tasks.length-completed} remaining</span></div>
      <div className="cd-setup-grid">{tasks.map(task=><SetupCard key={task.kind} {...task}/>)}</div>
    </section>
  );
}