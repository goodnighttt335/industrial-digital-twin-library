export type Step = [
  name: string,
  device: string,
  output: string,
  observation?: string,
  extra?: string,
  side?: string,
]
export interface Route {
  id: string
  title: string
  raw: string
  steps: Step[]
  refs: unknown[]
}
export interface Station {
  href: string
  key: string
  id: string
  i: number
  title: string
  type: string
  step: string
  out: string
  family: string
  route: string
  parts: string[]
}
export interface Device {
  renderer: 'chemical'
  key: string
  title: string
  code: string
  slug: string
  category: string
  type: string
  desc: string
  search: string
  industry: number
  step: string
  input: string
  output: string
}
export interface Index {
  rows: Record<string, Station>
  equipment: Device[]
  labels: Record<string, string>
}
export interface Query {
  industry: number | 'bio' | null
  family: string
  word: string
}
export function filterCatalog(
  index: Index,
  query: Query,
  names: string[],
  clean: (s: string) => string,
) {
  const { industry, family, word } = query
  const stations = Object.values(index.rows).filter(
    (row) =>
      industry === null ||
      (industry === 'bio' ? row.id === '29c' : row.id.startsWith(String(industry))),
  )
  const devices = index.equipment.filter((item) => industry === null || item.industry === industry)
  const counts = new Map<string, number>()
  for (const { type } of [...stations, ...devices]) counts.set(type, (counts.get(type) ?? 0) + 1)
  const matches = (type: string, content: string) =>
    (!family || type === family) && clean(content).includes(word)
  return {
    counts,
    stations: stations.filter((r) =>
      matches(
        r.type,
        [
          r.key,
          r.step,
          r.title,
          r.out,
          r.route,
          r.family,
          ...r.parts,
          names[Number(r.id.slice(0, 2)) - 13],
        ].join(' '),
      ),
    ),
    devices: devices.filter((d) => matches(d.type, d.search)),
  }
}

export function stationView(route: Route, i: number) {
  const [step, title, output, observation, extra, side] = route.steps[i]
  const keyAt = (n: number) =>
    route.steps[n] ? route.id + '-' + String(n + 1).padStart(2, '0') : undefined
  return {
    key: keyAt(i)!,
    title,
    step,
    output,
    observation,
    extra,
    side,
    input: i ? route.steps[i - 1][2] : route.raw,
    route: route.title,
    number: String(i + 1).padStart(2, '0'),
    count: String(route.steps.length).padStart(2, '0'),
    previous: keyAt(i - 1),
    next: keyAt(i + 1),
    previousTitle: route.steps[i - 1]?.[1],
    nextTitle: route.steps[i + 1]?.[1],
    href: 'library.html#' + route.id + '/map/' + (i + 1),
  }
}
export type StationView = ReturnType<typeof stationView>
