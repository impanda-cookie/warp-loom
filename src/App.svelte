<script lang="ts">
  import { route } from './lib/route-store.svelte';
  import { OFFICIAL_THEMES } from './lib/fixtures/official-themes.generated';
</script>

<main class="min-h-screen bg-gray-50 p-8">
  <header class="mb-6">
    <h1 class="text-2xl font-bold">warp-loom</h1>
    <p class="text-sm text-gray-600">WCAG-first Warp theme generator</p>
  </header>

  {#if route.view === 'gallery'}
    <div data-view="gallery">
      <h2 class="text-xl mb-2">Gallery placeholder</h2>
      <p class="text-gray-700">{OFFICIAL_THEMES.length} official Warp themes loaded.</p>
    </div>
  {:else}
    <div data-view="editor">
      <h2 class="text-xl mb-2">Editor placeholder</h2>
      <p class="text-gray-700">Theme ID: {route.themeId ?? 'none'}</p>
      <p class="text-gray-700">Import URL: {route.importUrl ?? 'none'}</p>
    </div>
  {/if}
</main>
