import type { Index } from './catalog'

export function equipmentLocation(
  params: { section?: unknown; key?: unknown; industry?: unknown },
  index: Index,
) {
  const section = params.section
  const key = typeof params.key === 'string' ? params.key : ''
  const code = key || String(params.industry ?? '')
  const page = section === 'training' || section === 'flow' ? section : 'equipment'
  const native = index.equipment.find((device) => device.key === key)
  const row = Object.hasOwn(index.rows, key) ? index.rows[key] : undefined
  const industry = native?.industry ?? Number(row ? row.id.slice(0, 2) : code)
  const selected =
    code === 'bio'
      ? 31
      : Number.isInteger(industry) && industry >= 13 && industry <= 43
        ? industry - 13
        : -1
  return { page, selected, station: row || native ? key : null }
}

export function sectionHash(section: string, selected: number) {
  return '#' + section + (selected < 0 ? '' : '/' + (selected === 31 ? 'bio' : 13 + selected))
}
