import type { Hex } from './types';

export interface Oklab { L: number; a: number; b: number }  // L ∈ [0,1]

// ── sRGB ↔ linear ────────────────────────────────────────────────────────────

function linearize(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function delinearize(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

// ── Hex parsing / serialisation ───────────────────────────────────────────────

function hexToRgb(hex: Hex): [number, number, number] {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): Hex {
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const toHex = (v: number) =>
    Math.round(clamp(v) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}` as Hex;
}

// ── sRGB → OKLab ─────────────────────────────────────────────────────────────

export function hexToOklab(hex: Hex): Oklab {
  const [rs, gs, bs] = hexToRgb(hex);

  // sRGB → linear
  const r = linearize(rs);
  const g = linearize(gs);
  const b = linearize(bs);

  // linear sRGB → LMS  (matrix M1)
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  // LMS → LMS^(1/3) → OKLab  (matrix M2)
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L:  0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    a:  1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    b:  0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
  };
}

// ── OKLab → sRGB ─────────────────────────────────────────────────────────────

export function oklabToHex(lab: Oklab): Hex {
  const { L, a, b } = lab;

  // OKLab → LMS^(1/3)  (inverse of M2)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  // LMS^(1/3) → LMS  (cube)
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  // LMS → linear sRGB  (inverse of M1)
  const r =  4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bv = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  // linear → sRGB (delinearize + clamp)
  return rgbToHex(delinearize(r), delinearize(g), delinearize(bv));
}

// ── Lightness utilities ───────────────────────────────────────────────────────

/**
 * Flip lightness: L → 1 - L, preserving chrominance (a, b).
 */
export function flipLightness(hex: Hex): Hex {
  const lab = hexToOklab(hex);
  return oklabToHex({ L: 1 - lab.L, a: lab.a, b: lab.b });
}

/**
 * Shift lightness by `delta`, clamped to [0, 1].
 */
export function adjustLightness(hex: Hex, delta: number): Hex {
  const lab = hexToOklab(hex);
  return oklabToHex({ ...lab, L: Math.max(0, Math.min(1, lab.L + delta)) });
}
