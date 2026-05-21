import type { Theme } from '../types';

export const SAGE_AND_INK_LIGHT: Theme = {
  name: 'Sage & Ink',
  background: '#f8f1de',
  foreground: '#0e1a14',
  accent: '#4a6741',
  cursor: '#0e1a14',
  details: 'lighter',
  terminal_colors: {
    normal: {
      black:   '#1a2416',
      red:     '#a03020',
      green:   '#3d6b2a',
      yellow:  '#7a5e1a',
      blue:    '#2b4a7a',
      magenta: '#704060',
      cyan:    '#2d6050',
      white:   '#696050',
    },
    bright: {
      black:   '#3d4f3a',
      red:     '#c04030',
      green:   '#4e8035',
      yellow:  '#906e1e',
      blue:    '#3a5f9a',
      magenta: '#8a5070',
      cyan:    '#3a7865',
      white:   '#f8f1de',
    },
  },
  _source: { kind: 'fixture', id: 'sage-and-ink-light' },
};
