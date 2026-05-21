import yaml from 'js-yaml';
import type { Theme, AnsiColors } from './types';

const ANSI_KEYS = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const;

export function parseWarpYAML(text: string): Theme {
  let doc: any;
  try {
    // Use default schema — FAILSAFE_SCHEMA reads all scalars as strings including
    // quoted hex values which is fine, but causes issues if details field is unquoted.
    // Default schema handles both correctly.
    doc = yaml.load(text);
  } catch (e) {
    throw new Error(`invalid Warp theme YAML: ${(e as Error).message}`);
  }

  if (typeof doc !== 'object' || doc === null) {
    throw new Error('invalid Warp theme YAML: not an object');
  }

  // Required fields
  for (const key of ['background', 'foreground', 'accent', 'terminal_colors']) {
    if (!(key in doc)) {
      throw new Error(`invalid Warp theme YAML: missing ${key}`);
    }
  }

  const tc = doc.terminal_colors;
  if (!tc || typeof tc !== 'object') {
    throw new Error('invalid Warp theme YAML: terminal_colors must be an object');
  }
  if (!tc.normal || !tc.bright) {
    throw new Error('invalid Warp theme YAML: terminal_colors must have normal and bright');
  }

  // 8-color sanity check
  for (const variant of ['normal', 'bright'] as const) {
    for (const c of ANSI_KEYS) {
      if (!tc[variant][c]) {
        throw new Error(`invalid Warp theme YAML: terminal_colors.${variant}.${c} missing`);
      }
    }
  }

  const theme: Theme = {
    name: typeof doc.name === 'string' ? doc.name : undefined,
    background: doc.background,
    foreground: doc.foreground,
    accent: doc.accent,
    cursor: doc.cursor ?? doc.foreground,
    details: doc.details ?? inferDetails(doc.background, doc.foreground),
    terminal_colors: {
      normal: pickAnsi(tc.normal),
      bright: pickAnsi(tc.bright),
    },
    _source: { kind: 'imported' },
  };

  return theme;
}

function pickAnsi(obj: any): AnsiColors {
  return {
    black:   obj.black,
    red:     obj.red,
    green:   obj.green,
    yellow:  obj.yellow,
    blue:    obj.blue,
    magenta: obj.magenta,
    cyan:    obj.cyan,
    white:   obj.white,
  };
}

function inferDetails(bg: string, fg: string): 'lighter' | 'darker' {
  const lum = (h: string): number => {
    const hex = h.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };
  return lum(bg) > lum(fg) ? 'lighter' : 'darker';
}
