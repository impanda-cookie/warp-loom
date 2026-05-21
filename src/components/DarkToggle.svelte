<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import { deriveDark } from '../lib/palette';

  function toggleEditing() {
    const newEditing = themeStore.editing === 'light' ? 'dark' : 'light';

    // 切到 dark 且 autoSync 开 → 从 light 重新派生
    if (newEditing === 'dark' && themeStore.darkAutoSync) {
      themeStore.dark = deriveDark(themeStore.light);
    }

    themeStore.editing = newEditing;
  }
</script>

<div class="flex items-center gap-3 text-xs">
  <label class="flex items-center gap-1 cursor-pointer">
    <input type="checkbox" bind:checked={themeStore.darkAutoSync} />
    <span>Auto-sync dark from light</span>
  </label>

  <button
    onclick={toggleEditing}
    class="px-2 py-1 border rounded hover:bg-gray-100"
  >
    Switch to {themeStore.editing === 'light' ? 'Dark' : 'Light'}
  </button>

  <span class="text-gray-500">
    Editing: <strong>{themeStore.editing}</strong>
  </span>
</div>
