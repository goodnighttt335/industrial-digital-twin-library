import { globSync, readFileSync, writeFileSync } from 'node:fs'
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

// Keep the hand-authored static pages and their relative URLs. The entry itself
// must have a unique filename too: shared React chunks import it back by name.
function pageEntries(): Plugin {
  return {
    name: 'page-entries',
    apply: 'build',
    generateBundle(_, bundle) {
      const entry = Object.values(bundle).find(file => file.type === 'chunk' && file.isEntry)
      if (!entry) this.error('Missing React entry')
      // Compatibility for HTML cached before entry filenames were versioned.
      this.emitFile({ type: 'asset', fileName: 'app.js', source: bootstrap('./' + entry.fileName) })
      for (const path of globSync(['web/*.html', 'web/*/index.html', 'web/v03/*.html'])) {
        const html = readFileSync(path, 'utf8')
        if (!html.includes('data-page=')) continue
        const prefix = path.replaceAll('\\', '/').split('/').length === 2 ? './' : '../'
        const script = bootstrap(prefix + 'ui/' + entry.fileName)
        const next = html.replace(/<script type="module" (?:src="(?:\.\.\/)?ui\/app\.js"|data-entry)>[\s\S]*?<\/script>/,
          () => '<script type="module" data-entry>' + script + '</script>')
        if (!next.includes(script)) this.error('Missing entry placeholder in ' + path)
        if (next !== html) writeFileSync(path, next)
      }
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
