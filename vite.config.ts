import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2022',
    license: { fileName: 'licenses.md' },
    outDir: 'web/ui',
    rollupOptions: {
      input: 'src/entry.ts',
      external: /^@engine\//,
      output: {
        entryFileNames: 'app.js',
        chunkFileNames: '[name]-[hash].js',
        paths: (id) => id.replace(/^@engine\//, '../'),
      },
    },
  },
})
