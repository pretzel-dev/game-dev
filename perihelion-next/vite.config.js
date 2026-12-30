import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works from a subdirectory on GitHub Pages.
  base: './',
  // Which build an error report came from.
  define: { __BUILD__: JSON.stringify((process.env.GITHUB_SHA || 'dev').slice(0, 7)) },
  build: { target: 'es2020' },
});
