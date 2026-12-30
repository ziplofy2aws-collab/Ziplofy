'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDialogAccessibility } from './useDialogAccessibility';
import { X } from 'lucide-react';
import { FlowButton, FlowButtonLoading } from '@/components/ui/flow-button';
import Button from './Button';
import { hideBusy, showBusy } from '@/stores/busyStore';

/** Previous workspace glass shell — used by all create/edit dialogs. */
export const appModalGlassPanel =
  'codiic-dialog rounded-2xl border';

export const appModalFieldClass =
  'codiic-dialog-field mt-1.5 w-full rounded-xl border px-3.5 py-3 text-[14px] outline-none disabled:opacity-60';

export const appModalLabelClass = 'codiic-field-label block text-[13px] font-semibold';

type AppFormModalProps = {
  open: boolean;
  title: string;
  eyebrow?: string;
  description?: string;
  onClose: () => void;
  onSubmit?: (e: React.FormEvent) => void;
  confirmLabel: string;
  confirmLoadingLabel?: string;
  loading?: boolean;
  error?: string | null;
  children: React.ReactNode;
  asForm?: boolean;
  zIndexClass?: string;
};

export default function AppFormModal({
  open,
  title,
  eyebrow = 'New',
  description,
  onClose,
  onSubmit,
  confirmLabel,
  confirmLoadingLabel = 'Saving…',
  loading = false,
  error,
  children,
  asForm = true,
  zIndexClass = 'z-[1400]',
}: AppFormModalProps) {
  const held = useRef(false);
  const panelRef = useRef<HTMLDivElement | HTMLFormElement | null>(null);
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useDialogAccessibility(open && mounted, panelRef, onClose, !loading);

  const holdBusy = () => {
    if (held.current) return;
    held.current = true;
    showBusy(confirmLoadingLabel);
  };

  const releaseBusy = () => {
    if (!held.current) return;
    held.current = false;
    hideBusy();
  };

  useEffect(() => {
    if (!open) {
      releaseBusy();
      return;
    }
    if (loading) holdBusy();
    else releaseBusy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, loading, confirmLoadingLabel]);
  useEffect(() => () => { if (held.current) { held.current = false; hideBusy(); } }, []);

  if (!open || !mounted) return null;

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] codiic-accent">
              {eyebrow}
            </p>
          ) : null}
          <h2
            id={titleId}
            className={`text-[18px] font-semibold tracking-tight text-slate-900 ${eyebrow ? 'mt-1' : ''}`}
          >
            {title}
          </h2>
          {description ? (
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{description}</p>
          ) : null}
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          className="codiic-dialog-close rounded-xl border p-2 transition disabled:opacity-50"
          aria-label="Close"
          data-no-busy="1"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {children}
        {error ? <p role="alert" className="codiic-field-error text-[12px]">{error}</p> : null}
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
        <Button type="button" variant="secondary" size="lg" className="h-12 sm:w-auto sm:min-w-[120px]" disabled={loading} onClick={onClose} data-no-busy="1">Cancel</Button>
        {loading ? (
          <FlowButtonLoading text={confirmLoadingLabel} className="sm:w-auto sm:min-w-[190px]" />
        ) : (
          <FlowButton
            type={asForm ? 'submit' : 'button'}
            text={confirmLabel}
            className="sm:w-auto sm:min-w-[190px]"
            onClick={
              asForm
                ? undefined
                : onSubmit
                  ? (e) => onSubmit(e)
                  : undefined
            }
          />
        )}
      </div>
    </>
  );

  return createPortal(
    <div className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4`}>
      <button
        type="button"
        aria-label="Close dialog" tabIndex={-1}
        className="absolute inset-0 bg-slate-900/25 backdrop-blur-[3px]"
        disabled={loading}
        onClick={onClose}
        data-no-busy="1"
      />
      {asForm ? (
        <form
          ref={(node) => { panelRef.current = node; }}
          tabIndex={-1}
          onSubmit={(event) => { event.stopPropagation(); if (onSubmit) onSubmit(event); else event.preventDefault(); }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`relative ${appModalGlassPanel} w-full max-w-md space-y-1 px-5 py-6 sm:px-7 sm:py-7`}
        >
          {body}
        </form>
      ) : (
        <div
          ref={(node) => { panelRef.current = node; }}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`relative ${appModalGlassPanel} w-full max-w-md space-y-1 px-5 py-6 sm:px-7 sm:py-7`}
        >
          {body}
        </div>
      )}
    </div>, document.body
  );
}
