'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Tag } from 'lucide-react';

/** A compact, pull-down offer drawer that lives independently of announcements. */
export default function DashboardOffers() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const handle = useRef<HTMLButtonElement>(null);
  const fold = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ pointerId: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  // Each opening receives its own ten-second countdown. Manual collapse or
  // navigation cancels the timer so a previous opening cannot close a new one.
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      if (fold.current?.contains(document.activeElement)) handle.current?.focus();
      setOpen(false);
    }, 10_000);
    return () => window.clearTimeout(timer);
  }, [open, pathname]);

  return (
    <section className="dashboard-offers" data-open={open} aria-label="Dashboard offers" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) { setOpen(false); handle.current?.focus(); }
    }}>
      <div ref={fold} className="dashboard-offers-fold" id="dashboard-offer-content" aria-hidden={!open}>
        <div className="dashboard-offers-fold-inner">
          <article className="dashboard-offers-card">
            <div className="dashboard-offers-ticket" aria-label="Flat 20 percent off">
              <span className="dashboard-offers-flat">FLAT</span>
              <div className="dashboard-offers-amount">20<span>%</span></div>
              <span className="dashboard-offers-off">OFF</span>
            </div>
            <div className="dashboard-offers-copy">
              <h2>Save on annual plans</h2>
              <p>Upgrade to Pro before the offer ends.</p>
            </div>
            <Link href="/client/subscriptions" tabIndex={open ? 0 : -1} className="dashboard-offers-cta" onClick={() => setOpen(false)}>
              View plans <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
      <button
        ref={handle}
        type="button"
        className="dashboard-offers-handle"
        aria-expanded={open}
        aria-controls="dashboard-offer-content"
        aria-label={open ? 'Collapse offers' : 'Expand offers'}
        title={open ? 'Pull up or click to close' : 'Pull down or click to view offers'}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          suppressClick.current = false;
          gesture.current = { pointerId: event.pointerId, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          const start = gesture.current;
          gesture.current = null;
          if (!start || start.pointerId !== event.pointerId) return;
          const distance = event.clientY - start.y;
          if (Math.abs(distance) >= 14) {
            suppressClick.current = true;
            setOpen(distance > 0);
          }
        }}
        onPointerCancel={() => { gesture.current = null; suppressClick.current = false; }}
        onClick={(event) => {
          if (suppressClick.current && event.detail !== 0) { suppressClick.current = false; return; }
          suppressClick.current = false;
          setOpen((previous) => !previous);
        }}
      >
        <Tag className="dashboard-offers-tag" aria-hidden="true" />
        <span>Offers</span>
        <ChevronDown className="dashboard-offers-chevron" aria-hidden="true" />
      </button>
    </section>
  );
}
