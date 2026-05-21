import type { Hex } from './types';

/**
 * WCAG 2.2 §1.4.3 contrast ratio utilities.
 * Port of tools/wcag-contrast.py — formulas are strictly identical.
 */

/** Parse a #RRGGBB hex string into an [R, G, B] triple (0-255). */
export function hexToRgb(hex: Hex): [number, number, number] {
  const h = hex.replace(/^#/, '');
  if (h.length !== 6) {
    throw new Error(`expected #RRGGBB, got ${hex}`);
  }
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** Convert an 8-bit sRGB channel value (0-255) to linear light per WCAG 2.2. */
export function linearize(c8: number): number {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of an sRGB colour (WCAG 2.2 definition). */
export function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map(linearize) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.2 contrast ratio between two hex colours. Always ≥ 1. */
export function contrastRatio(hex1: Hex, hex2: Hex): number {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Classify a contrast ratio according to WCAG 2.2 §1.4.3 thresholds. */
export function verdict(ratio: number): 'AAA' | 'AA' | 'AA-large' | 'FAIL' {
  if (ratio >= 7.0) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3.0) return 'AA-large';
  return 'FAIL';
}
