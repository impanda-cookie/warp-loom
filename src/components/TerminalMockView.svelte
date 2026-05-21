<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import { renderScenario } from '../lib/terminal-mock';

  const lines = $derived(renderScenario(themeStore[themeStore.editing], 'shell'));
  const theme = $derived(themeStore[themeStore.editing]);
</script>

<div
  class="font-mono text-sm rounded p-4 leading-relaxed"
  style="background-color: {theme.background}; color: {theme.foreground};"
>
  {#each lines as line}
    <div class="whitespace-pre">
      {#each line as span}
        <span
          style="color: {span.color ?? 'inherit'}; font-weight: {span.bold ? 'bold' : 'normal'}; opacity: {span.dim ? '0.6' : '1'};"
        >{span.text}</span>
      {/each}
    </div>
  {/each}
</div>
