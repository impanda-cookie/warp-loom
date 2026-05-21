import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  base: '/warp-loom/',
  plugins: [svelte()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
