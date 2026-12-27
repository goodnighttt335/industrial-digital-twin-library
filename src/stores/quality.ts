import { create } from 'zustand'
import type { ModelQuality } from '../engine/types'

const key = 'ly27.station.quality'

function initial(): ModelQuality {
  try {
    return localStorage.getItem(key) === 'fine' ? 'fine' : 'smooth'
  } catch {
    return 'smooth'
  }
}

// Share a preference, never the Three.js renderer or scene graph.
export const useQuality = create<{ mode: ModelQuality; choose: (mode: ModelQuality) => void }>(
  (set, get) => ({
    mode: initial(),
    choose(mode) {
      if (mode === get().mode) return
      set({ mode })
      try {
        localStorage.setItem(key, mode)
      } catch {
        // The selection still applies for this page if storage is unavailable.
      }
    },
  }),
)
