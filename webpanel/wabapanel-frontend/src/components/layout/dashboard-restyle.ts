import type { IconPackId } from './dashboard-icon-settings';

export const ARTWORKS = [{ id: 'none', name: 'Plain' }, { id: 'mesh', name: 'Mesh' }, { id: 'waves', name: 'Waves' }, { id: 'halo', name: 'Halo' }] as const;
export type Artwork = typeof ARTWORKS[number]['id'];

const PALETTES = [
  ['#159c8e', '#6475e9', 'duotone'], ['#5b75df', '#9a6ee9', 'gradient'],
  ['#c66e80', '#d98c53', 'soft'], ['#169292', '#5697d5', 'rounded'],
  ['#8263cc', '#d580bd', 'thin'], ['#b87942', '#d9b560', 'bold'],
  ['#3b8d74', '#96b861', 'solid'], ['#42658b', '#9478bf', 'classic'],
] as const satisfies readonly (readonly [string, string, IconPackId])[];

/** Local, coordinated generation; avoid immediately repeating the current palette. */
export function createDashboardRestyle(currentColor: string, random = Math.random) {
  const choices = PALETTES.filter(([primary]) => primary.toLowerCase() !== currentColor.toLowerCase());
  const [primary, secondary, pack] = choices[Math.floor(random() * choices.length)];
  const artwork = ARTWORKS[1 + Math.floor(random() * (ARTWORKS.length - 1))].id;
  return {
    theme: { primary, secondary, mode: 'gradient' as const, angle: [115, 135, 155, 210][Math.floor(random() * 4)], intensity: 18 + Math.floor(random() * 13), artwork },
    icons: { pack, colorMode: 'theme' as const },
  };
}
