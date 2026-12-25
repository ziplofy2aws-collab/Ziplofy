'use client';

import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from 'react';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api').replace(/\/$/, '');

export type InformaticSiteBridgePost = (message: Record<string, unknown>) => void;

export interface InformaticSiteSelection {
  id: string;
  tag: string;
  text: string;
  path: string;
  section: string;
  block: string;
  landmark: string;
}

interface InformaticSitePreviewProps {
  storeId: string;
  themeId: string;
  file: string;
  nonce: number;
  inspectorEnabled: boolean;
  onReady?: (file: string) => void;
  onPages?: (pages: string[]) => void;
  onSelect?: (selection: InformaticSiteSelection) => void;
  onBinds?: (
    items: {
      path: string;
      match?: string;
      kind?: string;
      section?: string;
      label?: string;
      items?: { label: string; url: string }[];
      fields?: { role: string; match: string }[];
    }[]
  ) => void;
  bridgeRef: MutableRefObject<InformaticSiteBridgePost | null>;
}

/**
 * Renders the theme's real uploaded HTML/CSS/JS — served through the
 * storefront theme-editor-preview endpoints (which inject the postMessage
 * editor bridge) — instead of the generic React approximation. This keeps
 * bespoke static themes (dropdowns, sliders, search bars, decorative hero
 * markup, etc.) pixel-faithful inside the editor.
 */
export function InformaticSitePreview({
  storeId,
  themeId,
  file,
  nonce,
  inspectorEnabled,
  onReady,
  onPages,
  onSelect,
  onBinds,
  bridgeRef,
}: InformaticSitePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const onReadyRef = useRef(onReady);
  const onPagesRef = useRef(onPages);
  const onSelectRef = useRef(onSelect);
  const onBindsRef = useRef(onBinds);
  const inspectorRef = useRef(inspectorEnabled);
  onReadyRef.current = onReady;
  onPagesRef.current = onPages;
  onSelectRef.current = onSelect;
  onBindsRef.current = onBinds;
  inspectorRef.current = inspectorEnabled;

  const post = useCallback((message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage({ __informaticEditor: true, ...message }, '*');
  }, []);

  useEffect(() => {
    bridgeRef.current = post;
    return () => {
      if (bridgeRef.current === post) bridgeRef.current = null;
    };
  }, [bridgeRef, post]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const d = event.data;
      if (!d || d.__informaticSite !== true) return;
      if (d.type === 'ready') {
        post({ type: 'inspector', enabled: inspectorRef.current });
        post({ type: 'list-pages' });
        onReadyRef.current?.(typeof d.file === 'string' ? d.file : 'index.html');
      } else if (d.type === 'pages') {
        onPagesRef.current?.(
          Array.isArray(d.pages) ? d.pages.filter((p: unknown) => typeof p === 'string') : []
        );
      } else if (d.type === 'binds') {
        if (Array.isArray(d.items)) {
          onBindsRef.current?.(
            d.items
              .filter(
                (i: unknown) =>
                  i &&
                  (typeof (i as { path?: unknown }).path === 'string' ||
                    (i as { kind?: unknown }).kind === 'autoSection')
              )
              .map((i: { path?: string; match?: unknown; kind?: unknown; section?: unknown; label?: unknown; items?: unknown; fields?: unknown }) => ({
                path: typeof i.path === 'string' ? i.path : '',
                match: typeof i.match === 'string' ? i.match : undefined,
                kind: typeof i.kind === 'string' ? i.kind : undefined,
                section: typeof i.section === 'string' ? i.section : undefined,
                label: typeof i.label === 'string' ? i.label : undefined,
                items: Array.isArray(i.items) ? (i.items as { label: string; url: string }[]) : undefined,
                fields: Array.isArray(i.fields)
                  ? (i.fields as { role: string; match: string }[]).filter(
                      (f) => typeof f?.role === 'string' && typeof f?.match === 'string'
                    )
                  : undefined,
              }))
          );
        }
      } else if (d.type === 'select') {
        onSelectRef.current?.({
          id: d.id || '',
          tag: d.tag || '',
          text: d.text || '',
          path: d.path || '',
          section: d.section || '',
          block: d.block || '',
          landmark: d.landmark || '',
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [post]);

  useEffect(() => {
    post({ type: 'inspector', enabled: inspectorEnabled });
  }, [inspectorEnabled, post]);

  const src = useMemo(() => {
    const suffix = file && file !== 'index.html' ? file : '';
    return `${API_BASE}/storefront/${storeId}/theme-editor-preview/${themeId}/${suffix}?v=${nonce}`;
  }, [storeId, themeId, file, nonce]);

  return (
    <iframe
      ref={iframeRef}
      src={src}
      title="Theme preview"
      className="h-full w-full border-0 bg-white"
    />
  );
}
