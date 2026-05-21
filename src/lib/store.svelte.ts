import type { Theme } from './types';
import { SAGE_AND_INK_LIGHT } from './fixtures/sage-and-ink-light';
import { SAGE_AND_INK_DARK } from './fixtures/sage-and-ink-dark';
import { validateTheme } from './palette';

export const themeStore = $state({
  light: SAGE_AND_INK_LIGHT as Theme,
  dark: SAGE_AND_INK_DARK as Theme,
  editing: 'light' as 'light' | 'dark',
  darkAutoSync: true,
});

// Derived WCAG report for the currently-edited theme
export const wcagReport = $derived(
  validateTheme(themeStore[themeStore.editing])
);
