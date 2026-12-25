'use client';

import { useState } from 'react';
import SetupGuideCards, { useSetupFlags } from '@/components/dashboard/SetupGuideCards';
import LegacyDashboard from './LegacyDashboard';
import { CheckCheck, LayoutDashboard } from '@/components/layout/DashboardIconPacks';

// The overview stays available even before setup is complete; the existing setup
// tasks and completion requirements remain available in their own view.
export default function DashboardPage() {
  const { websiteDone, domainDone, waConnected, crmDone } = useSetupFlags();
  const completed = [websiteDone,domainDone,waConnected,crmDone].filter(Boolean).length;
  const [view,setView] = useState<'overview'|'setup'>('overview');
  const allDone = completed === 4;
  return (
    <div className="studio-dashboard-page">
      {!allDone && <div className="studio-view-bar" aria-label="Dashboard view">
        <div className="studio-view-switch">
          <button type="button" aria-pressed={view==='overview'} onClick={()=>setView('overview')}><LayoutDashboard className="h-4 w-4"/> Overview</button>
          <button type="button" aria-pressed={view==='setup'} onClick={()=>setView('setup')}><CheckCheck className="h-4 w-4"/> Setup guide <span>{completed}/4</span></button>
        </div>
        {view==='overview' && <button type="button" className="studio-setup-link" onClick={()=>setView('setup')}>Continue setup <span>{4-completed} remaining</span></button>}
      </div>}
      {!allDone && view==='setup' ? <SetupGuideCards/> : <LegacyDashboard/>}
    </div>
  );
}
