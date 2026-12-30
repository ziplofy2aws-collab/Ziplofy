'use client';

import type { ButtonHTMLAttributes } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';

export type FlowButtonProps = {
  text?: string;
  className?: string;
  /** Soft frosted-glass shell (logout / chrome actions). */
  frost?: boolean;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

export function FlowButton({
  text = 'Modern Button',
  className = '',
  frost = false,
  disabled,
  type = 'button',
  ...rest
}: FlowButtonProps) {
  const isDisabled = Boolean(disabled);

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'codiic-flow-button group relative flex h-12 items-center justify-center gap-1 overflow-hidden rounded-[100px]',
        frost
          ? 'border-[1.5px] border-[var(--codiic-action-line)] bg-[var(--codiic-action-surface)] px-5 text-[13px] shadow-[0_8px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl'
          : 'w-full border-[1.5px] border-[var(--codiic-action-line)] bg-transparent px-8 text-sm',
        'font-semibold text-[var(--codiic-action-ink)] cursor-pointer',
        'transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
        'hover:border-transparent hover:text-white hover:rounded-[12px] active:scale-[0.97]',
        'disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-[var(--codiic-action-line)]',
        frost ? 'disabled:hover:border-[var(--codiic-action-line)]' : '',
        'disabled:hover:text-[var(--codiic-action-ink)] disabled:hover:rounded-[100px] disabled:active:scale-100',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <ArrowRight className="pointer-events-none absolute left-[-25%] z-[9] h-4 w-4 fill-none stroke-[var(--codiic-action-ink)] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:left-5 group-hover:stroke-white group-disabled:group-hover:left-[-25%] group-disabled:group-hover:stroke-[var(--codiic-action-ink)]" />

      <span className="relative z-[1] -translate-x-3 transition-all duration-[800ms] ease-out group-hover:translate-x-3 group-disabled:group-hover:-translate-x-3">
        {text}
      </span>

      <span className="pointer-events-none absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--codiic-action-fill)] opacity-0 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:h-[560px] group-hover:w-[140%] group-hover:opacity-100 group-disabled:group-hover:h-4 group-disabled:group-hover:w-4 group-disabled:group-hover:opacity-0" />

      <ArrowRight className="pointer-events-none absolute right-5 z-[9] h-4 w-4 fill-none stroke-[var(--codiic-action-ink)] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:right-[-25%] group-hover:stroke-white group-disabled:group-hover:right-5 group-disabled:group-hover:stroke-[var(--codiic-action-ink)]" />
    </button>
  );
}

export function FlowButtonLoading({
  text = 'Please wait…',
  className = '',
}: {
  text?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled
      className={[
        'codiic-flow-loading relative flex h-12 w-full cursor-wait items-center justify-center gap-2 overflow-hidden',
        'rounded-[12px] border-[1.5px] border-transparent bg-[var(--codiic-action-fill)] px-8',
        'text-sm font-semibold text-white opacity-95',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      <span>{text}</span>
    </button>
  );
}
