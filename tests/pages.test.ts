import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { test, expect } from 'vitest'
import { scenes } from '../src/engine/scenes'
const pages = [
  'library',
  'equipment',
  'site',
  'atlas',
  'v03/atlas',
  'v03/course',
  'v03/index',
  'stack/index',
  'chem/index',
  'refinery/index',
  'exchanger/index',
]
test.each(pages)('%s boots a single React entry and has a typed page', (path) => {
  const html = readFileSync('web/' + path + '.html', 'utf8')
  const page = html.match(/data-page="(\w+)"/)?.[1]
  expect(page).toBeTruthy()
  expect(html.match(/<script\b/g)).toHaveLength(1)
  expect(html).toContain('type="module"')
  const loader = html.match(/src="((?:\.\/|\.\.\/)?ui\/app\.js)"/)?.[1]
  expect(loader).toBeTruthy()
  expect(existsSync('web/ui/app.js')).toBe(true)
  const entry = readFileSync('web/ui/app.js', 'utf8').match(/import\("\.\/(app-[\w-]+\.js)"\)/)?.[1]
  expect(entry).toBeTruthy()
  expect(existsSync('web/ui/' + entry)).toBe(true)
  expect(readFileSync('src/pages/' + page + '.tsx', 'utf8')).toContain('export default function')
})
test('the registry maps every standalone scene to a shipped renderer', () => {
  for (const [page, asset] of Object.entries(scenes)) {
    expect(existsSync('web/' + asset)).toBe(true)
    expect(existsSync('src/pages/' + page + '.tsx')).toBe(true)
  }
})
test('page controllers do not publish globals or overwrite browser event slots', () => {
  for (const file of readdirSync('src/controllers')) {
    const source = readFileSync('src/controllers/' + file, 'utf8')
    expect(source, file).not.toMatch(
      /\b(?:window|globalThis|document)\.(?:on\w+|registry|LY|TwinUI|workshop|restorePlayer)\s*=[^=]/,
    )
  }
})
