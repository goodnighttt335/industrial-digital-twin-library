import graph from '../../web/process/dependencies.json'

type Topic = Exclude<keyof typeof graph, 'line' | 'export' | 'GLTFLoader'>
const routes: Record<string, Topic[]> = {
  '14a': ['dairy'],
  '16a': ['leaf'],
  '22a': ['paper'],
  '25a': ['plant'],
  '36a': ['auto'],
  '38a': ['machines', 'stackMotion'],
}

export function filesFor(id?: string) {
  const topics: Topic[] = id ? routes[id] ?? ['machines'] : []
  return new Set([...graph.line, ...topics.flatMap(key => graph[key])])
}

export function singleBundle() {
  return window.matchMedia('(max-width: 768px), (pointer: coarse)').matches
}

// Warm the browser module map. The actual import remains the only source of truth.
const requested = new Set<string>()
export function preloadLine(id?: string) {
  if (!document.createElement('link').relList.supports?.('modulepreload')) return
  for (const file of filesFor(id)) {
    if (requested.has(file)) continue
    const link = document.createElement('link')
    link.rel = 'modulepreload'
    link.href = 'process/' + file
    link.crossOrigin = 'anonymous'
    link.onerror = () => {
      requested.delete(file)
      link.remove()
    }
    requested.add(file)
    document.head.append(link)
  }
}

type Connection = { saveData?: boolean; effectiveType?: string }
export function mayWarm(hash: string, connection?: Connection) {
  return /^(#(all|sector\/[^/]+|equipment(\/[^/]+)?)?)?$/.test(hash) &&
    !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
}

// Only prepare shared code on visible desktop directories after the initial load.
export function scheduleLine(signal: AbortSignal) {
  const allowed = () => !signal.aborted && !document.hidden && !singleBundle() &&
    mayWarm(location.hash, (navigator as Navigator & { connection?: Connection }).connection)
  if (!allowed()) return
  const schedule = () => {
    let idle: number | undefined
    const warm = () => {
      if (!allowed()) return
      preloadLine()
      void import('@engine/process/line.js').then(module => {
        const surfaces = ['steel', 'paint', 'floor']
        const next = () => {
          if (!allowed() || !surfaces.length) return
          module.prepareSurface(surfaces.shift()!)
          if (surfaces.length) idle = window.requestIdleCallback(next)
        }
        if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(next)
      }).catch(() => { /* A speculative request must not interrupt the directory. */ })
    }
    const delay = window.setTimeout(() => {
      if (!allowed()) return
      if (typeof window.requestIdleCallback === 'function') {
        idle = window.requestIdleCallback(warm)
      } else warm()
    }, 180)
    signal.addEventListener('abort', () => {
      clearTimeout(delay)
      if (idle !== undefined) window.cancelIdleCallback(idle)
    }, { once: true })
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true, signal })
}
