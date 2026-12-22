import { build } from 'esbuild'
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises'
import { basename, join, relative, resolve } from 'node:path'

const outdir = resolve('../../web')
const entryPoints = {
  'process/line': 'twin/line.js',
  'v03/station': 'workshop.js',
  engine: 'main.js',
  'exchanger/viewer': 'exchanger/viewer.js',
  'refinery/plant': 'refinery/view.js',
  'stack/app': 'stack/view.js',
  'chem/show': 'chem/view.js',
  'chem/units': 'chem/native.js',
}

await mkdir(join(outdir, 'chunks'), { recursive: true })

// One splitting build shares Three.js, OrbitControls, RoundedBoxGeometry and shared/env.js
// across all 8 viewer entries while keeping every entry URL and import.meta.url depth intact.
const result = await build({
  entryPoints,
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  metafile: true,
  loader: { '.css': 'empty' },
  outdir,
  entryNames: '[dir]/[name]',
  chunkNames: 'chunks/[name]-[hash]',
})

// Single-file mobile bundle is only kept when explicitly measured faster; check after splitting.
const current = new Set(Object.keys(result.metafile.outputs).map((file) => resolve(file)))
for (const dir of [join(outdir, 'chunks'), join(outdir, 'process')]) {
  for (const name of await readdir(dir)) {
    const isOldChunk =
      dir.endsWith('chunks')
        ? /^[A-Za-z0-9_-]+-[A-Z0-9]{8}\.js$/.test(name)
        : /^twin-[\w-]+-[A-Z0-9]{8}\.js$/.test(name) || name === 'mobile-line.js'
    if (!isOldChunk) continue
    const file = resolve(dir, name)
    if (!current.has(file)) await unlink(file)
  }
}

// Build static dependency manifest for desktop/mobile modulepreload (paths relative to web/).
const outputs = result.metafile.outputs
const relWeb = (file) => relative(outdir, resolve(file)).replaceAll('\\', '/')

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
  const name = basename(meta.entryPoint, '.js')
  const key = name === 'view' ? basename(resolve(meta.entryPoint, '..')) : name
  entries[key] = Array.from(dependencies(file), relWeb)
}
await writeFile(join(outdir, 'process/dependencies.json'), JSON.stringify(entries, null, 2) + '\n')
