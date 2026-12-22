import { describe, expect, it } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { filterCatalog, stationView, type Route, type Index } from '../src/domain/catalog'
import { sectionHash, equipmentLocation as resolveDevice } from '../src/domain/navigation'
import { createRegistry } from '../src/domain/registry'
import { Playback } from '../src/engine/playback'
import { plan } from '../src/three/twin/routes.js'

import { resolve } from '../src/router'

function equipmentLocation(hash: string, registry: Index) {
  return resolveDevice(resolve('/' + hash.slice(1)).params, registry)
}
const routes: Record<string, Route> = JSON.parse(
  readFileSync('web/process/routes.js', 'utf8').split('processBook=')[1],
).routes
const index: Index = createRegistry(routes, plan)
describe('catalogue integrity', () => {
  it('connects all assembly plans, material handoffs, previews and deep links', () => {
    for (const d of index.equipment) {
      const current = equipmentLocation('#machine/' + d.key, index)
      expect(current).toEqual({ page: 'equipment', selected: d.industry - 13, station: d.key })
      expect(existsSync('web/chem/' + d.slug + '.webp')).toBe(true)
    }
    expect(Object.keys(routes).sort()).toEqual(Object.keys(plan).sort())
    for (const route of Object.values(routes)) {
      expect(route.steps.length).toBe(plan[route.id].length)
      route.steps.forEach((_, i) => {
        const view = stationView(route, i)
        expect(view.key).toBe(plan[route.id][i].code)
        expect(equipmentLocation('#machine/' + view.key, index).station).toBe(view.key)
        expect(existsSync('web/process/stations/' + view.key + '.webp'), view.key).toBe(true)
        if (i) expect(view.input).toBe(stationView(route, i - 1).output)
        expect(view.href).toBe('library.html#' + route.id + '/map/' + (i + 1))
      })
    }
  })
  it('keeps equipment and training in their own sections for every industry', () => {
    for (const section of ['training', 'equipment'])
      for (let selected = -1; selected <= 31; selected++) {
        expect(equipmentLocation(sectionHash(section, selected), index)).toEqual({
          selected,
          page: section,
          station: null,
        })
      }
    expect(equipmentLocation('#machine/__proto__', index).station).toBeNull()
  })
  it('combines sector, mechanism and keyword without losing the full selector', () => {
    const result = filterCatalog(
      index,
      { industry: 22, word: '碎浆', family: 'pulper' },
      [],
      (s) => s,
    )
    expect(result.stations.map((x) => x.key)).toContain('22a-01')
    expect(result.counts.size).toBeGreaterThan(1)
  })
})

describe('viewer time', () => {
  it('preserves a manual pause through repeated explosion events', () => {
    const t = new Playback()
    t.scrub(1)
    t.explode(true)
    t.explode(false)
    expect(t.running).toBe(false)
    expect(t.advance(5000, 1)).toBeLessThan(1)
  })
  it('freezes while separated and clamps hidden-tab deltas', () => {
    const t = new Playback()
    t.explode(true)
    t.explode(true)
    expect(t.advance(5000, 2)).toBe(0)
    t.explode(false)
    expect(t.advance(5000, 2)).toBeCloseTo(0.08)
  })
})
