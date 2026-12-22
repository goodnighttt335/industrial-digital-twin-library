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
