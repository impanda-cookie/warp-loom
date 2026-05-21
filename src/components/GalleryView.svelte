<script lang="ts">
  import { OFFICIAL_THEMES } from '../lib/fixtures/official-themes.generated';
  import ThemeCard from './ThemeCard.svelte';
  import FilterBar from './FilterBar.svelte';

  type FilterValue = 'all' | 'AAA' | 'AA' | 'FAIL';
  let currentFilter = $state<FilterValue>('all');

  const filtered = $derived(
    OFFICIAL_THEMES.filter(t => {
      const v = t._precomputedReport.overallVerdict;
      if (currentFilter === 'all') return true;
      if (currentFilter === 'AAA') return v === 'AAA';
      if (currentFilter === 'AA') return v === 'AA';
      if (currentFilter === 'FAIL') return v === 'FAIL' || v === 'AA-mixed';
      return true;
    })
  );
</script>

<section data-view="gallery">
  <div class="mb-4">
    <p class="text-gray-700">
      Browse {OFFICIAL_THEMES.length} official Warp themes, with WCAG status at a glance.
      Click any card to open in editor.
    </p>
  </div>

  <FilterBar bind:current={currentFilter} />

  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {#each filtered as theme (theme._source.id)}
      <ThemeCard {theme} />
    {/each}
  </div>

  <p class="text-sm text-gray-500 mt-4">Showing {filtered.length} of {OFFICIAL_THEMES.length}</p>
</section>
