import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works from a subdirectory on GitHub Pages.
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
});
