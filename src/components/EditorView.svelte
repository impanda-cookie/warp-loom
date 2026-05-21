<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import ControlPanel from './ControlPanel.svelte';
  import PreviewPanel from './PreviewPanel.svelte';

  const currentTheme = $derived(themeStore[themeStore.editing]);

  function backToGallery() {
    window.location.hash = '#/';
  }
</script>

<section data-view="editor" class="grid grid-cols-[400px_1fr] gap-6">
  <div class="col-span-2 flex items-center gap-4 mb-2">
    <button onclick={backToGallery} class="px-3 py-1 border rounded hover:bg-gray-100">
      ← Gallery
    </button>
    <h2 class="text-lg font-semibold">
      {currentTheme.name ?? '_unnamed'}
      <span class="text-xs text-gray-500">(editing {themeStore.editing})</span>
    </h2>
  </div>

  <ControlPanel />
  <PreviewPanel />
</section>
