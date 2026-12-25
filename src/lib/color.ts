export const DEFAULT_POSTER_TINT = '#4A2535';

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/**
 * Samples a muted, printable dominant tint from RGBA pixel bytes.
 * Skips transparent, near-black, and near-white pixels so movie vignettes
 * always look rich and intentional rather than washed out.
 */
export function sampleDominantTint(pixels: Uint8ClampedArray): string {
  const buckets = new Map<string, { count: number; r: number; g: number; b: number; weight: number }>();

  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const a = pixels[i + 3];
    if (a < 180) continue;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < 22 || lum > 235) continue;

    const sat = max === 0 ? 0 : (max - min) / max;
    const key = `${Math.floor(r / 32)}-${Math.floor(g / 32)}-${Math.floor(b / 32)}`;
    const weight = 1 + sat * 1.8;

    const cur = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0, weight: 0 };
    cur.count += 1;
    cur.r += r * weight;
    cur.g += g * weight;
    cur.b += b * weight;
    cur.weight += weight;
    buckets.set(key, cur);
  }

  let best: { count: number; r: number; g: number; b: number; weight: number } | null = null;
  for (const entry of buckets.values()) {
    if (!best || entry.weight > best.weight) {
      best = entry;
    }
  }

  if (!best || best.weight === 0) return DEFAULT_POSTER_TINT;

  let r = best.r / best.weight;
  let g = best.g / best.weight;
  let b = best.b / best.weight;

  // Deepen overly bright colors slightly so white/cream typography always reads clearly
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum > 128) {
    const scale = 104 / lum;
    r *= scale;
    g *= scale;
    b *= scale;
  }

  return rgbToHex(r, g, b);
}

export async function extractDominantColorFromImage(dataUrl: string): Promise<string> {
  if (!dataUrl || typeof document === 'undefined') return DEFAULT_POSTER_TINT;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(DEFAULT_POSTER_TINT);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        resolve(sampleDominantTint(imageData.data));
      } catch {
        resolve(DEFAULT_POSTER_TINT);
      }
    };
    img.onerror = () => resolve(DEFAULT_POSTER_TINT);
    img.src = dataUrl;
  });
}

export function readableInkFor(hex: string): '#FAF7F2' | '#1C1917' {
  const rgb = parseHex(hex);
  if (!rgb) return '#FAF7F2';
  const [r, g, b] = rgb;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.58 ? '#1C1917' : '#FAF7F2';
}

export function darkenHex(hex: string, factor = 0.72): string {
  const rgb = parseHex(hex);
  if (!rgb) return DEFAULT_POSTER_TINT;
  return rgbToHex(rgb[0] * factor, rgb[1] * factor, rgb[2] * factor);
}

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHex(hex) ?? [74, 37, 53];
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}
