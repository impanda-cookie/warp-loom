import type { Theme, Hex } from './types';

export interface Span {
  text: string;
  color?: Hex;
  bold?: boolean;
  dim?: boolean;
}

export type Line = Span[];

export type Scenario = 'shell' | 'claude-code' | 'git-diff';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function span(text: string, opts?: { color?: Hex; bold?: boolean; dim?: boolean }): Span {
  const s: Span = { text };
  if (opts?.color !== undefined) s.color = opts.color;
  if (opts?.bold !== undefined) s.bold = opts.bold;
  if (opts?.dim !== undefined) s.dim = opts.dim;
  return s;
}

// ---------------------------------------------------------------------------
// Scenario: shell (7 lines)
// ---------------------------------------------------------------------------
//
// Line 1: $ ls --color
// Line 2: Documents  Downloads  Pictures
// Line 3: notes.md   secrets.gpg
// Line 4: $ git status
// Line 5: On branch main
// Line 6: Your branch is up to date with 'origin/main'.
// Line 7: nothing to commit, working tree clean

function renderShell(theme: Theme): Line[] {
  const accent = theme.accent;
  const fg = theme.foreground;
  const blue = theme.terminal_colors.normal.blue;
  const green = theme.terminal_colors.normal.green;

  return [
    // Line 1: prompt + command
    [
      span('$ ', { color: accent }),
      span('ls --color', { color: fg }),
    ],
    // Line 2: directories (normal.blue)
    [
      span('Documents  Downloads  Pictures', { color: blue }),
    ],
    // Line 3: files (foreground)
    [
      span('notes.md   secrets.gpg', { color: fg }),
    ],
    // Line 4: prompt + command
    [
      span('$ ', { color: accent }),
      span('git status', { color: fg }),
    ],
    // Line 5
    [
      span('On branch main', { color: fg }),
    ],
    // Line 6
    [
      span("Your branch is up to date with 'origin/main'.", { color: fg }),
    ],
    // Line 7
    [
      span('nothing to commit, working tree clean', { color: green }),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Scenario: claude-code (10 lines)
// ---------------------------------------------------------------------------
//
// Line  1: ● Write(docs/example.md)
// Line  2:   ⎿  Wrote 42 lines to docs/example.md
// Line  3:       1  # Example Document
// Line  4:       2
// Line  5:       3  This document demonstrates the theme.
// Line  6:       4
// Line  7:       5  ## Section
// Line  8:       6
// Line  9:       7  Sample paragraph text here.
// Line 10:       … +35 lines

function renderClaudeCode(theme: Theme): Line[] {
  const accent = theme.accent;
  const brightBlack = theme.terminal_colors.bright.black;

  const dimSpan = (text: string) => span(text, { color: brightBlack, dim: true });

  return [
    // Line 1: ● Write(docs/example.md) — accent + bold
    [
      span('● Write(docs/example.md)', { color: accent, bold: true }),
    ],
    // Line 2
    [
      dimSpan('  ⎿  Wrote 42 lines to docs/example.md'),
    ],
    // Line 3
    [
      dimSpan('      1  # Example Document'),
    ],
    // Line 4
    [
      dimSpan('      2'),
    ],
    // Line 5
    [
      dimSpan('      3  This document demonstrates the theme.'),
    ],
    // Line 6
    [
      dimSpan('      4'),
    ],
    // Line 7
    [
      dimSpan('      5  ## Section'),
    ],
    // Line 8
    [
      dimSpan('      6'),
    ],
    // Line 9
    [
      dimSpan('      7  Sample paragraph text here.'),
    ],
    // Line 10
    [
      dimSpan('      … +35 lines'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Scenario: git-diff (6 lines)
// ---------------------------------------------------------------------------
//
// Line 1: diff --git a/file.ts b/file.ts   (foreground)
// Line 2: @@ -10,3 +10,3 @@                (normal.cyan)
// Line 3: -  old line                       (normal.red)
// Line 4: +  new line                       (normal.green)
// Line 5:    context line                   (foreground)
// Line 6:    another context                (foreground)

function renderGitDiff(theme: Theme): Line[] {
  const fg = theme.foreground;
  const cyan = theme.terminal_colors.normal.cyan;
  const red = theme.terminal_colors.normal.red;
  const green = theme.terminal_colors.normal.green;

  return [
    [span('diff --git a/file.ts b/file.ts', { color: fg })],
    [span('@@ -10,3 +10,3 @@', { color: cyan })],
    [span('-  old line', { color: red })],
    [span('+  new line', { color: green })],
    [span('   context line', { color: fg })],
    [span('   another context', { color: fg })],
  ];
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function renderScenario(theme: Theme, scenario: Scenario): Line[] {
  switch (scenario) {
    case 'shell':
      return renderShell(theme);
    case 'claude-code':
      return renderClaudeCode(theme);
    case 'git-diff':
      return renderGitDiff(theme);
  }
}
