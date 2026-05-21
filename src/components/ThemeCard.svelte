<script lang="ts">
  import type { OfficialTheme } from '../lib/types';
  import { renderScenario } from '../lib/terminal-mock';

  let { theme }: { theme: OfficialTheme } = $props();

  const lines = $derived(renderScenario(theme, 'shell'));
  const report = $derived(theme._precomputedReport);

  function badgeClass(verdict: string): string {
    return verdict === 'AAA' ? 'bg-green-200 text-green-900' :
           verdict === 'AA' ? 'bg-yellow-200 text-yellow-900' :
           verdict === 'AA-large' ? 'bg-orange-200 text-orange-900' :
           verdict === 'AA-mixed' ? 'bg-orange-200 text-orange-900' :
           'bg-red-200 text-red-900';
  }

  function navigateToEditor(e: MouseEvent) {
    e.preventDefault();
    window.location.hash = `#/editor/${theme._source.id}`;
  }
</script>

<a
  href="#/editor/{theme._source.id}"
  onclick={navigateToEditor}
  class="block rounded-lg border border-gray-200 bg-white p-3 hover:shadow-md transition no-underline"
>
  <!-- mini terminal preview -->
  <div
    class="font-mono text-[8px] leading-tight rounded p-2 mb-2 overflow-hidden h-[140px]"
    style:background-color={theme.background}
    style:color={theme.foreground}
  >
    {#each lines as line, i}
      <div class="whitespace-nowrap">
        {#each line as sp}
          <span
            style:color={sp.color}
            style:font-weight={sp.bold ? 'bold' : 'normal'}
            style:opacity={sp.dim ? '0.6' : '1'}
          >{sp.text}</span>
        {/each}
      </div>
    {/each}
  </div>

  <!-- name + verdicts -->
  <div class="text-sm font-semibold mb-2 text-gray-900">{theme.name ?? theme._source.id}</div>
  <div class="flex gap-1 flex-wrap text-xs">
    <span class="px-1.5 py-0.5 rounded {badgeClass(report.overallVerdict)} font-bold">
      {report.overallVerdict}
    </span>
    <span class="px-1.5 py-0.5 rounded {badgeClass(report.fg.verdict)}">
      fg {report.fg.ratio.toFixed(1)}
    </span>
    <span class="px-1.5 py-0.5 rounded {badgeClass(report.brightBlack.verdict)}">
      bb {report.brightBlack.ratio.toFixed(1)}
    </span>
    <span class="px-1.5 py-0.5 rounded {badgeClass(report.accent.verdict)}">
      acc {report.accent.ratio.toFixed(1)}
    </span>
  </div>
</a>
