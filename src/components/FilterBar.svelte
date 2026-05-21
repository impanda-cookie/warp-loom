<script lang="ts">
  type FilterValue = 'all' | 'AAA' | 'AA' | 'FAIL';

  let { current = $bindable<FilterValue>('all') }: { current?: FilterValue } = $props();

  const filters: { value: FilterValue; label: string; color: string }[] = [
    { value: 'all',  label: 'All',          color: 'bg-gray-200' },
    { value: 'AAA',  label: 'AAA only',     color: 'bg-green-200' },
    { value: 'AA',   label: 'AA only',      color: 'bg-yellow-200' },
    { value: 'FAIL', label: 'Has FAIL',     color: 'bg-red-200' },
  ];
</script>

<div class="flex gap-2 mb-4">
  {#each filters as f}
    <button
      class="px-3 py-1 rounded {f.color} {current === f.value ? 'ring-2 ring-black' : 'opacity-70 hover:opacity-100'}"
      onclick={() => current = f.value}
    >
      {f.label}
    </button>
  {/each}
</div>
