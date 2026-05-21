// Hex color string, e.g. "#1a2b3c"
export type Hex = `#${string}`;

// ANSI 8 colors (used for both normal and bright variants)
export interface AnsiColors {
  black: Hex;
  red: Hex;
  green: Hex;
  yellow: Hex;
  blue: Hex;
  magenta: Hex;
  cyan: Hex;
  white: Hex;
}

// A Warp theme. Matches the YAML schema we reverse-engineered from
// /Applications/Warp.app/Contents/MacOS/stable binary.
// Optional fields per actual official themes (e.g. argonaut.yaml has no cursor):
//   cursor falls back to foreground
//   name falls back to fixture id / filename stem
//   details inferred from background lightness if missing
export interface Theme {
  name?: string;
  background: Hex;
  foreground: Hex;
  accent: Hex;
  cursor?: Hex;
  details?: 'lighter' | 'darker';
  terminal_colors: {
    normal: AnsiColors;
    bright: AnsiColors;
  };
  // Editor-internal metadata; NOT written to downloaded YAML
  _source?: {
    kind: 'official' | 'imported' | 'manual' | 'fixture';
    id?: string;
    url?: string;
  };
}

// One contrast check between two colors
export interface ContrastCheck {
  pair: [Hex, Hex];
  ratio: number;
  verdict: 'AAA' | 'AA' | 'AA-large' | 'FAIL';
  required: 'AAA' | 'AA';
  passes: boolean;
}

// Full WCAG report for a Theme
export interface WcagReport {
  fg: ContrastCheck;
  brightBlack: ContrastCheck;
  accent: ContrastCheck;
  normal: Record<keyof AnsiColors, ContrastCheck>;
  bright: Record<keyof AnsiColors, ContrastCheck>;
  allPass: boolean;
  overallVerdict: 'AAA' | 'AA' | 'AA-mixed' | 'FAIL';
}

// Official theme bundled at build time, with WCAG report pre-computed
export interface OfficialTheme extends Theme {
  _source: { kind: 'official'; id: string };
  _precomputedReport: WcagReport;
}
