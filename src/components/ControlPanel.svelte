<script lang="ts">
  import ManualInput from './ManualInput.svelte';
  import ImageInput from './ImageInput.svelte';
  import ImportInput from './ImportInput.svelte';

  let openSection = $state<'manual' | 'image' | 'import' | null>('manual');
</script>

<div class="border rounded bg-white p-3 space-y-2">
  <h3 class="font-semibold text-sm mb-2">Inputs</h3>

  <details open={openSection === 'manual'}>
    <summary class="cursor-pointer text-sm font-medium py-1 hover:bg-gray-100 px-2 rounded">
      Manual color picker
    </summary>
    <div class="p-2">
      <ManualInput />
    </div>
  </details>

  <details open={openSection === 'image'}>
    <summary class="cursor-pointer text-sm font-medium py-1 hover:bg-gray-100 px-2 rounded">
      From Image
    </summary>
    <div class="p-2">
      <ImageInput />
    </div>
  </details>

  <details open={openSection === 'import'}>
    <summary class="cursor-pointer text-sm font-medium py-1 hover:bg-gray-100 px-2 rounded">
      Import URL / Paste YAML
    </summary>
    <div class="p-2">
      <ImportInput />
    </div>
  </details>
</div>
