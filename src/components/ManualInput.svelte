<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import type { Hex } from '../lib/types';
  import { SAGE_AND_INK_LIGHT } from '../lib/fixtures/sage-and-ink-light';
  import { SAGE_AND_INK_DARK } from '../lib/fixtures/sage-and-ink-dark';

  const current = $derived(themeStore[themeStore.editing]);

  function isValidHex(s: string): boolean {
    return /^#[0-9a-fA-F]{6}$/.test(s);
  }

  function setColor(field: 'background' | 'foreground' | 'accent' | 'cursor', value: string) {
    if (!isValidHex(value)) return;
    themeStore[themeStore.editing] = {
      ...themeStore[themeStore.editing],
      [field]: value as Hex,
    };
  }

  function setAnsi(variant: 'normal' | 'bright', name: string, value: string) {
    if (!isValidHex(value)) return;
    const t = themeStore[themeStore.editing];
    themeStore[themeStore.editing] = {
      ...t,
      terminal_colors: {
        ...t.terminal_colors,
        [variant]: { ...t.terminal_colors[variant], [name]: value },
      },
    };
  }

  function resetToSage() {
    themeStore.light = structuredClone(SAGE_AND_INK_LIGHT);
    themeStore.dark = structuredClone(SAGE_AND_INK_DARK);
  }

  const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const;
</script>

<div class="space-y-3 text-sm">
  <div class="space-y-2">
    {#each ['background', 'foreground', 'accent', 'cursor'] as field}
      <label class="flex items-center gap-2">
        <span class="w-24 text-gray-700 capitalize">{field}</span>
        <input
          type="color"
          value={current[field as keyof typeof current] ?? current.foreground}
          oninput={(e) => setColor(field as any, (e.target as HTMLInputElement).value)}
          class="w-10 h-8 rounded border"
        />
        <input
          type="text"
          value={current[field as keyof typeof current] ?? current.foreground}
          oninput={(e) => setColor(field as any, (e.target as HTMLInputElement).value)}
          class={[
            'flex-1 px-2 py-1 border rounded font-mono text-xs',
            current[field as keyof typeof current] !== undefined &&
            !isValidHex(current[field as keyof typeof current] as string)
              ? 'border-red-500'
              : '',
          ].join(' ')}
        />
      </label>
    {/each}
  </div>

  <details>
    <summary class="cursor-pointer text-xs font-semibold text-gray-600 py-1">
      ANSI 16 colors
    </summary>
    <div class="grid grid-cols-2 gap-2 mt-2">
      {#each ['normal', 'bright'] as variant}
        <div class="space-y-1">
          <div class="text-[10px] font-semibold text-gray-500 uppercase">{variant}</div>
          {#each ANSI as c}
            <label class="flex items-center gap-1 text-xs">
              <span class="w-14 text-gray-700">{c}</span>
              <input
                type="color"
                value={current.terminal_colors[variant as 'normal' | 'bright'][c]}
                oninput={(e) => setAnsi(variant as any, c, (e.target as HTMLInputElement).value)}
                class="w-6 h-5 rounded border"
              />
            </label>
          {/each}
        </div>
      {/each}
    </div>
  </details>

  <button
    onclick={resetToSage}
    class="mt-2 text-xs px-2 py-1 border rounded hover:bg-gray-100"
  >
    Reset to Sage &amp; Ink
  </button>
</div>
