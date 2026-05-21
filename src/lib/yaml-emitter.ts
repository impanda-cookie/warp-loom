import type { Theme, WcagReport } from './types';

export interface EmitOptions {
  withContrastComments?: boolean;
  contrastReport?: WcagReport;
}

const ANSI_ORDER = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const;

function q(hex: string): string {
  return `"${hex}"`;
}

function pad(label: string, width: number): string {
  return label.padEnd(width, ' ');
}

export function toWarpYAML(theme: Theme, opts?: EmitOptions): string {
  const lines: string[] = [];

  // Optional header comments
  if (opts?.withContrastComments && theme.name) {
    lines.push(`# Candidate: ${theme.name}`);
  }

  if (opts?.withContrastComments && opts.contrastReport) {
    const r = opts.contrastReport;
    lines.push('# WCAG contrast ratios:');

    const addCheck = (label: string, ratio: number, verdict: string) => {
      lines.push(`#   ${pad(label, 16)} ${verdict}  ${ratio.toFixed(2)}`);
    };

    addCheck('foreground', r.fg.ratio, r.fg.verdict);
    addCheck('brightBlack', r.brightBlack.ratio, r.brightBlack.verdict);
    addCheck('accent', r.accent.ratio, r.accent.verdict);
    for (const color of ANSI_ORDER) {
      addCheck(`normal.${color}`, r.normal[color].ratio, r.normal[color].verdict);
    }
    for (const color of ANSI_ORDER) {
      addCheck(`bright.${color}`, r.bright[color].ratio, r.bright[color].verdict);
    }
  }

  // Fixed field order: name → background → foreground → accent → cursor → details → terminal_colors
  if (theme.name !== undefined) {
    lines.push(`name: ${theme.name}`);
  }
  lines.push(`background: ${q(theme.background)}`);
  lines.push(`foreground: ${q(theme.foreground)}`);
  lines.push(`accent: ${q(theme.accent)}`);
  if (theme.cursor !== undefined) {
    lines.push(`cursor: ${q(theme.cursor)}`);
  }
  if (theme.details !== undefined) {
    lines.push(`details: ${theme.details}`);
  }

  lines.push('');
  lines.push('terminal_colors:');

  // normal first, then bright; each variant: 8 colors in alpha order
  for (const variant of ['normal', 'bright'] as const) {
    lines.push(`  ${variant}:`);
    const colors = theme.terminal_colors[variant];
    // Determine max label width for alignment (include colon in label)
    const maxLen = Math.max(...ANSI_ORDER.map(c => c.length)) + 1; // +1 for ':'
    for (const color of ANSI_ORDER) {
      const label = (color + ':').padEnd(maxLen, ' ');
      lines.push(`    ${label}   ${q(colors[color])}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}
