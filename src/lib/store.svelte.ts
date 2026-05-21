import type { Theme, WcagReport } from './types';
import { SAGE_AND_INK_LIGHT } from './fixtures/sage-and-ink-light';
import { SAGE_AND_INK_DARK } from './fixtures/sage-and-ink-dark';
import { validateTheme } from './palette';

export const themeStore = $state({
  light: SAGE_AND_INK_LIGHT as Theme,
  dark: SAGE_AND_INK_DARK as Theme,
  editing: 'light' as 'light' | 'dark',
  darkAutoSync: true,
});

// Svelte 5 disallows exporting $derived directly from a module.
// Consumers do: const report = $derived(getWcagReport())
export function getWcagReport(): WcagReport {
  return validateTheme(themeStore[themeStore.editing]);
}

// --- localStorage persistence ---
const STORAGE_KEY = 'warp-loom:draft';

if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  // Load draft on import
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.light && parsed.dark) {
        themeStore.light = parsed.light;
        themeStore.dark = parsed.dark;
        themeStore.editing = parsed.editing ?? 'light';
        themeStore.darkAutoSync = parsed.darkAutoSync ?? true;
      }
    }
  } catch {
    // ignore parse errors, keep defaults
  }

  // Save on changes (debounced)
  let timer: ReturnType<typeof setTimeout> | null = null;
  $effect.root(() => {
    $effect(() => {
      // Touch reactive fields to register dependency
      const snapshot = JSON.stringify({
        light: themeStore.light,
        dark: themeStore.dark,
        editing: themeStore.editing,
        darkAutoSync: themeStore.darkAutoSync,
      });
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(STORAGE_KEY, snapshot);
        } catch {
          // quota / disabled — ignore
        }
      }, 300);
    });
  });
}
