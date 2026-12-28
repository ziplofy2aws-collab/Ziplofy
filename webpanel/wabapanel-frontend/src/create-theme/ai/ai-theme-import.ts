import type { AiThemeBlueprint, AiThemeBlueprintPage, AiThemeBlueprintSection } from './ai-theme-builder.types';

const DEFAULT_PALETTE = ['#ffffff', '#111827', '#00896F', '#f3f4f6', '#0f172a'];

const labelize = (id: string) =>
  id
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Section';

/** Walk a theme-settings object and pull the first hex color per named slot. */
const paletteFromSettings = (obj: unknown): string[] => {
  const found: Record<string, string> = {};
  const walk = (o: unknown, key: string, depth: number) => {
    if (!o || depth > 4) return;
    if (typeof o === 'string' && /^#[0-9a-fA-F]{6}$/.test(o.trim()) && key) {
      const k = key.toLowerCase();
      if (!found.bg && /bg|background/.test(k)) found.bg = o.trim();
      else if (!found.text && /text|fore|heading|ink/.test(k)) found.text = o.trim();
      else if (!found.accent && /accent|primary|brand|button|cta/.test(k)) found.accent = o.trim();
      else if (!found.soft && /soft|surface|secondary|muted|light/.test(k)) found.soft = o.trim();
      else if (!found.deep && /deep|dark|footer|contrast/.test(k)) found.deep = o.trim();
      return;
    }
    if (typeof o === 'object' && !Array.isArray(o)) {
      for (const [k, v] of Object.entries(o as Record<string, unknown>)) walk(v, k, depth + 1);
    }
  };
  walk(obj, '', 0);
  const p = [found.bg, found.text, found.accent, found.soft, found.deep];
  return p.every((c) => !c) ? [] : p.map((c, i) => c || DEFAULT_PALETTE[i]);
};

const fontFromSettings = (obj: unknown, re: RegExp): string => {
  let hit = '';
  const walk = (o: unknown, key: string, depth: number) => {
    if (hit || !o || depth > 4) return;
    if (typeof o === 'string' && key && re.test(key.toLowerCase()) && o.trim().length < 80) {
      hit = o.trim();
      return;
    }
    if (typeof o === 'object' && !Array.isArray(o)) {
      for (const [k, v] of Object.entries(o as Record<string, unknown>)) walk(v, k, depth + 1);
    }
  };
  walk(obj, '', 0);
  return hit;
};

type PackSection = {
  type?: string;
  enabled?: boolean;
  settings?: Record<string, unknown>;
  items?: unknown[];
};

/** The editor-pack wraps the theme config — templates/settings live under
    pack.config (older flat shapes also handled). */
const packConfig = (pack: Record<string, unknown>): Record<string, unknown> =>
  pack?.config && typeof pack.config === 'object'
    ? (pack.config as Record<string, unknown>)
    : pack;

/** Type → human label from the pack schema (sectionCatalog, then template defs). */
const labelForType = (
  schema: Record<string, unknown> | undefined,
  templateId: string,
  sectionId: string,
  type: string
): string => {
  const tpl = (schema?.templates as { id?: string; sections?: { id?: string; label?: string }[] }[] | undefined)
    ?.find((t) => t?.id === templateId);
  const secLabel = tpl?.sections?.find((s) => s?.id === sectionId)?.label;
  if (secLabel) return secLabel;
  const catLabel = (schema?.sectionCatalog as { type?: string; label?: string }[] | undefined)
    ?.find((e) => e?.type === type)?.label;
  return catLabel || labelize(type || sectionId);
};

const slugifyHandle = (v: string) =>
  v.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page';

/** Convert an informatic theme editor-pack (config.templates.<t>.sections.<s>)
    into an AI blueprint. EVERY template becomes a blueprint page — index →
    Home, the rest → /pages/<template-id> — so the whole theme loads as-is
    into the multi-page editor. */
export function informaticPackToBlueprint(
  pack: Record<string, unknown>,
  name?: string,
  desc?: string
): AiThemeBlueprint {
  const config = packConfig(pack);
  const schema = (pack?.schema && typeof pack.schema === 'object'
    ? pack.schema
    : undefined) as Record<string, unknown> | undefined;
  const templates =
    config?.templates && typeof config.templates === 'object'
      ? (config.templates as Record<string, Record<string, unknown>>)
      : {};
  // Template order: schema order first (matches the old editor's page picker),
  // then any config templates the schema doesn't know about.
  const schemaTplDefs = (schema?.templates as { id?: string; label?: string }[] | undefined) || [];
  const schemaOrder = schemaTplDefs.map((t) => String(t?.id || '')).filter(Boolean);
  const tplLabel = (id: string) =>
    schemaTplDefs.find((t) => t?.id === id)?.label || labelize(id);
  const tplIds = [
    ...schemaOrder.filter((id) => templates[id]),
    ...Object.keys(templates).filter((id) => !schemaOrder.includes(id)),
  ];
  const homeTplId = templates.index ? 'index' : tplIds[0] || '';

  const sectionsFor = (tplId: string): AiThemeBlueprintSection[] => {
    const tpl = templates[tplId] || {};
    const sectionsMap =
      tpl.sections && typeof tpl.sections === 'object'
        ? (tpl.sections as Record<string, PackSection>)
        : {};
    const order = (
      Array.isArray(tpl.section_order) && tpl.section_order.length
        ? tpl.section_order
        : Object.keys(sectionsMap)
    ).filter((id): id is string => typeof id === 'string');
    return order
      .filter((sid) => sectionsMap[sid] && sectionsMap[sid].enabled !== false)
      .map((sid) => {
        const raw = sectionsMap[sid];
        const settings = { ...(raw.settings || {}) } as Record<string, unknown>;
        const items = (
          Array.isArray(settings.items) ? settings.items : Array.isArray(raw.items) ? raw.items : []
        ) as Record<string, unknown>[];
        delete settings.items;
        // Flatten unknown value types so blueprint settings stay scalars.
        const flat = Object.fromEntries(
          Object.entries(settings)
            .filter(([, v]) => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
            .map(([k, v]) => [
              String(k).toLowerCase().replace(/[^a-z0-9]+/g, '_'),
              typeof v === 'string' ? v.slice(0, 2000) : v,
            ])
        ) as Record<string, string>;
        const type = String(raw.type || sid).slice(0, 60);
        return {
          // Page-prefixed ids keep sections unique across pages for AI ops.
          id: `${tplId}-${type}`.replace(/[^a-z0-9_-]+/gi, '-').slice(0, 60),
          label: labelForType(schema, tplId, sid, type),
          settings: flat,
          ...(items.length ? { items: items.slice(0, 12) } : {}),
        };
      });
  };

  const sections = sectionsFor(homeTplId);
  // Every other template with sections → its own page, "as it is".
  const usedHandles = new Set(['home']);
  const pages: AiThemeBlueprintPage[] = tplIds
    .filter((tplId) => tplId !== homeTplId)
    .map((tplId) => ({ tplId, sections: sectionsFor(tplId) }))
    .filter((p) => p.sections.length > 0)
    .map(({ tplId, sections: secs }) => {
      let handle = slugifyHandle(tplId);
      for (let n = 2; usedHandles.has(handle); n++) handle = `${slugifyHandle(tplId)}-${n}`;
      usedHandles.add(handle);
      return { name: tplLabel(tplId), handle, sections: secs };
    });
  const themeSettings =
    (config?.themeSettings as Record<string, unknown>) ||
    (config?.settings as Record<string, unknown>) ||
    {};
  const palette = paletteFromSettings(themeSettings);
  return {
    themeName: name || 'Imported theme',
    themeDesc: desc || '',
    businessName: '',
    tagline: '',
    industry: 'other',
    palette: palette.length ? palette : DEFAULT_PALETTE,
    typography: {
      heading: fontFromSettings(themeSettings, /heading|display|title.*font|font.*head/) || 'Inter',
      body: fontFromSettings(themeSettings, /body|paragraph|text.*font|font.*body/) || 'Inter',
    },
    sections,
    ...(pages.length ? { pages } : {}),
  };
}

/** Split an uploaded HTML theme into blueprint sections — each top-level body
    element becomes an editable html section, with document CSS hoisted in. */
export function htmlToBlueprint(html: string, name?: string): AiThemeBlueprint | null {
  if (typeof DOMParser === 'undefined' || !html.trim()) return null;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const css = Array.from(doc.querySelectorAll('style'))
    .map((s) => s.textContent || '')
    .join('\n')
    .slice(0, 24000);
  const blocks = Array.from(doc.body?.children || []).filter(
    (el) => !/^(script|style|link|meta|noscript|title|base)$/i.test(el.tagName)
  );
  // A single giant wrapper — descend one level so sections stay granular.
  const effective =
    blocks.length === 1
      ? Array.from(blocks[0].children).filter(
          (el) => !/^(script|style|link|meta|noscript)$/i.test(el.tagName)
        )
      : blocks;
  const els = effective.length ? effective : blocks;
  if (!els.length) return null;
  const styleTag = css ? `<style>${css}</style>` : '';
  const sections: AiThemeBlueprintSection[] = els.map((el, i) => {
    const id = el.id || el.tagName.toLowerCase();
    return {
      id: `imported-${id.replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}-${i + 1}`.slice(0, 60),
      label: el.id ? labelize(el.id) : labelize(`${el.tagName.toLowerCase()} ${i + 1}`),
      settings: {},
      html: `${styleTag}<div class="ai-imported">${el.outerHTML}</div>`,
    };
  });
  const title = doc.title || name || 'Imported theme';
  return {
    themeName: title.slice(0, 120),
    themeDesc: '',
    businessName: '',
    tagline: '',
    industry: 'other',
    palette: DEFAULT_PALETTE,
    typography: { heading: 'Inter', body: 'Inter' },
    sections,
  };
}

/** Accept a .json theme file — blueprint, {themeConfig.aiBlueprint}, or an
    informatic-style {templates:{...}} pack. */
export function jsonToBlueprint(data: unknown, name?: string): AiThemeBlueprint | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const candidate =
    (d.themeConfig as Record<string, unknown>)?.aiBlueprint ||
    (d.aiBlueprint as Record<string, unknown>) ||
    (Array.isArray(d.sections) ? d : null);
  if (candidate && typeof candidate === 'object' && Array.isArray((candidate as Record<string, unknown>).sections)) {
    const bp = candidate as AiThemeBlueprint;
    if (name && !bp.themeName) bp.themeName = name;
    return bp;
  }
  if (
    (d.templates && typeof d.templates === 'object') ||
    (d.config && typeof (d.config as Record<string, unknown>).templates === 'object')
  ) {
    return informaticPackToBlueprint(d, name);
  }
  return null;
}
