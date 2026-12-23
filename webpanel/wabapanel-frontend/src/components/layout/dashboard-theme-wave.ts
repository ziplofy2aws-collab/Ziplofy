type WavePoint = { x: number; y: number; radius: number };

export function getThemeWavePoint(rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>, width: number, height: number): WavePoint {
  const x = Math.max(0, Math.min(width, rect.left + rect.width / 2));
  const y = Math.max(0, Math.min(height, rect.top + rect.height / 2));
  return { x, y, radius: Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y))) + 16 };
}

/** Reveal the real next page snapshot, rather than replacing dashboard content. */
export async function playDashboardThemeWave(origin: HTMLElement, night: boolean, apply: () => void, signal: AbortSignal) {
  let applied = false;
  const commit = () => {
    if (!applied && !signal.aborted) { applied = true; apply(); }
  };
  if (signal.aborted) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !origin.isConnected) {
    commit();
    return;
  }

  const root = document.documentElement;
  const { x, y, radius } = getThemeWavePoint(origin.getBoundingClientRect(), window.innerWidth, window.innerHeight);
  const from = `circle(0px at ${x}px ${y}px)`;
  const to = `circle(${radius}px at ${x}px ${y}px)`;
  const duration = 680;

  if (typeof document.startViewTransition === 'function') {
    root.dataset.dashboardThemeWave = 'active';
    root.style.setProperty('--dt-wave-from', from);
    root.style.setProperty('--dt-wave-to', to);
    try {
      const transition = document.startViewTransition(commit);
      const cancel = () => transition.skipTransition();
      signal.addEventListener('abort', cancel, { once: true });
      // If the browser skips capture (for example, a tab becomes hidden),
      // the update callback still applies the theme and no overlay is left.
      void transition.ready.catch(() => {});
      try { await transition.finished; } finally { signal.removeEventListener('abort', cancel); }
    } catch {
      commit();
    } finally {
      delete root.dataset.dashboardThemeWave;
      root.style.removeProperty('--dt-wave-from');
      root.style.removeProperty('--dt-wave-to');
    }
    return;
  }

  // Fallback for older browsers: an expanding color wash, then fade to the
  // new theme. It is non-interactive and never blocks navigation.
  const overlay = document.createElement('div');
  overlay.className = 'dashboard-theme-wave-fallback';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.dataset.waveMode = night ? 'night' : 'day';
  overlay.style.clipPath = from;
  if (typeof overlay.animate !== 'function') { commit(); return; }
  document.body.append(overlay);
  let animation: Animation | undefined;
  const cancel = () => { animation?.cancel(); overlay.remove(); };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    animation = overlay.animate([{ clipPath: from }, { clipPath: to }], { duration: duration * .7, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'forwards' });
    await animation.finished;
    commit();
    animation = overlay.animate([{ opacity: 1, clipPath: to }, { opacity: 0, clipPath: to }], { duration: duration * .3, easing: 'ease-out', fill: 'forwards' });
    await animation.finished;
  } catch {
    commit();
  } finally {
    signal.removeEventListener('abort', cancel);
    overlay.remove();
  }
}
