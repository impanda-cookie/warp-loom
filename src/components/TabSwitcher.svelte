<script lang="ts">
  let { tabs, active = $bindable() }: { tabs: string[]; active: string } = $props();
</script>

<div class="flex border-b mb-3" role="tablist">
  {#each tabs as tab}
    <button
      role="tab"
      aria-selected={active === tab}
      class="px-4 py-2 text-sm border-b-2 {active === tab ? 'border-blue-500 text-blue-700' : 'border-transparent text-gray-600 hover:text-gray-900'}"
      onclick={() => active = tab}
    >
      {tab}
    </button>
  {/each}
</div>
