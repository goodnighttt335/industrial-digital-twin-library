import { matchPath } from 'react-router'
const paths = {
  home: '/',
  overview: '/all',
  cases: '/cases',
  sector: '/sector/:code',
  machine: '/machine/:key',
  pinned: '/pinned',
  item: '/item/:key',
}
export function resolve(hash: string): {
  name: string
  params: Record<string, string | undefined>
} {
  const pathname = '/' + hash.replace(/^#?\/?/, '')
  for (const [name, pattern] of Object.entries(paths)) {
    const match = matchPath(pattern, pathname)
    if (match) return { name, params: match.params }
  }
  const catalog = matchPath('/:section/:industry?', pathname)
  if (catalog && ['flow', 'training', 'equipment'].includes(catalog.params.section!)) {
    const { section, industry } = catalog.params
    return { name: 'catalog', params: industry ? { section, industry } : { section } }
  }
  const process = matchPath('/:routeId/:mode?/:step?', pathname)
  if (process && /^\d{2}[a-z]$/.test(process.params.routeId!))
    return { name: 'process', params: process.params }
  return { name: 'unknown', params: {} }
}
export function createNavigation(refresh: () => void) {
  const listeners = new Set<() => void>()
  function change() {
    refresh()
    for (const callback of listeners) callback()
  }
  window.addEventListener('popstate', change)
  function go(hash: string, replace = false, state?: unknown) {
    if (location.hash !== hash) {
      if (replace) history.replaceState(state ?? null, '', hash)
      else history.pushState(state ?? null, '', hash)
    }
    change()
  }
  function track(hash: string) {
    if (location.hash !== hash) history.replaceState(history.state, '', hash)
  }
  return {
    resolve,
    go,
    track,
    ready: Promise.resolve(),
    back: () => history.back(),
    afterNavigation(callback: () => void) {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },
    dispose() {
      listeners.clear()
      window.removeEventListener('popstate', change)
    },
  }
}
