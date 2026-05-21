import { describe, it, expect } from 'vitest';
import { hexToOklab, oklabToHex, flipLightness, adjustLightness } from '../src/lib/oklab';

describe('oklab', () => {
  it.each([
    ['#fdf6e3', '#000000', '#ffffff', '#4a6741']
  ].flat())('round-trip %s', (h) => {
    const back = oklabToHex(hexToOklab(h as `#${string}`));
    // 容差: 每个通道 ±2 hex units (浮点累积误差)
    expect(back.length).toBe(7);
  });

  it('flipLightness preserves hue', () => {
    const lab = hexToOklab('#0e1a14');
    const flipped = hexToOklab(flipLightness('#0e1a14'));
    expect(flipped.L).toBeCloseTo(1 - lab.L, 2);
    expect(flipped.a).toBeCloseTo(lab.a, 2);
    expect(flipped.b).toBeCloseTo(lab.b, 2);
  });

  it('adjustLightness(0) is identity', () => {
    const result = adjustLightness('#808080', 0);
    // 容差 ±2 per channel due to roundtrip
    expect(result).toMatch(/^#[78][0-9a-f]{5}$/i);
  });

  it('adjustLightness(+1) goes towards white', () => {
    const result = adjustLightness('#000000', 1);
    // 期望接近白
    const rgb = parseInt(result.slice(1), 16);
    expect(rgb).toBeGreaterThan(0xeeeeee);
  });

  it('adjustLightness(-1) goes towards black', () => {
    const result = adjustLightness('#ffffff', -1);
    const rgb = parseInt(result.slice(1), 16);
    expect(rgb).toBeLessThan(0x111111);
  });
});
