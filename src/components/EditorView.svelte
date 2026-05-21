<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import ControlPanel from './ControlPanel.svelte';
  import PreviewPanel from './PreviewPanel.svelte';
  import DownloadBar from './DownloadBar.svelte';

  const currentTheme = $derived(themeStore[themeStore.editing]);

  function backToGallery() {
    window.location.hash = '#/';
  }
</script>

<section data-view="editor" class="space-y-4">
  <div class="flex items-center gap-4">
    <button onclick={backToGallery} class="px-3 py-1 border rounded hover:bg-gray-100">
      ← Gallery
    </button>
    <h2 class="text-lg font-semibold">
      {currentTheme.name ?? '_unnamed'}
      <span class="text-xs text-gray-500">(editing {themeStore.editing})</span>
    </h2>
  </div>

  <div class="grid grid-cols-[400px_1fr] gap-6">
    <ControlPanel />
    <PreviewPanel />
  </div>

  <DownloadBar />
</section>
