<script lang="ts">
  import { themeStore, getWcagReport } from '../lib/store.svelte';
  import { autoFix } from '../lib/palette';
  import type { Theme } from '../lib/types';

  const report = $derived(getWcagReport());

  let previousTheme = $state<Theme | null>(null);

  function applyFix(target: 'AA' | 'AAA') {
    previousTheme = themeStore[themeStore.editing];
    themeStore[themeStore.editing] = autoFix(themeStore[themeStore.editing], target);
  }

  function undo() {
    if (previousTheme) {
      themeStore[themeStore.editing] = previousTheme;
      previousTheme = null;
    }
  }
</script>

{#if !report.allPass}
  <div class="flex items-center gap-2 p-2 bg-yellow-50 border-l-4 border-yellow-400 text-xs">
    <span class="font-semibold">⚠ {report.overallVerdict} — some pairs don't pass WCAG.</span>
    <button
      onclick={() => applyFix('AA')}
      class="px-2 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700"
    >
      Auto-fix to AA
    </button>
    <button
      onclick={() => applyFix('AAA')}
      class="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700"
    >
      Auto-fix to AAA
    </button>
    {#if previousTheme}
      <button
        onclick={undo}
        class="px-2 py-1 border rounded hover:bg-gray-100"
      >
        Undo
      </button>
    {/if}
  </div>
{:else}
  <div class="flex items-center gap-2 p-2 bg-green-50 border-l-4 border-green-400 text-xs">
    <span class="font-semibold">✓ {report.overallVerdict} — all pairs pass WCAG.</span>
  </div>
{/if}
