import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist-package',
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        format: fileURLToPath(new URL('./src/format.ts', import.meta.url)),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: /^(react|react-dom)(\/|$)/,
      output: {
        // The root React entry exports hooks. The formatter subpath can also run on the server.
        banner: ({ name }) => name === 'index' ? '"use client";' : '',
      },
    },
  },
});
