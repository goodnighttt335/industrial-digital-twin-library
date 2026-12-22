import { build } from 'esbuild'
import { readdir, unlink, writeFile } from 'node:fs/promises'
import { resolve, basename } from 'node:path'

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

// Include only static edges. Dynamic edges are requested by the selected route.
const outputs = result.metafile.outputs
function dependencies(file, seen = new Set()) {
  if (seen.has(file)) return seen
  seen.add(file)
  for (const edge of outputs[file].imports) {
    if (!edge.external && edge.kind === 'import-statement') dependencies(edge.path, seen)
  }
  return seen
}
const entries = {}
for (const [file, meta] of Object.entries(outputs)) {
  if (!meta.entryPoint) continue
  const key = basename(meta.entryPoint, '.js')
  if (entries[key]) throw new Error('Duplicate scene entry: ' + key)
  entries[key] = Array.from(dependencies(file), path => basename(path))
}
await writeFile(outdir + '/dependencies.json', JSON.stringify(entries, null, 2) + '\n')
