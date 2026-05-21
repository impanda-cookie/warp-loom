<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import { extractPalette, suggestAssignment } from '../lib/palette-from-image';
  import type { Hex } from '../lib/types';
  import type { AssignmentSuggestion } from '../lib/palette-from-image';

  let palette = $state<Hex[]>([]);
  let suggestion = $state<AssignmentSuggestion | null>(null);
  let error = $state<string | null>(null);

  async function handleFile(file: File) {
    error = null;

    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Downsample to <= 200x200 for k-means speed
      const max = 200;
      const ratio = Math.min(max / img.width, max / img.height, 1);
      const w = Math.floor(img.width * ratio);
      const h = Math.floor(img.height * ratio);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      URL.revokeObjectURL(url);

      palette = extractPalette(imageData, 8);
      suggestion = suggestAssignment(palette);
    } catch (e) {
      error = `failed to process image: ${(e as Error).message}`;
    }
  }

  function onFileChange(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  }

  function applyAssignment() {
    if (!suggestion) return;
    const t = themeStore[themeStore.editing];
    const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const;

    const newNormal = { ...t.terminal_colors.normal };
    for (const c of ANSI) {
      if (suggestion.ansi[c]) newNormal[c] = suggestion.ansi[c]!;
    }

    themeStore[themeStore.editing] = {
      ...t,
      background: suggestion.background,
      foreground: suggestion.foreground,
      accent: suggestion.accent,
      cursor: suggestion.foreground,
      terminal_colors: {
        ...t.terminal_colors,
        normal: newNormal,
      },
    };
  }
</script>

<div class="space-y-3 text-sm">
  <div
    role="button"
    tabindex="0"
    ondragover={(e) => e.preventDefault()}
    ondrop={onDrop}
    class="border-2 border-dashed rounded p-4 text-center text-gray-600 hover:border-blue-400 cursor-pointer"
  >
    <input
      type="file"
      accept="image/*"
      onchange={onFileChange}
      class="block mx-auto text-xs"
    />
    <p class="mt-2 text-xs">Or drop an image here</p>
  </div>

  {#if error}
    <div class="text-red-600 text-xs">{error}</div>
  {/if}

  {#if palette.length > 0}
    <div>
      <div class="text-xs font-semibold text-gray-600 mb-1">Extracted palette</div>
      <div class="flex gap-1 flex-wrap">
        {#each palette as c}
          <div
            class="w-8 h-8 rounded border"
            style="background-color: {c};"
            title={c}
          ></div>
        {/each}
      </div>
    </div>
  {/if}

  {#if suggestion}
    <div class="space-y-1 text-xs">
      <div class="font-semibold text-gray-600">Suggested assignment:</div>
      <div class="flex items-center gap-2">
        <span class="w-20">background</span>
        <div class="w-6 h-6 rounded border" style="background-color: {suggestion.background};"></div>
        <span class="font-mono">{suggestion.background}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="w-20">foreground</span>
        <div class="w-6 h-6 rounded border" style="background-color: {suggestion.foreground};"></div>
        <span class="font-mono">{suggestion.foreground}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="w-20">accent</span>
        <div class="w-6 h-6 rounded border" style="background-color: {suggestion.accent};"></div>
        <span class="font-mono">{suggestion.accent}</span>
      </div>
    </div>
    <button
      onclick={applyAssignment}
      class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
    >
      Apply suggestion
    </button>
  {/if}
</div>
