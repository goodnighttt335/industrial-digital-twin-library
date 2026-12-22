import { create } from 'zustand'
export function readPins(key = 'ly27.extra'): (string | number)[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(data)
      ? data.filter((v) => typeof v === 'string' || Number.isInteger(v))
      : []
  } catch {
    return []
  }
}

export const usePins = create<{ ids: (string | number)[]; toggle: (id: string) => boolean }>(
  (set, get) => ({
    ids: readPins(),
    toggle(id) {
      const { ids } = get()
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
      try {
        localStorage.setItem('ly27.extra', JSON.stringify(next))
        set({ ids: next })
        return true
      } catch {
        return false
      }
    },
  }),
)
