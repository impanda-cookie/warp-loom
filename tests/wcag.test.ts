import { describe, it, expect } from 'vitest';
import { contrastRatio, verdict } from '../src/lib/wcag';

describe('wcag contrast', () => {
  it('Solarized Light fg/bg → ~4.13 AA-large', () => {
    const r = contrastRatio('#fdf6e3', '#657b83');
    expect(r).toBeCloseTo(4.13, 1);  // ±0.05
    expect(verdict(r)).toBe('AA-large');
  });

  it('pure black/white → 21.00 AAA', () => {
    const r = contrastRatio('#000000', '#ffffff');
    expect(r).toBeCloseTo(21.00, 1);
    expect(verdict(r)).toBe('AAA');
  });

  it('identical colors → 1.00 FAIL', () => {
    const r = contrastRatio('#aaaaaa', '#aaaaaa');
    expect(r).toBeCloseTo(1.00, 2);
    expect(verdict(r)).toBe('FAIL');
  });

  it('#777 vs #fff → 4.48 AA-large', () => {
    const r = contrastRatio('#777777', '#ffffff');
    expect(r).toBeCloseTo(4.48, 1);
    expect(verdict(r)).toBe('AA-large');
  });
});
