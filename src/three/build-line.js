import { build } from 'esbuild'
import { readdir, unlink } from 'node:fs/promises'
import { resolve } from 'node:path'

const outdir = '../../web/process'
// Keep chunks beside line.js so existing import.meta.url asset URLs stay valid.
const result = await build({
  entryPoints: ['twin/line.js'],
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  chunkNames: 'twin-[name]-[hash]',
  outdir,
  metafile: true,
})
// A single request on mobile avoids sequential ESM dependency waterfalls.
await build({
  entryPoints: ['twin/line.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  outfile: outdir + '/mobile-line.js',
})
const current = new Set(Object.keys(result.metafile.outputs).map(file => resolve(file)))
for (const name of await readdir(outdir)) {
  if (!/^twin-[\w-]+-[A-Z0-9]{8}\.js$/.test(name)) continue
  const file = resolve(outdir, name)
  if (!current.has(file)) await unlink(file)
}
