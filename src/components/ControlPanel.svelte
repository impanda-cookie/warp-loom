<script lang="ts">
  let openSection = $state<'manual' | 'image' | 'import' | null>('manual');
</script>

<div class="border rounded bg-white p-3 space-y-2">
  <h3 class="font-semibold text-sm mb-2">Inputs</h3>

  {#each [
    { id: 'manual', label: 'Manual color picker' },
    { id: 'image', label: 'From Image' },
    { id: 'import', label: 'Import URL / Paste YAML' },
  ] as section}
    <details open={openSection === section.id}>
      <summary class="cursor-pointer text-sm font-medium py-1 hover:bg-gray-100 px-2 rounded">
        {section.label}
      </summary>
      <div class="p-3 text-xs text-gray-500">Coming in T14</div>
    </details>
  {/each}
</div>
