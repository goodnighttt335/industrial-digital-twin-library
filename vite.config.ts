import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react(), pageEntries()],
  base: './',
  build: {
    target: 'es2022',
    license: { fileName: 'licenses.md' },
    outDir: 'web/ui',
    rollupOptions: {
      input: 'src/entry.ts',
      preserveEntrySignatures: 'allow-extension',
      external: /^@engine\//,
      output: {
        entryFileNames: 'app-[hash].js',
        chunkFileNames: '[name]-[hash].js',
        paths: (id) => id.replace(/^@engine\//, '../'),
      },
    },
  },
})

// Keep hand-authored static HTML untouched in Git while emitting a stable app.js loader
// that imports the hashed React entry and recovers from stale cached chunks.
function pageEntries(): Plugin {
  return {
    name: 'page-entries',
    apply: 'build',
    generateBundle(_, bundle) {
      const entry = Object.values(bundle).find((file) => file.type === 'chunk' && file.isEntry)
      if (!entry) this.error('Missing React entry')
      this.emitFile({ type: 'asset', fileName: 'app.js', source: bootstrap('./' + entry.fileName) })
    },
  }
}

// The fallback must run even when the cached HTML points at a deleted entry.
function bootstrap(src: string) {
  return `import("${src}").then(m => m.ready).then(() => {
  const url = new URL(location.href)
  if (url.searchParams.has('_lyRetry')) {
    url.searchParams.delete('_lyRetry')
    history.replaceState(history.state, '', url)
  }
}, error => {
  console.error(error)
  const url = new URL(location.href)
  const retry = () => {
    url.searchParams.set('_lyRetry', String(Date.now()))
    location.replace(url)
  }
  if (!url.searchParams.has('_lyRetry') && navigator.onLine) return retry()
  const button = document.createElement('button')
  button.textContent = '重新加载'
  button.onclick = retry
  document.body.replaceChildren('页面资源加载失败，请检查网络后重试。', button)
})`
}
