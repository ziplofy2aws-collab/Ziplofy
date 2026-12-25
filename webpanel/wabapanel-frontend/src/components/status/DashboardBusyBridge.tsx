'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import ActionBusyOverlay from './ActionBusyOverlay';
import { useBusyStore } from '@/stores/busyStore';

/**
 * Hosts the busy overlay for real async work (showBusy/withBusy).
 * Navigation no longer shows a veil — pages swap instantly.
 */
export default function DashboardBusyBridge() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // A route committed — a leaked non-nav busy (plain showBusy without hide)
  // must not veil the landed page forever.
  useEffect(() => {
    const s = useBusyStore.getState();
    if (s.count > 0 && !s.navPending) s.reset();
  }, [pathname, searchParams]);

  return <ActionBusyOverlay />;
}
