import { create } from 'zustand'
import { notifyEngineTheme } from '../engine/theme'
import type { EngineTheme } from '../engine/types'

export const THEME_STORAGE_KEY = 'ly27.studio.theme'

export function readStoredTheme(): EngineTheme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function applyDomTheme(mode: EngineTheme) {
  const isDark = mode === 'dark'
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode)
    document.body?.classList.toggle('night', isDark)
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {}
  notifyEngineTheme(mode)
}

interface ThemeStore {
  mode: EngineTheme
  setMode: (mode: EngineTheme) => void
  toggle: () => void
}

export const useTheme = create<ThemeStore>((set, get) => ({
  mode: readStoredTheme(),
  setMode(mode) {
    applyDomTheme(mode)
    set({ mode })
  },
  toggle() {
    const next: EngineTheme = get().mode === 'dark' ? 'light' : 'dark'
    applyDomTheme(next)
    set({ mode: next })
  },
}))
