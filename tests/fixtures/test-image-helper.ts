import type { Hex } from '../../src/lib/types';

// Polyfill ImageData for environments (e.g. vitest node runner) that don't have it
if (typeof ImageData === 'undefined') {
  (globalThis as any).ImageData = class {
    constructor(
      public data: Uint8ClampedArray,
      public width: number,
      public height: number,
    ) {}
  };
}

export function makeImageData(colors: Hex[], width = 100, height = 100): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  const sectionH = Math.floor(height / colors.length);
  for (let y = 0; y < height; y++) {
    const idx = Math.min(Math.floor(y / sectionH), colors.length - 1);
    const c = colors[idx];
    const hex = c.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  }
  return new ImageData(data, width, height);
}
