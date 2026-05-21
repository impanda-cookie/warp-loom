<script lang="ts">
  import { route } from './lib/route-store.svelte';
  import GalleryView from './components/GalleryView.svelte';
  import EditorView from './components/EditorView.svelte';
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
      <EditorView />
    {/if}
  </div>
</main>
