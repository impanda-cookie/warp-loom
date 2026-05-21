import type { Theme } from '../types';

export const SAGE_AND_INK_DARK: Theme = {
  name: 'Sage & Ink Dark',
  background: '#1a1f1c',
  foreground: '#e8e0c8',
  accent: '#8fa885',
  cursor: '#e8e0c8',
  details: 'darker',
  terminal_colors: {
    normal: {
      black:   '#808f80',
      red:     '#d86858',
      green:   '#62a050',
      yellow:  '#b28e2e',
      blue:    '#6088c8',
      magenta: '#b078a8',
      cyan:    '#58a888',
      white:   '#a09880',
    },
    bright: {
      black:   '#7a8a72',
      red:     '#e87868',
      green:   '#78c060',
      yellow:  '#c8a038',
      blue:    '#7898d8',
      magenta: '#c888b8',
      cyan:    '#68c0a0',
      white:   '#e8e0c8',
    },
  },
  _source: { kind: 'fixture', id: 'sage-and-ink-dark' },
};
