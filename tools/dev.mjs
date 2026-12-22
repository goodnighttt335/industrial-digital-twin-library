import { build, preview } from 'vite'

// Only web/ is served, so local notes and review materials stay outside the site.
const watcher = await build({ build: { watch: {} } })
let server
watcher.on('event', async event => {
  if (event.code === 'ERROR') console.error(event.error)
  if (event.code !== 'END' || server) return
  server = await preview({
    build: { outDir: 'web' },
    preview: { host: '127.0.0.1', port: 5173 },
  })
  server.printUrls()
})
