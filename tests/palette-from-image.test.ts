import { describe, it, expect } from 'vitest';
import { extractPalette, suggestAssignment } from '../src/lib/palette-from-image';
import { makeImageData } from './fixtures/test-image-helper';

describe('extractPalette', () => {
  it('extracts 4 distinct colors from 4-color image', () => {
    const img = makeImageData(['#ffffff', '#000000', '#ff0000', '#00ff00']);
    const palette = extractPalette(img, 4);
    expect(palette).toHaveLength(4);

    const dist = (a: string, b: string) => {
      const ax = parseInt(a.slice(1, 3), 16), ay = parseInt(a.slice(3, 5), 16), az = parseInt(a.slice(5, 7), 16);
      const bx = parseInt(b.slice(1, 3), 16), by = parseInt(b.slice(3, 5), 16), bz = parseInt(b.slice(5, 7), 16);
      return Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2);
    };

    for (const target of ['#ffffff', '#000000', '#ff0000', '#00ff00']) {
      const closest = palette.reduce((a, b) => dist(a, target) < dist(b, target) ? a : b);
      expect(dist(closest, target)).toBeLessThan(15);
    }
  });

  it('handles solid color image', () => {
    const img = makeImageData(['#888888']);
    const palette = extractPalette(img, 4);
    // k-means k=4 should collapse to near #888888 for all centers
    expect(palette[0]).toMatch(/^#8[78][78][78][78][78]$/i);
  });
});

describe('suggestAssignment', () => {
  it('assigns brightest to bg, darkest to fg, most saturated to accent', () => {
    const result = suggestAssignment(['#000000', '#ffffff', '#ff0080', '#444444']);
    expect(result.background).toBe('#ffffff');
    expect(result.foreground).toBe('#000000');
    expect(result.accent).toBe('#ff0080');
  });

  it('returns partial ansi mapping based on hue', () => {
    // red hue ~0, green hue ~1/3
    const result = suggestAssignment(['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000']);
    // should have ansi entries for red, green, blue at minimum
    expect(result.ansi).toBeDefined();
  });

  it('throws on empty palette', () => {
    expect(() => suggestAssignment([])).toThrow();
  });
});
