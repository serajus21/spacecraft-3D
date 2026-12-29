import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  // Everything goes into one HTML file, because a browser refuses to load
  // separate program files from a page opened directly from the disk.
  plugins: [viteSingleFile()],
  build: { target: 'es2023', outDir: 'play' },
  test: { include: ['tests/**/*.test.ts'] },
});
