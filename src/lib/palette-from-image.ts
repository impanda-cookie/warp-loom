import type { Hex, AnsiColors } from './types';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function rgbToHex(r: number, g: number, b: number): Hex {
  const h = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}` as Hex;
}

function hexToRgb(hex: Hex): [number, number, number] {
  const s = hex.replace('#', '');
  return [
    parseInt(s.substring(0, 2), 16),
    parseInt(s.substring(2, 4), 16),
    parseInt(s.substring(4, 6), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l]; // all in [0, 1]
}

function perceptualLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function sqDist(
  r1: number, g1: number, b1: number,
  r2: number, g2: number, b2: number,
): number {
  return (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2;
}

// ---------------------------------------------------------------------------
// extractPalette — k-means in RGB space
// ---------------------------------------------------------------------------

export function extractPalette(imageData: ImageData, k = 8): Hex[] {
  const { data, width, height } = imageData;
  const totalPixels = width * height;

  // Sample every 8th pixel to reduce volume
  const pixels: Array<[number, number, number]> = [];
  for (let i = 0; i < totalPixels; i += 8) {
    const offset = i * 4;
    const a = data[offset + 3];
    if (a < 128) continue; // skip transparent
    pixels.push([data[offset], data[offset + 1], data[offset + 2]]);
  }

  if (pixels.length === 0) {
    // Degenerate: fully transparent image
    return Array.from({ length: k }, () => '#000000' as Hex);
  }

  // Clamp k to available pixels
  const actualK = Math.min(k, pixels.length);

  // ---------------------------------------------------------------------------
  // Initialisation: k-means++ style (deterministic seed based on pixel count)
  // First center = pixel at midpoint; each subsequent center = pixel with
  // maximum minimum-distance to already-chosen centers.
  // ---------------------------------------------------------------------------
  const centers: Array<[number, number, number]> = [];
  centers.push([...pixels[Math.floor(pixels.length / 2)]] as [number, number, number]);

  for (let ci = 1; ci < actualK; ci++) {
    let bestIdx = 0;
    let bestMinDist = -1;
    for (let p = 0; p < pixels.length; p++) {
      const [pr, pg, pb] = pixels[p];
      let minDist = Infinity;
      for (const [cr, cg, cb] of centers) {
        const d = sqDist(pr, pg, pb, cr, cg, cb);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestIdx = p;
      }
    }
    centers.push([...pixels[bestIdx]] as [number, number, number]);
  }

  const assignments = new Int32Array(pixels.length);
  const clusterSizes = new Int32Array(actualK);

  // ---------------------------------------------------------------------------
  // Iteration
  // ---------------------------------------------------------------------------
  for (let iter = 0; iter < 50; iter++) {
    // Assign each pixel to nearest center
    for (let p = 0; p < pixels.length; p++) {
      const [pr, pg, pb] = pixels[p];
      let bestCluster = 0;
      let bestDist = Infinity;
      for (let c = 0; c < actualK; c++) {
        const [cr, cg, cb] = centers[c];
        const d = sqDist(pr, pg, pb, cr, cg, cb);
        if (d < bestDist) { bestDist = d; bestCluster = c; }
      }
      assignments[p] = bestCluster;
    }

    // Recompute centers
    const sums = Array.from({ length: actualK }, () => [0, 0, 0] as [number, number, number]);
    clusterSizes.fill(0);

    for (let p = 0; p < pixels.length; p++) {
      const c = assignments[p];
      const [pr, pg, pb] = pixels[p];
      sums[c][0] += pr;
      sums[c][1] += pg;
      sums[c][2] += pb;
      clusterSizes[c]++;
    }

    let maxShift = 0;
    for (let c = 0; c < actualK; c++) {
      const size = clusterSizes[c];
      if (size === 0) {
        // Empty cluster — reassign to a random pixel to recover
        const [r, g, b] = pixels[Math.floor(Math.random() * pixels.length)];
        maxShift = Math.max(maxShift, sqDist(r, g, b, centers[c][0], centers[c][1], centers[c][2]));
        centers[c] = [r, g, b];
      } else {
        const nr = sums[c][0] / size;
        const ng = sums[c][1] / size;
        const nb = sums[c][2] / size;
        const shift = sqDist(nr, ng, nb, centers[c][0], centers[c][1], centers[c][2]);
        maxShift = Math.max(maxShift, shift);
        centers[c] = [nr, ng, nb];
      }
    }

    // Convergence: all centers moved less than 1 unit (sqrt(1) = 1, so sqDist < 1)
    if (maxShift < 1) break;
  }

  // Sort by cluster size descending (largest cluster first)
  const indexed = centers.map((c, i) => ({ c, size: clusterSizes[i] }));
  indexed.sort((a, b) => b.size - a.size);

  return indexed.map(({ c: [r, g, b] }) => rgbToHex(r, g, b));
}

// ---------------------------------------------------------------------------
// suggestAssignment — map palette to ANSI roles
// ---------------------------------------------------------------------------

export interface AssignmentSuggestion {
  background: Hex;
  foreground: Hex;
  accent: Hex;
  ansi: Partial<AnsiColors>;
}

/** Hue [0,1] → ANSI color name (excluding black/white) */
function hueToAnsi(h: number): keyof Omit<AnsiColors, 'black' | 'white'> | null {
  if (h >= 11 / 12 || h < 1 / 12) return 'red';
  if (h < 3 / 12) return 'yellow';
  if (h < 5 / 12) return 'green';
  if (h < 7 / 12) return 'cyan';
  if (h < 9 / 12) return 'blue';
  if (h < 11 / 12) return 'magenta';
  return null;
}

export function suggestAssignment(palette: Hex[]): AssignmentSuggestion {
  if (palette.length === 0) {
    throw new Error('suggestAssignment: palette must not be empty');
  }

  // Convert to [hex, r, g, b, luminance, saturation, hue] tuples
  const entries = palette.map((hex) => {
    const [r, g, b] = hexToRgb(hex);
    const lum = perceptualLuminance(r, g, b);
    const [hue, sat] = rgbToHsl(r, g, b);
    return { hex, r, g, b, lum, sat, hue };
  });

  // Background: highest luminance
  const bg = entries.reduce((a, b) => (a.lum > b.lum ? a : b));
  // Foreground: lowest luminance
  const fg = entries.reduce((a, b) => (a.lum < b.lum ? a : b));

  // Exclude bg and fg from remaining pool
  const remaining = entries.filter((e) => e.hex !== bg.hex && e.hex !== fg.hex);

  // Accent: highest saturation among remaining
  let accent: (typeof entries)[0] | undefined;
  if (remaining.length > 0) {
    accent = remaining.reduce((a, b) => (a.sat > b.sat ? a : b));
  } else {
    // Palette has only 1–2 colors; fall back to a default
    accent = bg;
  }

  // ANSI assignment: remaining after removing accent, assign by hue
  const ansiPool = remaining.filter((e) => e.hex !== accent!.hex);
  const ansi: Partial<AnsiColors> = {};

  for (const entry of ansiPool) {
    const role = hueToAnsi(entry.hue);
    if (role === null) continue;
    // Only assign if slot is empty or this entry is more saturated
    const existing = ansi[role];
    if (!existing) {
      ansi[role] = entry.hex;
    } else {
      // Pick the more saturated one
      const [, existSat] = hexToRgb(existing).map((v, i) => i);
      const [, , existSatVal] = rgbToHsl(...(hexToRgb(existing) as [number, number, number]));
      if (entry.sat > existSatVal) {
        ansi[role] = entry.hex;
      }
    }
  }

  return {
    background: bg.hex,
    foreground: fg.hex,
    accent: accent.hex,
    ansi,
  };
}
