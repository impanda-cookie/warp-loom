import { describe, it, expect } from 'vitest';
import { validateTheme, autoFix, deriveDark, normalizeTheme } from '../src/lib/palette';
import { SAGE_AND_INK_LIGHT } from '../src/lib/fixtures/sage-and-ink-light';
import { SAGE_AND_INK_DARK } from '../src/lib/fixtures/sage-and-ink-dark';

describe('validateTheme', () => {
  it('Sage & Ink light passes all', () => {
    const r = validateTheme(SAGE_AND_INK_LIGHT);
    expect(r.allPass).toBe(true);
    expect(r.fg.passes).toBe(true);
    expect(r.brightBlack.passes).toBe(true);
    expect(r.accent.passes).toBe(true);
    expect(r.overallVerdict).not.toBe('FAIL');
  });

  it('Sage & Ink dark passes all', () => {
    const r = validateTheme(SAGE_AND_INK_DARK);
    expect(r.allPass).toBe(true);
  });

  it('identical bg/fg fails', () => {
    const bad: any = {
      ...SAGE_AND_INK_LIGHT,
      foreground: SAGE_AND_INK_LIGHT.background,
    };
    const r = validateTheme(bad);
    expect(r.fg.passes).toBe(false);
    expect(r.overallVerdict).toBe('FAIL');
  });
});

describe('autoFix', () => {
  it('fixes low-contrast foreground to AA', () => {
    const bad: any = {
      ...SAGE_AND_INK_LIGHT,
      foreground: '#999999', // approx 2.85:1 on cream bg → fails AA
    };
    const before = validateTheme(bad);
    expect(before.fg.passes).toBe(false);

    const fixed = autoFix(bad, 'AA');
    const after = validateTheme(fixed);
    expect(after.fg.passes).toBe(true);
  });

  it('preserves passing colors', () => {
    const fixed = autoFix(SAGE_AND_INK_LIGHT, 'AA');
    expect(fixed.foreground).toBe(SAGE_AND_INK_LIGHT.foreground);
    expect(fixed.accent).toBe(SAGE_AND_INK_LIGHT.accent);
  });

  it('terminates within 25 iterations', () => {
    // extreme case: bg = fg → cannot fix, but must not loop
    const impossible: any = {
      ...SAGE_AND_INK_LIGHT,
      foreground: SAGE_AND_INK_LIGHT.background,
    };
    const start = Date.now();
    autoFix(impossible, 'AAA');
    expect(Date.now() - start).toBeLessThan(1000);
  });
});

describe('deriveDark', () => {
  it('flips lightness', () => {
    const dark = deriveDark(SAGE_AND_INK_LIGHT);
    expect(dark.details).toBe('darker');
    const bgLum = (h: string) => {
      const hex = h.replace('#', '');
      return (
        0.299 * parseInt(hex.slice(0, 2), 16) +
        0.587 * parseInt(hex.slice(2, 4), 16) +
        0.114 * parseInt(hex.slice(4, 6), 16)
      );
    };
    expect(bgLum(dark.background)).toBeLessThan(bgLum(SAGE_AND_INK_LIGHT.background));
  });

  it('derived dark passes WCAG AA', () => {
    const dark = deriveDark(SAGE_AND_INK_LIGHT);
    const r = validateTheme(dark);
    expect(r.fg.passes).toBe(true);
    expect(r.brightBlack.passes).toBe(true);
    expect(r.accent.passes).toBe(true);
  });
});

describe('normalizeTheme', () => {
  it('fills cursor from foreground', () => {
    const partial: any = {
      background: '#fff',
      foreground: '#000',
      accent: '#00f',
      terminal_colors: SAGE_AND_INK_LIGHT.terminal_colors,
    };
    const full = normalizeTheme(partial);
    expect(full.cursor).toBe('#000');
  });

  it('infers lighter details for light bg', () => {
    const partial: any = {
      background: '#fff',
      foreground: '#000',
      accent: '#00f',
      terminal_colors: SAGE_AND_INK_LIGHT.terminal_colors,
    };
    const full = normalizeTheme(partial);
    expect(full.details).toBe('lighter');
  });

  it('infers darker details for dark bg', () => {
    const partial: any = {
      background: '#000',
      foreground: '#fff',
      accent: '#00f',
      terminal_colors: SAGE_AND_INK_LIGHT.terminal_colors,
    };
    const full = normalizeTheme(partial);
    expect(full.details).toBe('darker');
  });

  it('throws on missing required fields', () => {
    expect(() => normalizeTheme({ background: '#fff' as any })).toThrow();
  });
});
