import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { axiosi } from '@/config/axios.config';

/**
 * Captures leads from AI-generated section markup. Generated html carries
 * input/select/textarea fields + a <button type="button"> inside a container —
 * no real <form> (sanitized). A delegated click on the submit control harvests
 * the sibling fields and posts them to the storefront lead endpoint.
 */

const FIELD_SELECTOR = 'input,textarea,select';
const BTN_SELECTOR = 'button,[role="button"],a';

/** input types that never carry lead data */
const SKIP_TYPES = new Set(['hidden', 'submit', 'button', 'file', 'image', 'password']);

/** Visible label text attached to a field — <label for>, wrapping <label>,
    or a preceding label/heading sibling inside the field's wrapper. */
function visibleLabel(el: HTMLElement): string {
  const input = el as HTMLInputElement;
  if (input.labels && input.labels.length) {
    return (input.labels[0].textContent || '').trim();
  }
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const l = document.getElementById(labelledBy);
    if (l) return (l.textContent || '').trim();
  }
  /* walk up a few ancestors — generated markup puts <label> + input in a shared wrapper */
  let node = el.parentElement;
  for (let i = 0; node && i < 3; i++) {
    const lab = node.querySelector('label');
    if (lab) return (lab.textContent || '').trim();
    /* common generated pattern: <p>/<span> label text above the input */
    const txt = Array.from(node.children).find(
      (c) => c !== el && !c.querySelector('input,textarea,select') && /^(P|SPAN|DIV|H[1-6])$/i.test(c.tagName)
    );
    if (txt && (txt.textContent || '').trim().length < 80) {
      return (txt.textContent || '').trim();
    }
    node = node.parentElement;
  }
  return '';
}

function fieldLabel(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
  return (
    visibleLabel(el) ||
    el.getAttribute('name') ||
    el.getAttribute('placeholder') ||
    el.getAttribute('aria-label') ||
    el.id ||
    el.type ||
    'field'
  ).trim();
}

function canonicalKey(label: string, el: HTMLElement): 'name' | 'email' | 'phone' | 'message' | 'subject' | null {
  const l = label.toLowerCase();
  const type = (el as HTMLInputElement).type?.toLowerCase() || '';
  if (/e-?mail/.test(l) || type === 'email') return 'email';
  if (/phone|tel|mobile|whatsapp|number|contact/.test(l) || type === 'tel') return 'phone';
  if (/message|comment|describe|detail|query|question|tell us/.test(l) || el.tagName === 'TEXTAREA') return 'message';
  if (/subject|topic|regarding/.test(l)) return 'subject';
  if (/name/.test(l)) return 'name';
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** nearest ancestor (up to the section) holding ≥1 input — the "form container" */
function formContainerOf(btn: HTMLElement, boundary: HTMLElement): HTMLElement | null {
  let node = btn.parentElement;
  while (node && node !== boundary.parentElement) {
    if (node.querySelector(FIELD_SELECTOR)) return node;
    if (node === boundary) break;
    node = node.parentElement;
  }
  return null;
}

function injectHoneypot(container: HTMLElement) {
  if (container.querySelector('input[name="ai_hp"]')) return;
  const hp = document.createElement('input');
  hp.type = 'text';
  hp.name = 'ai_hp';
  hp.tabIndex = -1;
  /* 'new-password' + manager opt-outs — Chrome/LastPass/1Password must never
     autofill the trap or real humans get silently dropped as spam. */
  hp.autocomplete = 'new-password';
  hp.setAttribute('data-lpignore', 'true');
  hp.setAttribute('data-1p-ignore', 'true');
  hp.setAttribute('data-form-type', 'other');
  hp.setAttribute('data-bwignore', 'true');
  hp.setAttribute('aria-hidden', 'true');
  hp.style.cssText = 'position:absolute;left:-9999px;top:-9999px;opacity:0;height:0;width:0';
  container.appendChild(hp);
}

export function useAiFormCapture(rootRef: React.RefObject<HTMLElement | null>, storeId?: string, themeName?: string) {
  const mountTime = useRef<number>(Date.now());
  const busy = useRef<WeakSet<HTMLElement>>(new WeakSet());

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !storeId) return;
    mountTime.current = Date.now();

    /* seed honeypots into every detected form container */
    root.querySelectorAll<HTMLElement>(FIELD_SELECTOR).forEach((f) => {
      const container = formContainerOf(f, root);
      if (container && !container.closest('[data-lg-form]')) injectHoneypot(container);
    });

    const onSubmitClick = async (btn: HTMLElement) => {
      if (busy.current.has(btn) || (btn as HTMLButtonElement).disabled) return;
      const container = formContainerOf(btn, root);
      if (!container) return; // CTA buttons without adjacent fields — not a form

      const inputs = Array.from(
        container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(FIELD_SELECTOR)
      ).filter((el) => !SKIP_TYPES.has((el as HTMLInputElement).type?.toLowerCase() || '') && el.name !== 'ai_hp');
      if (!inputs.length) return;

      const fields: Record<string, string> = {};
      inputs.forEach((el) => {
        const raw = el.type === 'checkbox' ? (el.checked ? 'Yes' : '') : el.value;
        const value = String(raw || '').trim();
        if (!value) return;
        const label = fieldLabel(el);
        const key = canonicalKey(label, el);
        if (key && !fields[key]) fields[key] = value;
        else if (!key) fields[label] = value;
      });

      if (!Object.keys(fields).length) {
        toast.error('Please fill in the form first');
        return;
      }
      if (fields.email && !EMAIL_RE.test(fields.email)) {
        toast.error('Please enter a valid email address');
        return;
      }

      const section = btn.closest('[data-ai-sec]')?.getAttribute('data-ai-sec') || '';
      const hp = (container.querySelector('input[name="ai_hp"]') as HTMLInputElement | null)?.value || '';

      const original = btn.innerHTML;
      busy.current.add(btn);
      (btn as HTMLButtonElement).disabled = true;
      btn.textContent = 'Sending…';
      try {
        const res = await axiosi.post(`/storefront/${storeId}/ai-form-submissions`, {
          fields,
          section,
          page: window.location.pathname,
          theme: themeName || '',
          hp,
          t: Date.now() - mountTime.current,
        });
        if (!res.data?.success) throw new Error(res.data?.message || 'Submit failed');
        btn.textContent = '✓ Sent';
        inputs.forEach((el) => {
          if (el.type === 'checkbox' || el.type === 'radio') el.checked = false;
          else el.value = '';
        });
        toast.success(res.data.message || 'Submitted — we will get back to you soon');
      } catch (e) {
        const msg =
          (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not submit — please try again';
        toast.error(msg);
        btn.innerHTML = original;
      } finally {
        busy.current.delete(btn);
        (btn as HTMLButtonElement).disabled = false;
        setTimeout(() => {
          if (btn.textContent === '✓ Sent') btn.innerHTML = original;
        }, 3000);
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const btn = target.closest?.(BTN_SELECTOR) as HTMLElement | null;
      if (!btn || !root.contains(btn)) return;
      /* Native lead-gen-form section posts to its own endpoint — don't intercept. */
      if (btn.closest('[data-lg-form]')) return;
      /* Anchors with a real destination (whatsapp links, tel:, external pages)
         are CTAs, not form submits — let them navigate. */
      if (btn.tagName === 'A') {
        const href = (btn.getAttribute('href') || '').trim();
        if (href && !href.startsWith('#') && !/^javascript/i.test(href)) return;
      }
      if (btn.getAttribute('type') === 'submit' || btn.tagName === 'A' || btn.tagName === 'BUTTON' || btn.getAttribute('role') === 'button') {
        const container = formContainerOf(btn, root);
        if (container) {
          e.preventDefault();
          onSubmitClick(btn);
        }
      }
    };

    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (!root.contains(form) || form.closest('[data-lg-form]')) return;
      e.preventDefault();
      const btn = form.querySelector('button,[type="submit"]') as HTMLElement | null;
      if (btn) onSubmitClick(btn);
    };

    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    return () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('submit', onSubmit);
    };
  }, [rootRef, storeId, themeName]);
}
