<script lang="ts">
  import TabSwitcher from './TabSwitcher.svelte';
  import TerminalMockView from './TerminalMockView.svelte';
  import ClaudeCodeMockView from './ClaudeCodeMockView.svelte';
  import WcagReportView from './WcagReportView.svelte';
  import DarkToggle from './DarkToggle.svelte';
  import AutoFixBar from './AutoFixBar.svelte';

  let active = $state<'Terminal' | 'Claude Code' | 'WCAG Report'>('Terminal');
</script>

<div class="border rounded bg-white p-4">
  <div class="flex justify-between items-center mb-2">
    <h3 class="font-semibold text-sm">Preview</h3>
    <DarkToggle />
  </div>

  <AutoFixBar />

  <div class="mt-3">
    <TabSwitcher
      tabs={['Terminal', 'Claude Code', 'WCAG Report']}
      bind:active
    />

    {#if active === 'Terminal'}
      <TerminalMockView />
    {:else if active === 'Claude Code'}
      <ClaudeCodeMockView />
    {:else}
      <WcagReportView />
    {/if}
  </div>
</div>
