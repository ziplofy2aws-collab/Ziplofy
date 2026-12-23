export const ICON_PACKS = [
  { id: 'classic', name: 'Classic', description: 'Clean Lucide outline' },
  { id: 'thin', name: 'Fine Line', description: 'Elegant, delicate strokes' },
  { id: 'rounded', name: 'Rounded', description: 'Smooth, friendly shapes' },
  { id: 'bold', name: 'Bold', description: 'Confident, thick strokes' },
  { id: 'solid', name: 'Solid', description: 'Filled silhouettes' },
  { id: 'duotone', name: 'Duotone', description: 'Two-layer shading' },
  { id: 'soft', name: 'Soft Tiles', description: 'Tinted rounded backgrounds' },
  { id: 'gradient', name: 'Gradient', description: 'Colorful gradient tiles' },
] as const;

export type IconPackId = typeof ICON_PACKS[number]['id'];
export type IconSettings = {
  pack: IconPackId;
  colorMode: 'original' | 'theme' | 'custom';
  color: string;
  size: 'compact' | 'standard' | 'large';
};

export const DEFAULT_ICONS: IconSettings = { pack: 'classic', colorMode: 'original', color: '#00896f', size: 'standard' };
export function isIconPack(value: unknown): value is IconPackId {
  return ICON_PACKS.some((pack) => pack.id === value);
}

export function readIconSettings(value: string | null): IconSettings {
  try {
    const data = JSON.parse(value ?? 'null');
    if (!data || typeof data !== 'object') return { ...DEFAULT_ICONS };
    return {
      pack: isIconPack(data.pack) ? data.pack : DEFAULT_ICONS.pack,
      colorMode: data.colorMode === 'theme' || data.colorMode === 'custom' ? data.colorMode : 'original',
      color: typeof data.color === 'string' && /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : DEFAULT_ICONS.color,
      size: data.size === 'compact' || data.size === 'large' ? data.size : 'standard',
    };
  } catch { return { ...DEFAULT_ICONS }; }
}

export function applyIconSettings(settings: IconSettings | null) {
  const body = document.body;
  if (!settings) {
    delete body.dataset.dashboardIcons;
    delete body.dataset.dashboardIconColor;
    delete body.dataset.dashboardIconSize;
    body.style.removeProperty('--di-custom-color');
    return;
  }
  body.dataset.dashboardIcons = settings.pack;
  body.dataset.dashboardIconColor = settings.colorMode;
  body.dataset.dashboardIconSize = settings.size;
  body.style.setProperty('--di-custom-color', settings.color);
}
