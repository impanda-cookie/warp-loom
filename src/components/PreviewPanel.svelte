<script lang="ts">
  import TabSwitcher from './TabSwitcher.svelte';
  import TerminalMockView from './TerminalMockView.svelte';
  import ClaudeCodeMockView from './ClaudeCodeMockView.svelte';
  import WcagReportView from './WcagReportView.svelte';

  let active = $state<'Terminal' | 'Claude Code' | 'WCAG Report'>('Terminal');
</script>

<div class="border rounded bg-white p-4">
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
