import { insertCreateThemeElement } from '../_shared/insert-element';
import { CREATE_THEME_CATALOG_GROUPS } from '../catalog-groups';
import { getCreateThemeElement } from '../registry';
import type { EditorSchemaDoc } from '../sidebar';
import { normalizeCreatorThemeConfig } from '../../utils/theme-editor-static-pack';
import {
  extendValuesForLayoutInstance,
  extendValuesForTemplateInstance,
  templateBlueprintKey,
  templateIdForPage,
} from '../../utils/theme-editor-insert-section';
import { setConfigAtPath } from '../../utils/theme-editor-config.utils';
import { syncThemePaletteToFieldValues } from '../settings/theme-color-palette.settings';
import {
  THEME_TYPOGRAPHY_FONT_BODY_KEY_PATH,
  THEME_TYPOGRAPHY_FONT_HEADING_KEY_PATH,
  THEME_TYPOGRAPHY_FONT_OPTIONS,
  THEME_SYSTEM_FONT_PICKER_OPTIONS,
} from '../settings/theme-typography.settings';
import type { CreateThemeCatalogGroup } from '../types';
import type { AiThemeBlueprint } from './ai-theme-builder.types';

const PREVIEW_PAGE = 'index';

/** Flat list of section elements sent to the backend for the generate prompt. */
export function sectionCatalogForAi(): { id: string; label: string; group: string }[] {
  const out: { id: string; label: string; group: string }[] = [];
  for (const [groupId, group] of Object.entries(CREATE_THEME_CATALOG_GROUPS)) {
    for (const id of group.standalone ?? []) {
      const el = getCreateThemeElement(id);
      if (el) out.push({ id, label: el.label, group: groupId });
    }
    for (const category of Object.values(group.categories ?? {})) {
      for (const id of category.itemIds) {
        const el = getCreateThemeElement(id);
        if (el) out.push({ id, label: el.label, group: groupId });
      }
    }
  }
  return out;
}

const norm = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
/** Squashed form — camelCase and snake_case compare equal ("buttonLabel" == "button_label"). */
const squash = (s: string) => norm(s).replace(/_/g, '');

/** Common synonyms so LLM keys land on real schema fields. */
const FIELD_ALIASES: Record<string, string[]> = {
  heading: ['heading', 'title', 'heading_text', 'title_text', 'headline', 'header'],
  subheading: ['subheading', 'sub_heading', 'subtitle', 'sub_title', 'tagline'],
  text: ['text', 'body', 'content', 'paragraph', 'description', 'subheading_text', 'richtext', 'rich_text', 'answer', 'answer_text'],
  button_label: ['button_label', 'button_text', 'cta_label', 'cta_text', 'link_text', 'link_label', 'button1_label', 'label'],
  button_url: ['button_url', 'button_link', 'cta_url', 'cta_link', 'link', 'url', 'href', 'button1_url', 'link_url'],
  image: ['image', 'image_url', 'imageurl', 'photo', 'picture', 'media', 'media1_image_url', 'background_image_url'],
  question: ['question', 'question_text'],
  answer: ['answer', 'answer_text'],
  quote: ['quote', 'testimonial', 'text', 'content'],
  author: ['author', 'author_name', 'name'],
};

function matchScore(pathKey: string, semanticKey: string): number {
  const pk = squash(pathKey);
  const sk = squash(semanticKey);
  if (!pk || !sk) return 0;
  if (pk === sk) return 100;
  for (const alias of FIELD_ALIASES[norm(semanticKey)] ?? []) {
    const a = squash(alias);
    if (pk === a) return 90;
    if (pk.endsWith(a)) return 70;
  }
  if (pk.endsWith(sk) || pk.startsWith(sk)) return 60;
  if (pk.includes(sk)) return 40;
  return 0;
}

/**
 * Paths under one instance grouped by leaf-level block, preserving order.
 * Nested repeated blocks (FAQ rows, slides, columns) each get their own
 * group so blueprint items[i] fills the i-th row.
 */
function blockPathGroups(
  values: Record<string, string | boolean>,
  instancePrefix: string
): { blockId: string; paths: string[] }[] {
  const order: string[] = [];
  const groups: Record<string, string[]> = {};
  for (const path of Object.keys(values)) {
    if (!path.startsWith(instancePrefix)) continue;
    const rest = path.slice(instancePrefix.length);
    const marker = '.blocks.';
    const idx = rest.lastIndexOf(marker);
    const bareIdx = rest.startsWith('blocks.') ? 0 : -1;
    if (idx < 0 && bareIdx < 0) continue;
    const start = idx >= 0 ? idx + marker.length : 'blocks.'.length;
    const remainder = rest.slice(start);
    const dot = remainder.indexOf('.');
    if (dot < 0) continue;
    const blockId = remainder.slice(0, dot);
    if (!groups[blockId]) {
      groups[blockId] = [];
      order.push(blockId);
    }
    groups[blockId].push(path);
  }
  return order.map((blockId) => ({ blockId, paths: groups[blockId] }));
}

function bestMatchPath(paths: string[], instancePrefix: string, semanticKey: string): string | null {
  let best: { path: string; score: number } | null = null;
  for (const path of paths) {
    const tail = path.slice(path === instancePrefix ? 0 : instancePrefix.length);
    const segs = tail.split('.').filter(Boolean);
    const leaf = segs[segs.length - 1] ?? '';
    const score = Math.max(
      matchScore(leaf, semanticKey),
      matchScore(segs[segs.length - 2] ?? '', semanticKey) - 5
    );
    if (score > 0 && (!best || score > best.score)) best = { path, score };
  }
  return best?.path ?? null;
}

/**
 * Write semantic settings into `values` at the field paths the schema created
 * for this instance. Handles camelCase/snake_case fields, nested button
 * blocks, and "items" arrays that fill repeatable blocks in order.
 */
function applySectionSettings(
  values: Record<string, string | boolean>,
  instancePrefix: string,
  settings: Record<string, string>,
  items?: Record<string, string>[]
): Record<string, string | boolean> {
  const next = { ...values };
  const candidates = Object.keys(next)
    .filter((p) => p.startsWith(instancePrefix))
    .sort();
  const sectionPaths = candidates.filter((p) => !p.slice(instancePrefix.length).includes('.blocks.'));

  for (const [rawKey, rawVal] of Object.entries(settings)) {
    const key = norm(rawKey);
    if (!key || rawVal === undefined) continue;
    let bestPath: string | null;
    if (key.startsWith('button_')) {
      // Route into the button block (blocks.primary_button.settings.label/href).
      const suffix = key.slice('button_'.length); // label | url
      const blockPaths = candidates.filter((p) => {
        const rest = p.slice(instancePrefix.length);
        return /\.blocks\.[^.:]*button[^.:]*\./i.test(rest);
      });
      const leafWanted = suffix === 'url' ? ['href', 'url', 'link'] : ['label', 'text'];
      bestPath =
        blockPaths.find((p) => leafWanted.some((w) => squash(p.split('.').pop() ?? '') === squash(w))) ??
        bestMatchPath(blockPaths, instancePrefix, suffix) ??
        bestMatchPath(candidates, instancePrefix, key);
    } else {
      // Prefer section-level settings fields, then anywhere (e.g. header blocks).
      bestPath =
        bestMatchPath(sectionPaths, instancePrefix, key) ??
        bestMatchPath(candidates, instancePrefix, key);
    }
    if (bestPath) next[bestPath] = String(rawVal);
  }

  // items[i] → the i-th repeatable block, matched field-by-field.
  if (Array.isArray(items) && items.length) {
    const groups = blockPathGroups(next, instancePrefix).filter((g) => g.paths.length > 0);
    items.slice(0, groups.length).forEach((item, i) => {
      const group = groups[i];
      for (const [rawKey, rawVal] of Object.entries(item)) {
        if (rawVal === undefined) continue;
        const p = bestMatchPath(group.paths, instancePrefix, rawKey);
        if (p) next[p] = String(rawVal);
      }
    });
  }
  return next;
}

function fontKeyForName(name: string, fallback: string): string {
  const want = norm(name).replace(/_/g, ' ').trim();
  if (!want) return fallback;
  const options = [...THEME_TYPOGRAPHY_FONT_OPTIONS, ...THEME_SYSTEM_FONT_PICKER_OPTIONS];
  const exact = options.find((f) => norm(f.label).replace(/_/g, ' ') === want || norm(f.value).replace(/_/g, ' ') === want);
  if (exact) return exact.value;
  const partial = options.find((f) => norm(f.label).replace(/_/g, ' ').includes(want));
  return partial?.value ?? fallback;
}

export type ApplyBlueprintResult = {
  config: Record<string, unknown>;
  values: Record<string, string | boolean>;
  inserted: string[];
  skipped: string[];
};

/**
 * Apply an AI blueprint onto the loaded editor state: inserts each catalog
 * section at the end of its group, writes semantic settings into `values`,
 * applies palette + typography, then normalizes the config. The result is a
 * normal theme — fully editable in the existing editor.
 */
export function applyAiThemeBlueprint(args: {
  blueprint: AiThemeBlueprint;
  config: Record<string, unknown>;
  values: Record<string, string | boolean>;
  schema: EditorSchemaDoc;
  packDefault: Record<string, unknown>;
}): ApplyBlueprintResult {
  const { blueprint, schema, packDefault } = args;
  let config = JSON.parse(JSON.stringify(args.config)) as Record<string, unknown>;
  let values = { ...args.values };
  const inserted: string[] = [];
  const skipped: string[] = [];
  const tplId = templateIdForPage(PREVIEW_PAGE);

  for (const sec of blueprint.sections ?? []) {
    const el = getCreateThemeElement(sec.id);
    if (!el) {
      skipped.push(sec.id);
      continue;
    }
    const groupId = el.insert.group as CreateThemeCatalogGroup;
    const groupLabel = groupId === 'header' ? 'Header' : groupId === 'footer' ? 'Footer' : 'Template';
    const result = insertCreateThemeElement(
      config,
      sec.id,
      { groupId, groupLabel },
      packDefault,
      PREVIEW_PAGE
    );
    if (!result) {
      skipped.push(sec.id);
      continue;
    }
    config = result.config;
    if (el.insert.placement === 'layout') {
      values = extendValuesForLayoutInstance(values, schema, el.insert.blueprintId, result.instanceId, config);
      values = applySectionSettings(values, `sections.${result.instanceId}.`, sec.settings ?? {}, sec.items);
    } else {
      values = extendValuesForTemplateInstance(
        values,
        schema,
        tplId,
        templateBlueprintKey(result.instanceId),
        result.instanceId,
        config
      );
      values = applySectionSettings(
        values,
        `templates.${tplId}.sections.${result.instanceId}.`,
        sec.settings ?? {},
        sec.items
      );
    }
    inserted.push(sec.id);
  }

  // Palette → values + config (colors live under settings.colors.palette).
  if (Array.isArray(blueprint.palette) && blueprint.palette.length >= 3) {
    values = { ...values, ...syncThemePaletteToFieldValues(blueprint.palette) };
    setConfigAtPath(config, 'settings.colors.palette', blueprint.palette.slice(0, 8));
  }

  // Typography → font option keys.
  if (blueprint.typography) {
    const heading = fontKeyForName(blueprint.typography.heading, 'inter');
    const body = fontKeyForName(blueprint.typography.body, 'inter');
    values[THEME_TYPOGRAPHY_FONT_HEADING_KEY_PATH] = heading;
    values[THEME_TYPOGRAPHY_FONT_BODY_KEY_PATH] = body;
    setConfigAtPath(config, 'settings.typography.fontHeadingKey', heading);
    setConfigAtPath(config, 'settings.typography.fontBodyKey', body);
  }

  normalizeCreatorThemeConfig(config);
  return { config, values, inserted, skipped };
}
