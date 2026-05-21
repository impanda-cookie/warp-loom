<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import { parseWarpYAML } from '../lib/palette-from-yaml';
  import { fetchThemeFromURL, FetchError } from '../lib/url-fetcher';

  let mode = $state<'url' | 'paste'>('paste');
  let urlValue = $state('');
  let pasteValue = $state('');
  let error = $state<string | null>(null);
  let loading = $state(false);

  async function importFromURL() {
    error = null;
    loading = true;
    try {
      const text = await fetchThemeFromURL(urlValue);
      const theme = parseWarpYAML(text);
      themeStore[themeStore.editing] = { ...theme, _source: { kind: 'imported', url: urlValue } };
    } catch (e) {
      if (e instanceof FetchError && e.kind === 'cors') {
        error = `${e.message} (switching to paste mode)`;
        mode = 'paste';
      } else {
        error = (e as Error).message;
      }
    } finally {
      loading = false;
    }
  }

  function importFromPaste() {
    error = null;
    try {
      const theme = parseWarpYAML(pasteValue);
      themeStore[themeStore.editing] = { ...theme, _source: { kind: 'imported' } };
    } catch (e) {
      error = (e as Error).message;
    }
  }
</script>

<div class="space-y-3 text-sm">
  <div class="flex gap-3 text-xs">
    <label class="flex items-center gap-1 cursor-pointer">
      <input type="radio" bind:group={mode} value="url" />
      <span>URL</span>
    </label>
    <label class="flex items-center gap-1 cursor-pointer">
      <input type="radio" bind:group={mode} value="paste" />
      <span>Paste YAML</span>
    </label>
  </div>

  {#if mode === 'url'}
    <div class="space-y-2">
      <input
        type="url"
        bind:value={urlValue}
        placeholder="https://github.com/warpdotdev/themes/blob/main/standard/argonaut.yaml"
        class="w-full px-2 py-1 border rounded text-xs"
      />
      <button
        onclick={importFromURL}
        disabled={loading || !urlValue}
        class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Fetching...' : 'Fetch'}
      </button>
      <p class="text-xs text-gray-500">GitHub blob URLs are auto-converted to raw.</p>
    </div>
  {:else}
    <div class="space-y-2">
      <textarea
        bind:value={pasteValue}
        placeholder="Paste Warp theme YAML here..."
        rows="10"
        class="w-full px-2 py-1 border rounded font-mono text-xs"
      ></textarea>
      <button
        onclick={importFromPaste}
        disabled={!pasteValue}
        class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
      >
        Import
      </button>
    </div>
  {/if}

  {#if error}
    <div class="text-red-600 text-xs whitespace-pre-wrap">{error}</div>
  {/if}
</div>
