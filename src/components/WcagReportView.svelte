<script lang="ts">
  import { getWcagReport } from '../lib/store.svelte';
  import type { ContrastCheck } from '../lib/types';

  const wcagReport = $derived(getWcagReport());

  function badgeClass(c: ContrastCheck): string {
    if (c.verdict === 'AAA') return 'bg-green-100 text-green-800';
    if (c.verdict === 'AA') return 'bg-yellow-100 text-yellow-800';
    if (c.verdict === 'AA-large') return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  }

  function passClass(c: ContrastCheck): string {
    return c.passes ? '' : 'bg-red-50';
  }

  const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const;
</script>

<div class="space-y-3 text-sm">
  <div class="font-semibold flex items-center gap-2">
    Overall:
    <span class="px-2 py-1 rounded font-bold {badgeClass({ verdict: wcagReport.overallVerdict as any } as ContrastCheck)}">
      {wcagReport.overallVerdict}
    </span>
  </div>

  <table class="w-full">
    <thead class="text-xs text-gray-500">
      <tr><th class="text-left">Pair</th><th class="text-left">Ratio</th><th class="text-left">Verdict</th></tr>
    </thead>
    <tbody>
      {#each [
        { name: 'foreground',   check: wcagReport.fg },
        { name: 'bright_black', check: wcagReport.brightBlack },
        { name: 'accent',       check: wcagReport.accent },
      ] as row}
        <tr class={passClass(row.check)}>
          <td class="py-1">
            <span class="inline-block w-3 h-3 rounded-sm mr-1 align-middle" style="background-color: {row.check.pair[0]};"></span>
            {row.name}
          </td>
          <td class="py-1 font-mono">{row.check.ratio.toFixed(2)}</td>
          <td class="py-1"><span class="px-1.5 rounded {badgeClass(row.check)}">{row.check.verdict}</span></td>
        </tr>
      {/each}

      {#each ANSI as c}
        <tr class={passClass(wcagReport.normal[c])}>
          <td class="py-1 text-gray-600">
            <span class="inline-block w-3 h-3 rounded-sm mr-1 align-middle" style="background-color: {wcagReport.normal[c].pair[0]};"></span>
            normal.{c}
          </td>
          <td class="py-1 font-mono text-xs">{wcagReport.normal[c].ratio.toFixed(2)}</td>
          <td class="py-1"><span class="px-1.5 rounded text-xs {badgeClass(wcagReport.normal[c])}">{wcagReport.normal[c].verdict}</span></td>
        </tr>
      {/each}

      {#each ANSI as c}
        <tr class={passClass(wcagReport.bright[c])}>
          <td class="py-1 text-gray-600">
            <span class="inline-block w-3 h-3 rounded-sm mr-1 align-middle" style="background-color: {wcagReport.bright[c].pair[0]};"></span>
            bright.{c}
          </td>
          <td class="py-1 font-mono text-xs">{wcagReport.bright[c].ratio.toFixed(2)}</td>
          <td class="py-1"><span class="px-1.5 rounded text-xs {badgeClass(wcagReport.bright[c])}">{wcagReport.bright[c].verdict}</span></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
