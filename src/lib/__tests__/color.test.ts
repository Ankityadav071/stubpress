import { describe, it, expect } from 'vitest';
import {
  DEFAULT_POSTER_TINT,
  sampleDominantTint,
  readableInkFor,
  darkenHex,
  hexToRgba,
} from '../color';

describe('color utilities', () => {
  it('samples a rich burgundy/plum tint from dominant plum pixels', () => {
    const pixels = new Uint8ClampedArray([
      110, 42, 68, 255,
      105, 40, 64, 255,
      118, 48, 72, 255,
      102, 38, 60, 255,
    ]);
    const hex = sampleDominantTint(pixels);
    expect(hex).toMatch(/^#[0-9a-f]{6}$/i);
    expect(hex.toLowerCase()).not.toBe('#ffffff');
    expect(hex.toLowerCase()).not.toBe('#000000');
  });

  it('falls back to DEFAULT_POSTER_TINT for pure white, pure black, or transparent pixels', () => {
    const white = new Uint8ClampedArray([255, 255, 255, 255, 252, 252, 252, 255]);
    const black = new Uint8ClampedArray([2, 2, 2, 255, 0, 0, 0, 255]);
    const clear = new Uint8ClampedArray([100, 50, 80, 0, 120, 40, 60, 0]);
    expect(sampleDominantTint(white)).toBe(DEFAULT_POSTER_TINT);
    expect(sampleDominantTint(black)).toBe(DEFAULT_POSTER_TINT);
    expect(sampleDominantTint(clear)).toBe(DEFAULT_POSTER_TINT);
  });

  it('picks readable ink contrast for dark and light backgrounds', () => {
    expect(readableInkFor('#1C1917')).toBe('#FAF7F2');
    expect(readableInkFor('#F4F1EA')).toBe('#1C1917');
  });

  it('converts and darkens hex colors cleanly', () => {
    expect(hexToRgba('#4A2535', 0.5)).toBe('rgba(74, 37, 53, 0.5)');
    expect(darkenHex('#804060', 0.5)).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
