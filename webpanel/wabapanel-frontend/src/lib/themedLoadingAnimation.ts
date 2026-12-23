import template from './loadingAnimationTemplate.json';

type RGB = [number, number, number];
type ColorFrame = { s?: number[]; e?: number[] };
type Shape = {
  ty: string;
  it?: Shape[];
  p?: { k: number[] };
  c?: { k: number[] | ColorFrame[] };
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;
const hexColor = (color: string) => /^#[0-9a-f]{6}$/i.test(color);
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((c, i) => c + (b[i] - c) * t) as RGB;

// Change only fills, preserving the existing motion, timings and opacity.
export function createThemedLoadingAnimation(palette: string) {
  const [start, end, degrees] = palette.split('|');
  const first = rgb(start);
  const second = rgb(end);
  const angle = Number(degrees) * Math.PI / 180;
  const data = JSON.parse(JSON.stringify(template)) as { w: number; h: number; layers: { shapes?: Shape[] }[] };

  const recolor = (color: number[], base: RGB) => {
    const tint = clamp((color[0] - 0.1255) / (0.6627 - 0.1255)) * 0.52;
    return [...mix(base, [1, 1, 1], tint), ...color.slice(3)];
  };
  for (const layer of data.layers) {
    for (const group of layer.shapes ?? []) {
      const position = group.it?.find((shape) => shape.ty === 'tr')?.p?.k;
      const x = (position?.[0] ?? data.w / 2) - data.w / 2;
      const y = (position?.[1] ?? data.h / 2) - data.h / 2;
      const t = clamp(0.5 + (x * Math.sin(angle) - y * Math.cos(angle)) / (Math.min(data.w, data.h) * 0.8));
      const base = mix(first, second, t);
      for (const shape of group.it ?? []) {
        if (shape.ty !== 'fl' || !shape.c?.k.length) continue;
        if (typeof shape.c.k[0] === 'number') {
          shape.c.k = recolor(shape.c.k as number[], base);
        } else {
          for (const frame of shape.c.k as ColorFrame[]) {
            if (frame.s) frame.s = recolor(frame.s, base);
            if (frame.e) frame.e = recolor(frame.e, base);
          }
        }
      }
    }
  }
  return JSON.stringify(data);
}

export function getDashboardLoaderPalette(): string {
  if (typeof document === 'undefined') return '';
  const body = document.body;
  const theme = body.dataset.dashboardTheme;
  if (!theme) return '';
  const style = getComputedStyle(body);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const start = read(theme === 'night' ? '--dt-accent-ink' : '--dt-accent');
  if (!hexColor(start)) return '';
  const gradient = theme === 'custom' && body.dataset.dashboardGradient === 'gradient';
  const candidate = gradient ? read('--dt-custom-accent-end') : read('--dt-loader-end');
  const end = hexColor(candidate) ? candidate : start;
  const angle = gradient ? parseFloat(read('--dt-custom-angle')) : 135;
  return [start, end, Number.isFinite(angle) ? angle : 135].join('|');
}

export function subscribeToDashboardLoaderPalette(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['data-dashboard-theme', 'data-dashboard-gradient', 'style'],
  });
  return () => observer.disconnect();
}
