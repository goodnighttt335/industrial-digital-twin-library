import type { EngineTheme, EngineThemePalette } from './types'

export const ENGINE_THEME_EVENT = 'ly27:theme-change'

/** 昼夜双主题三维配色令牌（阿尔卑斯冷瓷 ↔ 黑曜香槟金） */
export const ENGINE_PALETTES: Record<EngineTheme, EngineThemePalette> = {
  light: {
    mode: 'light',
    outlineA: [0.06, 0.16, 0.31],
    outlineB: [0.14, 0.31, 0.56],
    shadowColor: 0x334864,
    shadowOpacity: 0.28,
    sunScale: 1.0,
    envIntensity: 0.98,
  },
  dark: {
    mode: 'dark',
    outlineA: [0.55, 0.44, 0.25],
    outlineB: [0.88, 0.77, 0.56],
    shadowColor: 0x05070a,
    shadowOpacity: 0.46,
    sunScale: 0.86,
    envIntensity: 0.78,
  },
}

const listeners = new Set<(mode: EngineTheme) => void>()

export function getEngineTheme(): EngineTheme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export function getEnginePalette(mode: EngineTheme = getEngineTheme()): EngineThemePalette {
  return ENGINE_PALETTES[mode]
}

export function notifyEngineTheme(mode: EngineTheme) {
  for (const listener of listeners) listener(mode)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<EngineTheme>(ENGINE_THEME_EVENT, { detail: mode }))
  }
}

export function subscribeEngineTheme(
  listener: (mode: EngineTheme) => void,
  signal?: AbortSignal,
): () => void {
  listeners.add(listener)
  const unsubscribe = () => {
    listeners.delete(listener)
  }
  if (signal) {
    if (signal.aborted) unsubscribe()
    else signal.addEventListener('abort', unsubscribe, { once: true })
  }
  return unsubscribe
}
