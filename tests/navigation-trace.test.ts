import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { resolve } from '../src/router'
import { traceGraph, type TraceRoute } from '../src/domain/trace'
import { assemblyIndex } from '../src/engine/connectSpecialist'
import { specialistDevices } from '../src/domain/specialists'

const routes: Record<string, TraceRoute> = JSON.parse(
  readFileSync('web/process/routes.js', 'utf8').split('processBook=')[1],
).routes
test.each(Object.values(routes))('$id has a connected trace vocabulary', (route) => {
  const { nodes, columns, labels, edges, initial } = traceGraph(route)
  const ids = new Set(nodes.map((n) => n[0]))
  expect(ids.size).toBe(nodes.length)
  expect(labels).toHaveLength(columns.length)
  expect(ids.has(initial)).toBe(true)
  for (const { parent, child } of edges) {
    expect(ids.has(parent) && ids.has(child)).toBe(true)
  }
})
test('shared inputs do not make sibling batches upstream or downstream', () => {
  const { reach } = traceGraph(routes['16a'])
  for (const reverse of [true, false]) expect(reach('X01', reverse).has('X02')).toBe(false)
  const output = reach('L01', false)
  expect([...output].sort()).toEqual(['J01', 'J02', 'X01', 'X02'])
})
test('assembly lookup survives catalogue reordering and rejects unknown codes', () => {
  const devices = specialistDevices({})
  const codes = devices.map((d) => d.code).reverse()
  expect(new Set(codes).size).toBe(devices.length)
  for (const device of devices) expect(codes[assemblyIndex(codes, device.code)]).toBe(device.code)
  expect(() => assemblyIndex(codes, 'missing')).toThrow()
})
test('public bookmarks resolve through a single route table', () => {
  expect(resolve('/22a/map/1').params).toEqual({ routeId: '22a', mode: 'map', step: '1' })
  expect(resolve('/equipment/25').params).toEqual({ section: 'equipment', industry: '25' })
  expect(resolve('/machine/r-201').params.key).toBe('r-201')
})
