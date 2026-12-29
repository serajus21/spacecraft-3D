import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  // Everything goes into one HTML file, because a browser refuses to load
  // separate program files from a page opened directly from the disk.
  // Each page is therefore built by itself: `vite build`, then `vite build --mode measure`.
  plugins: [viteSingleFile()],
  build: {
    target: 'es2023',
    outDir: 'play',
    emptyOutDir: false,
    rollupOptions: { input: mode === 'measure' ? 'measure.html' : 'index.html' },
  },
  // Three browser pages at a time, so that an ordinary laptop is not overwhelmed.
  test: { include: ['tests/**/*.test.ts'], maxConcurrency: 3 },
}));
