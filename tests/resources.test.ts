import { expect, test } from 'vitest'
import { existsSync } from 'node:fs'
import graph from '../web/process/dependencies.json'
import { filesFor, mayWarm } from '../src/engine/preload'

test('idle preparation excludes model factories and export utilities', () => {
  expect([...filesFor()]).toEqual(graph.line)
  expect([...filesFor()].every((f) => f === 'process/line.js' || f.startsWith('chunks/chunk-'))).toBe(true)
  for (const files of Object.values(graph)) {
    for (const file of files) expect(existsSync('web/' + file)).toBe(true)
  }
})

test('preload only the requested route and shared dependencies', () => {
  expect(filesFor('22a')).toEqual(new Set([...graph.line, ...graph.paper]))
  expect(filesFor('23a')).toEqual(new Set([...graph.line, ...graph.machines]))
  expect(filesFor('38a')).toEqual(new Set([...graph.line, ...graph.machines, ...graph.stackMotion]))
})

test('skip speculative requests on metered networks and unrelated pages', () => {
  for (const hash of ['', '#all', '#sector/22', '#equipment/22']) {
    expect(mayWarm(hash)).toBe(true)
    expect(mayWarm(hash, { saveData: true })).toBe(false)
    expect(mayWarm(hash, { effectiveType: '3g' })).toBe(false)
  }
  for (const hash of ['#training', '#machine/r-201', '#23a/table/1']) expect(mayWarm(hash)).toBe(false)
})
