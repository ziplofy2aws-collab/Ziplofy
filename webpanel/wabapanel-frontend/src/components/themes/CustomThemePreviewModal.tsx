'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, Monitor, Smartphone, X } from 'lucide-react';
import type { StoreCustomThemeItem } from '@/lib/api';
import { BlueprintPreview } from '@/create-theme/ai/AiLandingPageBuilder';
import type { AiThemeBlueprint } from '@/create-theme/ai/ai-theme-builder.types';
import { CreateThemeLivePreview } from '@/create-theme/chrome/CreateThemeLivePreview';
import './InformaticThemePreviewModal.css';

type Props = {
  theme: StoreCustomThemeItem | null;
  storeId: string | null;
  storeName?: string;
  storefrontOrigin?: string | null;
  onClose: () => void;
};

type AnimPhase = 'enter' | 'shown' | 'exit';

/**
 * Read-only preview for saved builder themes — same bottom-sheet modal shell
 * as the Informatic theme preview:
 * - AI themes (`themeConfig.aiBlueprint`) render the blueprint sections directly.
 * - Composer themes render through the store-renderer `/theme-preview` iframe.
 */
export function CustomThemePreviewModal({
  theme,
  storeId,
  storeName,
  storefrontOrigin,
  onClose,
}: Props) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileView, setMobileView] = useState(false);
  const [present, setPresent] = useState(false);
  const [animPhase, setAnimPhase] = useState<AnimPhase>('enter');
  const exitFallbackRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = theme != null;

  useEffect(() => {
    if (!isOpen) return;
    if (exitFallbackRef.current != null) {
      window.clearTimeout(exitFallbackRef.current);
      exitFallbackRef.current = null;
    }
    setPresent(true);
    setAnimPhase('enter');
    setIsFullscreen(false);
    setMobileView(false);
  }, [isOpen, theme?._id]);

  useEffect(() => {
    if (isOpen || !present) return;

    setAnimPhase('exit');
    exitFallbackRef.current = window.setTimeout(() => {
      setPresent(false);
      exitFallbackRef.current = null;
    }, 400);

    return () => {
      if (exitFallbackRef.current != null) {
        window.clearTimeout(exitFallbackRef.current);
        exitFallbackRef.current = null;
      }
    };
  }, [isOpen, present]);

  const requestClose = useCallback(() => {
    if (animPhase === 'exit') return;
    onCloseRef.current();
  }, [animPhase]);

  useEffect(() => {
    if (!present) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [present, requestClose]);

  const handleShellAnimationEnd = useCallback(
    (event: React.AnimationEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;
      const name = event.animationName || '';

      if (name.includes('tpm-sheet-up') && animPhase === 'enter') {
        setAnimPhase('shown');
        return;
      }

      if (name.includes('tpm-sheet-down') && animPhase === 'exit') {
        if (exitFallbackRef.current != null) {
          window.clearTimeout(exitFallbackRef.current);
          exitFallbackRef.current = null;
        }
        setPresent(false);
      }
    },
    [animPhase]
  );

  if (!present || !theme || typeof document === 'undefined') return null;

  const phaseClass =
    animPhase === 'enter' ? 'is-enter' : animPhase === 'exit' ? 'is-exit' : 'is-shown';

  const aiBlueprint = (theme.themeConfig as { aiBlueprint?: AiThemeBlueprint } | undefined)
    ?.aiBlueprint;

  return createPortal(
    <div
      className={`theme-preview-modal${isFullscreen ? ' is-fullscreen' : ''}${
        animPhase === 'exit' ? ' is-closing' : ''
      }`}
    >
      <button
        type="button"
        className={`tpm-overlay ${phaseClass}`}
        aria-label="Close preview"
        onClick={requestClose}
      />

      <div
        className={`tpm-shell ${phaseClass}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${theme.themeName} preview`}
        onAnimationEnd={handleShellAnimationEnd}
      >
        <header className="tpm-bar">
          <div className="tpm-bar-left">
            <span className="tpm-dot" aria-hidden />
            <h3 className="tpm-title">{theme.themeName}</h3>
          </div>
          <div className="tpm-bar-actions">
            <button
              type="button"
              className={`tpm-icon-btn${!mobileView ? ' is-active' : ''}`}
              onClick={() => setMobileView(false)}
              title="Desktop preview"
              aria-label="Desktop preview"
            >
              <Monitor size={15} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className={`tpm-icon-btn${mobileView ? ' is-active' : ''}`}
              onClick={() => setMobileView(true)}
              title="Mobile preview"
              aria-label="Mobile preview"
            >
              <Smartphone size={15} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="tpm-icon-btn"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 size={15} strokeWidth={1.75} />
              ) : (
                <Maximize2 size={15} strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              className="tpm-icon-btn tpm-close"
              onClick={requestClose}
              title="Close"
              aria-label="Close"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          </div>
        </header>

        <div className="tpm-viewport">
          {aiBlueprint ? (
            <div className="tpm-scroll">
              <BlueprintPreview blueprint={aiBlueprint} mobile={mobileView} />
            </div>
          ) : storeId ? (
            <div className={`h-full w-full ${mobileView ? 'mx-auto max-w-[390px]' : ''}`}>
              <CreateThemeLivePreview
                className="h-full min-h-0 w-full flex-1"
                device={mobileView ? 'mobile' : 'desktop'}
                storeId={storeId}
                storeName={storeName}
                storefrontOrigin={storefrontOrigin ?? null}
                jsUrl={null}
                cssUrl={null}
                config={theme.themeConfig}
                inspectorEnabled={false}
              />
            </div>
          ) : (
            <div className="tpm-error">
              <strong>No store selected</strong>
              <span>Pick a store to preview this theme.</span>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
