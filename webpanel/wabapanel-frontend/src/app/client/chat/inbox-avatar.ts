const PALETTES = [
  ['#dbeafe', '#bfdbfe', '#1d4ed8'],
  ['#fce7f3', '#fbcfe8', '#9d174d'],
  ['#d1fae5', '#a7f3d0', '#065f46'],
  ['#ede9fe', '#ddd6fe', '#6d28d9'],
  ['#ffedd5', '#fed7aa', '#9a3412'],
  ['#cffafe', '#a5f3fc', '#155e75'],
  ['#fef3c7', '#fde68a', '#92400e'],
  ['#ffe4e6', '#fecdd3', '#be123c'],
  ['#e0e7ff', '#c7d2fe', '#4338ca'],
  ['#ecfccb', '#d9f99d', '#3f6212'],
  ['#fae8ff', '#f5d0fe', '#86198f'],
  ['#ccfbf1', '#99f6e4', '#115e59'],
] as const;

export function avatarPalette(key: string) {
  let hash = 2166136261;
  for (const char of key) {
    hash = Math.imul(hash ^ (char.codePointAt(0) || 0), 16777619);
  }
  return PALETTES[(hash >>> 0) % PALETTES.length];
}

export function avatarInitials(name: string) {
  const words = name.trim().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  if (!words.length) return '?';
  const first = Array.from(words[0] ?? '')[0] ?? '';
  const last = words.length > 1 ? (Array.from(words[words.length - 1] ?? '')[0] ?? '') : '';
  return (first + last).toUpperCase();
}
