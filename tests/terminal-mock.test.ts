import { describe, it, expect } from 'vitest';
import { renderScenario } from '../src/lib/terminal-mock';
import { SAGE_AND_INK_LIGHT } from '../src/lib/fixtures/sage-and-ink-light';

describe('renderScenario', () => {
  it('shell has 7 lines', () => {
    const lines = renderScenario(SAGE_AND_INK_LIGHT, 'shell');
    expect(lines).toHaveLength(7);
  });

  it('shell uses accent for prompt', () => {
    const lines = renderScenario(SAGE_AND_INK_LIGHT, 'shell');
    const promptSpan = lines[0][0];  // first span of first line should be the $ prompt
    expect(promptSpan.color).toBe(SAGE_AND_INK_LIGHT.accent);
  });

  it('claude-code uses bright.black + dim for preview', () => {
    const lines = renderScenario(SAGE_AND_INK_LIGHT, 'claude-code');
    // 至少一行有 dim + bright.black color span
    const hasDimBrightBlack = lines.flat().some(span =>
      span.dim === true && span.color === SAGE_AND_INK_LIGHT.terminal_colors.bright.black
    );
    expect(hasDimBrightBlack).toBe(true);
  });

  it('claude-code first line is accent + bold', () => {
    const lines = renderScenario(SAGE_AND_INK_LIGHT, 'claude-code');
    const firstSpan = lines[0][0];
    expect(firstSpan.color).toBe(SAGE_AND_INK_LIGHT.accent);
    expect(firstSpan.bold).toBe(true);
  });

  it('git-diff has add/remove lines colored', () => {
    const lines = renderScenario(SAGE_AND_INK_LIGHT, 'git-diff');
    const hasRedLine = lines.some(line =>
      line.some(s => s.color === SAGE_AND_INK_LIGHT.terminal_colors.normal.red)
    );
    const hasGreenLine = lines.some(line =>
      line.some(s => s.color === SAGE_AND_INK_LIGHT.terminal_colors.normal.green)
    );
    expect(hasRedLine).toBe(true);
    expect(hasGreenLine).toBe(true);
  });

  it('every span has text', () => {
    for (const scenario of ['shell', 'claude-code', 'git-diff'] as const) {
      const lines = renderScenario(SAGE_AND_INK_LIGHT, scenario);
      for (const line of lines) {
        for (const span of line) {
          expect(typeof span.text).toBe('string');
        }
      }
    }
  });
});
