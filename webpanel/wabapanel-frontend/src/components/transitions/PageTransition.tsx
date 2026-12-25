'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { signalPageReady } from '@/stores/busyStore';

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Optional key override (e.g. onboarding step). Defaults to pathname. */
  animKey?: string | number;
};

/**
 * Instant page swap — the new route's content replaces the old immediately.
 * Signals page-ready after paint (clears any stray busy state).
 */
export default function PageTransition({ children, className = '', animKey }: Props) {
  const pathname = usePathname();
  const key = animKey ?? pathname;
  const [phase, setPhase] = useState<'in' | 'out' | 'idle'>('in');
  const [renderKey, setRenderKey] = useState(key);
  const [display, setDisplay] = useState(children);
  const pending = useRef(children);
  const phaseRef = useRef(phase);
  const renderKeyRef = useRef(renderKey);
  const timers = useRef<number[]>([]);
  const hasNavigated = useRef(false);

  pending.current = children;
  phaseRef.current = phase;
  renderKeyRef.current = renderKey;

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const markReady = () => {
    // Wait until the new view is painted, plus a short beat for page effects to settle.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.setTimeout(() => signalPageReady(), 60);
      });
    });
  };

  // Keep content fresh while staying on the same route
  useEffect(() => {
    if (key === renderKeyRef.current && phaseRef.current !== 'out') {
      setDisplay(children);
    }
  }, [children, key]);

  // Instant swap on route / key change — no veil, no staggered animation.
  useEffect(() => {
    if (key === renderKeyRef.current) return;

    hasNavigated.current = true;
    clearTimers();
    setRenderKey(key);
    setDisplay(pending.current);
    setPhase('idle');
    markReady();

    return clearTimers;
  }, [key]);

  // First paint → idle immediately (do not clear nav busy on initial mount)
  useEffect(() => {
    setPhase('idle');
  }, []);

  return (
    <div
      key={String(renderKey)}
      className={`page-blur-transition page-blur-transition--${phase} ${className}`.trim()}
    >
      {display}
    </div>
  );
}
