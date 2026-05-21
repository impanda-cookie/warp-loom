<script lang="ts">
  import { themeStore } from '../lib/store.svelte';
  import { toWarpYAML } from '../lib/yaml-emitter';
  import { validateTheme } from '../lib/palette';

  function kebab(s: string): string {
    return s
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-');
  }

  function download(variant: 'light' | 'dark') {
    const theme = themeStore[variant];
    const report = validateTheme(theme);
    const yaml = toWarpYAML(theme, { withContrastComments: true, contrastReport: report });
    const blob = new Blob([yaml], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const name = kebab(theme.name ?? 'theme');
    a.download = `${name}-${variant}.yaml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
</script>

<div class="flex gap-3 mt-4 pt-4 border-t">
  <button
    onclick={() => download('light')}
    class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
  >
    Download light.yaml
  </button>
  <button
    onclick={() => download('dark')}
    class="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-900 text-sm font-semibold"
  >
    Download dark.yaml
  </button>
  <span class="text-xs text-gray-500 self-center">
    YAML includes WCAG contrast table comments.
  </span>
</div>
