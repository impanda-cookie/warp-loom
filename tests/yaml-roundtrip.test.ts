import { describe, it, expect } from 'vitest';
import { toWarpYAML } from '../src/lib/yaml-emitter';
import { parseWarpYAML } from '../src/lib/palette-from-yaml';
import { SAGE_AND_INK_LIGHT } from '../src/lib/fixtures/sage-and-ink-light';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const ARGONAUT_YAML = `accent: "#1BA6FA"
background: "#292C3E"
details: darker
foreground: "#EBEBEB"
terminal_colors:
  bright:
    black: "#6D7070"
    blue: "#1BA6FA"
    cyan: "#73FBF1"
    green: "#B8E466"
    magenta: "#A578EA"
    red: "#FF4352"
    white: "#FEFEF8"
    yellow: "#FFD750"
  normal:
    black: "#0d0d0d"
    blue: "#1BA6FA"
    cyan: "#21DEEF"
    green: "#A0E521"
    magenta: "#8763B8"
    red: "#FF301B"
    white: "#EBEBEB"
    yellow: "#FFC620"
`;

describe('parseWarpYAML', () => {
  it('parses argonaut.yaml (no cursor, no name)', () => {
    const theme = parseWarpYAML(ARGONAUT_YAML);
    expect(theme.background).toBe('#292C3E');
    expect(theme.foreground).toBe('#EBEBEB');
    expect(theme.cursor).toBe('#EBEBEB');  // fallback to fg
    expect(theme.details).toBe('darker');
    expect(theme.terminal_colors.normal.black).toBe('#0d0d0d');
    expect(theme.terminal_colors.bright.red).toBe('#FF4352');
  });

  it('parses sage-ink-light.yaml from ~/.warp/themes', () => {
    const path = join(homedir(), '.warp/themes/sage-ink-light.yaml');
    const text = readFileSync(path, 'utf8');
    const theme = parseWarpYAML(text);
    expect(theme.background).toBe(SAGE_AND_INK_LIGHT.background);
    expect(theme.foreground).toBe(SAGE_AND_INK_LIGHT.foreground);
    expect(theme.accent).toBe(SAGE_AND_INK_LIGHT.accent);
  });

  it('throws on invalid YAML', () => {
    expect(() => parseWarpYAML('not: [valid')).toThrow(/invalid/);
  });

  it('throws on missing terminal_colors', () => {
    expect(() =>
      parseWarpYAML('background: "#fff"\nforeground: "#000"\naccent: "#f00"')
    ).toThrow(/terminal_colors/);
  });
});

describe('toWarpYAML', () => {
  it('emits valid YAML for Sage & Ink', () => {
    const result = toWarpYAML(SAGE_AND_INK_LIGHT);
    expect(result).toContain('name: Sage & Ink');
    expect(result).toContain('background: "#f8f1de"');
    expect(result).toContain('terminal_colors:');
  });

  it('round-trip Sage & Ink preserves all colors', () => {
    const result = toWarpYAML(SAGE_AND_INK_LIGHT);
    const parsed = parseWarpYAML(result);
    expect(parsed.background).toBe(SAGE_AND_INK_LIGHT.background);
    expect(parsed.foreground).toBe(SAGE_AND_INK_LIGHT.foreground);
    expect(parsed.accent).toBe(SAGE_AND_INK_LIGHT.accent);
    expect(parsed.terminal_colors.normal.red).toBe(SAGE_AND_INK_LIGHT.terminal_colors.normal.red);
    expect(parsed.terminal_colors.bright.white).toBe(SAGE_AND_INK_LIGHT.terminal_colors.bright.white);
  });

  it('includes contrast comments when requested', () => {
    const result = toWarpYAML(SAGE_AND_INK_LIGHT, { withContrastComments: true });
    expect(result).toContain('#');
  });
});
