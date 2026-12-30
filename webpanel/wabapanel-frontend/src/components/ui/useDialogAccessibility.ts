'use client';

import { useEffect, useRef, type RefObject } from 'react';

const stack: HTMLElement[] = [];
let previousOverflow = '';
const focusable = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function getFocusable(panel: HTMLElement) {
  return Array.from(panel.querySelectorAll<HTMLElement>(focusable)).filter(el => !el.closest('[inert],[aria-hidden="true"]') && el.getClientRects().length > 0);
}

/** A stack-aware focus trap, Escape handler, and scroll lock for app dialogs. */
export function useDialogAccessibility<T extends HTMLElement>(active: boolean, panelRef: RefObject<T | null>, onDismiss: () => void, dismissable = true) {
  const dismissRef = useRef(onDismiss);
  const canDismissRef = useRef(dismissable);
  useEffect(() => { dismissRef.current = onDismiss; canDismissRef.current = dismissable; }, [onDismiss, dismissable]);
  useEffect(() => {
    const panel = panelRef.current;
    if (!active || !panel) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!stack.length) { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    stack.push(panel);
    const frame = requestAnimationFrame(() => {
      if (stack.at(-1) !== panel || panel.contains(document.activeElement)) return;
      (panel.querySelector<HTMLElement>('[data-autofocus]') || panel).focus({ preventScroll: true });
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (stack.at(-1) !== panel) return;
      if (event.key === 'Escape' && canDismissRef.current) { event.preventDefault(); event.stopPropagation(); dismissRef.current(); return; }
      if (event.key !== 'Tab') return;
      const elements = getFocusable(panel);
      const first = elements[0]; const last = elements[elements.length - 1];
      if (!first) { event.preventDefault(); panel.focus(); return; }
      const outside = !panel.contains(document.activeElement) || document.activeElement === panel;
      if ((event.shiftKey && (outside || document.activeElement === first)) || (!event.shiftKey && (outside || document.activeElement === last))) {
        event.preventDefault(); (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown, true);
      const wasTop = stack.at(-1) === panel;
      const index = stack.lastIndexOf(panel); if (index >= 0) stack.splice(index, 1);
      if (!stack.length) document.body.style.overflow = previousOverflow;
      if (wasTop && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [active, panelRef]);
}
