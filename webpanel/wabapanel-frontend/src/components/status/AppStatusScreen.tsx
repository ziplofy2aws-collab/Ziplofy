'use client';

import React from 'react';
import AuthPageBackdrop from './AuthPageBackdrop';
import LoadingLottie from './LoadingLottie';

type AppStatusVariant = 'loading' | 'offline';

type AppStatusScreenProps = {
  variant?: AppStatusVariant;
  title?: string;
  subtitle?: string;
  fullScreen?: boolean;
  className?: string;
  onRetry?: () => void;
  /** Kept for call-site compatibility; normal loading remains loader-only. */
  silent?: boolean;
};

/** Full-screen / inline status with explicit offline recovery. */
export default function AppStatusScreen({
  variant = 'loading',
  fullScreen = true,
  className = '',
  title,
  subtitle,
  onRetry,
}: AppStatusScreenProps) {
  const body = (
    <div
      className={`flex w-full flex-col items-center justify-center ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-busy={variant === 'loading'}
      aria-label={variant === 'offline' ? 'Offline' : 'Loading'}
    >
      <LoadingLottie className="relative h-44 w-44 sm:h-52 sm:w-52" />
      {variant === 'offline' && (
        <div className="codiic-surface mx-4 -mt-4 w-full max-w-sm rounded-2xl border px-6 py-5 text-center">
          <h2 className="text-lg font-semibold">{title || 'You are offline'}</h2>
          <p className="codiic-muted mt-2 text-sm">{subtitle || 'Check your internet connection. Your workspace will reopen when you are connected.'}</p>
          <button type="button" data-variant="primary" className="codiic-button mt-5 inline-flex w-full justify-center rounded-xl px-4 py-2.5 text-sm font-semibold" onClick={onRetry || (() => window.location.reload())}>Try again</button>
        </div>
      )}
    </div>
  );

  if (!fullScreen) return body;

  return (
    <div className="fixed inset-0 z-[9999]">
      <AuthPageBackdrop className="flex min-h-screen items-center justify-center">
        {body}
      </AuthPageBackdrop>
    </div>
  );
}
