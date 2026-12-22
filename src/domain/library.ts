import type { Route } from './catalog'
export interface Article extends Route {
  category: string
  trace: string
  q: string
  answer: string
  points: number[]
}
export type SourceLink = { title: string; url: string; note: string }
export const z = (i: number) => String(i).padStart(2, '0')
export const preview = (v: Route) =>
  'process/stations/' + v.id + '-' + z(Math.ceil(v.steps.length / 2)) + '.webp'
