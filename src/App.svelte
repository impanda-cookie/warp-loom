<script lang="ts">
  import { route } from './lib/route-store.svelte';
  import GalleryView from './components/GalleryView.svelte';
</script>

<main class="min-h-screen bg-gray-50">
  <header class="border-b bg-white p-4">
    <h1 class="text-xl font-bold">warp-loom</h1>
    <p class="text-xs text-gray-600">WCAG-first Warp theme generator</p>
  </header>

  <div class="max-w-7xl mx-auto p-6">
    {#if route.view === 'gallery'}
      <GalleryView />
    {:else}
      <!-- T13 will fill this with <EditorView /> -->
      <div data-view="editor" class="p-4 border rounded bg-white">
        <h2 class="text-lg">Editor placeholder (T13)</h2>
        <p class="text-gray-700">Theme ID: {route.themeId ?? 'none'}</p>
      </div>
    {/if}
  </div>
</main>
