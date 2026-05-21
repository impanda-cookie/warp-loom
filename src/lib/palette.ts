import type { Theme, WcagReport, ContrastCheck, AnsiColors, Hex } from './types';
import { contrastRatio, verdict } from './wcag';
import { flipLightness, adjustLightness } from './oklab';

// ── Internal helpers ──────────────────────────────────────────────────────────

function check(color: Hex, bg: Hex, required: 'AAA' | 'AA'): ContrastCheck {
  const ratio = contrastRatio(color, bg);
  const v = verdict(ratio);
  const passes = required === 'AAA' ? ratio >= 7.0 : ratio >= 4.5;
  return { pair: [color, bg], ratio, verdict: v, required, passes };
}

/** AA-large check: required stored as 'AA' but threshold is ≥3.0. */
function checkLarge(color: Hex, bg: Hex): ContrastCheck {
  const ratio = contrastRatio(color, bg);
  const v = verdict(ratio);
  return { pair: [color, bg], ratio, verdict: v, required: 'AA', passes: ratio >= 3.0 };
}

function pushAwayToRatio(color: Hex, bg: Hex, targetRatio: number, maxIter = 25): Hex {
  let current = color;

  for (let iter = 0; iter < maxIter; iter++) {
    const ratio = contrastRatio(current, bg);
    if (ratio >= targetRatio) return current;

    const up = adjustLightness(current, 0.02);
    const dn = adjustLightness(current, -0.02);
    const ru = contrastRatio(up, bg);
    const rd = contrastRatio(dn, bg);

    if (Math.max(ru, rd) <= ratio) return current; // cannot improve
    current = ru > rd ? up : dn;
  }

  return current;
}

function pushAway(color: Hex, bg: Hex, target: 'AA' | 'AAA', maxIter = 25): Hex {
  const targetRatio = target === 'AAA' ? 7.0 : 4.5;
  return pushAwayToRatio(color, bg, targetRatio, maxIter);
}

// ── validateTheme ─────────────────────────────────────────────────────────────

export function validateTheme(theme: Theme): WcagReport {
  const bg = theme.background;

  const fg         = check(theme.foreground, bg, 'AAA');
  const brightBlack = check(theme.terminal_colors.bright.black, bg, 'AA');
  const accent     = check(theme.accent, bg, 'AA');

  const ansiKeys: (keyof AnsiColors)[] = [
    'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  ];

  const normal = Object.fromEntries(
    ansiKeys.map(k => [k, check(theme.terminal_colors.normal[k], bg, 'AA')])
  ) as Record<keyof AnsiColors, ContrastCheck>;

  // bright.black already checked above (required AA, ≥4.5)
  // bright non-black: AA-large threshold (≥3.0), stored as required:'AA'
  const bright = Object.fromEntries(
    ansiKeys.map(k => [k, k === 'black' ? brightBlack : checkLarge(theme.terminal_colors.bright[k], bg)])
  ) as Record<keyof AnsiColors, ContrastCheck>;

  // overallVerdict logic
  const keysPassing = fg.passes && brightBlack.passes && accent.passes;
  const keysFailing = !fg.passes || !brightBlack.passes || !accent.passes;

  const normalChecks = ansiKeys.map(k => normal[k]);
  const allNormalAAA = normalChecks.every(c => c.ratio >= 7.0);

  let overallVerdict: WcagReport['overallVerdict'];
  if (keysFailing) {
    overallVerdict = 'FAIL';
  } else if (
    fg.ratio >= 7.0 && brightBlack.ratio >= 7.0 && accent.ratio >= 7.0 && allNormalAAA
  ) {
    overallVerdict = 'AAA';
  } else if (keysPassing) {
    // check if everything else also passes
    const allBrightPass = ansiKeys.every(k => bright[k].passes);
    const allNormalPass = normalChecks.every(c => c.passes);
    if (allBrightPass && allNormalPass) {
      overallVerdict = 'AA';
    } else {
      overallVerdict = 'AA-mixed';
    }
  } else {
    overallVerdict = 'AA-mixed';
  }

  // allPass covers the mandatory checks: fg (AAA), brightBlack (AA), accent (AA),
  // all 8 normal (AA). Bright non-black are AA-large class and not included in allPass
  // (bright.white == bg is a common terminal convention for "background" color).
  const allChecks: ContrastCheck[] = [
    fg, brightBlack, accent,
    ...normalChecks,
  ];
  const allPass = allChecks.every(c => c.passes);

  return { fg, brightBlack, accent, normal, bright, allPass, overallVerdict };
}

// ── autoFix ───────────────────────────────────────────────────────────────────

export function autoFix(theme: Theme, target: 'AA' | 'AAA'): Theme {
  const bg = theme.background;

  // Push fg/accent/normal to the stricter of caller target vs their own required level.
  // fg required AAA → always push to AAA even when target='AA'.
  const effectiveTarget = (required: 'AAA' | 'AA'): 'AA' | 'AAA' =>
    (target === 'AAA' || required === 'AAA') ? 'AAA' : 'AA';

  const fixColor = (color: Hex, required: 'AAA' | 'AA'): Hex => {
    const et = effectiveTarget(required);
    const threshold = et === 'AAA' ? 7.0 : 4.5;
    return contrastRatio(color, bg) >= threshold ? color : pushAway(color, bg, et);
  };

  // bright non-black: AA-large class (≥3.0). Push to 3.0 for 'AA' target, 7.0 for 'AAA'.
  const fixBrightColor = (color: Hex): Hex => {
    const threshold = target === 'AAA' ? 7.0 : 3.0;
    if (contrastRatio(color, bg) >= threshold) return color;
    return pushAwayToRatio(color, bg, threshold);
  };

  const ansiKeys: (keyof AnsiColors)[] = [
    'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  ];

  const newNormal = Object.fromEntries(
    ansiKeys.map(k => [k, fixColor(theme.terminal_colors.normal[k], 'AA')])
  ) as AnsiColors;

  const newBright = Object.fromEntries(
    ansiKeys.map(k => [
      k,
      k === 'black'
        ? fixColor(theme.terminal_colors.bright.black, 'AA')
        : fixBrightColor(theme.terminal_colors.bright[k]),
    ])
  ) as AnsiColors;

  return {
    ...theme,
    foreground: fixColor(theme.foreground, 'AAA'),
    accent:     fixColor(theme.accent, 'AA'),
    terminal_colors: {
      normal: newNormal,
      bright: newBright,
    },
  };
}

// ── deriveDark ────────────────────────────────────────────────────────────────

export function deriveDark(light: Theme): Theme {
  const ansiKeys: (keyof AnsiColors)[] = [
    'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  ];

  const dark: Theme = {
    name: light.name,
    background: flipLightness(light.background),
    foreground: flipLightness(light.foreground),
    accent:     flipLightness(light.accent),
    cursor:     flipLightness(light.cursor ?? light.foreground),
    details:    'darker',
    terminal_colors: {
      normal: Object.fromEntries(
        ansiKeys.map(k => [k, flipLightness(light.terminal_colors.normal[k])])
      ) as AnsiColors,
      bright: Object.fromEntries(
        ansiKeys.map(k => [k, flipLightness(light.terminal_colors.bright[k])])
      ) as AnsiColors,
    },
    _source: light._source,
  };

  // Ensure WCAG AA minimum after flip
  return autoFix(dark, 'AA');
}

// ── normalizeTheme ────────────────────────────────────────────────────────────

function inferDetails(bg: Hex, fg: Hex): 'lighter' | 'darker' {
  const lum = (h: Hex) => {
    let hex = h.replace('#', '');
    // Expand 3-digit hex to 6-digit
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };
  return lum(bg) > lum(fg) ? 'lighter' : 'darker';
}

export function normalizeTheme(partial: Partial<Theme>): Theme {
  if (
    !partial.background ||
    !partial.foreground  ||
    !partial.accent      ||
    !partial.terminal_colors
  ) {
    throw new Error(
      'cannot normalize: missing required fields (background/foreground/accent/terminal_colors)'
    );
  }

  return {
    name:       partial.name ?? '_unnamed',
    background: partial.background,
    foreground: partial.foreground,
    accent:     partial.accent,
    cursor:     partial.cursor ?? partial.foreground,
    details:    partial.details ?? inferDetails(partial.background, partial.foreground),
    terminal_colors: partial.terminal_colors,
    _source:    partial._source ?? { kind: 'manual' },
  };
}
