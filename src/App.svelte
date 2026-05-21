<script lang="ts">
  import { route } from './lib/route-store.svelte';
  import { themeStore } from './lib/store.svelte';
  import { deriveDark, normalizeTheme } from './lib/palette';
  import { parseWarpYAML } from './lib/palette-from-yaml';
  import { fetchThemeFromURL } from './lib/url-fetcher';
  import { OFFICIAL_THEMES } from './lib/fixtures/official-themes.generated';
  import { SAGE_AND_INK_LIGHT } from './lib/fixtures/sage-and-ink-light';
  import { SAGE_AND_INK_DARK } from './lib/fixtures/sage-and-ink-dark';
  import GalleryView from './components/GalleryView.svelte';
  import EditorView from './components/EditorView.svelte';

  // route → theme load
  $effect(() => {
    if (route.view !== 'editor') return;

    if (route.themeId === 'blank') {
      themeStore.light = JSON.parse(JSON.stringify(SAGE_AND_INK_LIGHT));
      themeStore.dark = JSON.parse(JSON.stringify(SAGE_AND_INK_DARK));
      themeStore.editing = 'light';
      return;
    }

    if (route.themeId) {
      const officialTheme = OFFICIAL_THEMES.find(t => t._source.id === route.themeId);
      if (officialTheme) {
        const { _precomputedReport: _r, _source: _s, ...themeOnly } = officialTheme;
        try {
          const normalized = normalizeTheme(themeOnly);
          themeStore.light = normalized;
          if (themeStore.darkAutoSync) {
            themeStore.dark = deriveDark(normalized);
          }
          themeStore.editing = 'light';
        } catch (e) {
          console.error('normalizeTheme failed for official theme:', route.themeId, e);
        }
      }
      return;
    }

    if (route.importUrl) {
      (async () => {
        try {
          const text = await fetchThemeFromURL(route.importUrl!);
          const theme = parseWarpYAML(text);
          themeStore.light = theme;
          if (themeStore.darkAutoSync) {
            themeStore.dark = deriveDark(theme);
          }
          themeStore.editing = 'light';
        } catch (e) {
          console.error('Import URL failed:', e);
          // UI 中 ImportInput 会自己处理 fetch 错误；这里只是兜底
        }
      })();
      return;
    }

    // route.view === 'editor' but no themeId / importUrl → leave draft
  });
</script>

<main class="min-h-screen bg-gray-50">
  <header class="border-b bg-white p-4">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold">warp-loom</h1>
        <p class="text-xs text-gray-600">WCAG-first Warp theme generator</p>
      </div>
      <a
        href="https://github.com/impanda-cookie/warp-loom"
        target="_blank"
        rel="noopener"
        class="text-sm text-gray-600 hover:text-gray-900"
      >
        GitHub →
      </a>
    </div>
  </header>

  <div class="max-w-7xl mx-auto p-6">
    {#if route.view === 'gallery'}
      <GalleryView />
    {:else}
      <EditorView />
    {/if}
  </div>
</main>
