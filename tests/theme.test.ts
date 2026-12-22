import { describe, expect, it } from 'vitest'
import { subscribeEngineTheme } from '../src/engine/theme'
import { useTheme } from '../src/stores/theme'

describe('useTheme store', () => {
  it('在 light 与 dark 之间切换并广播给三维引擎主题总线', () => {
    const controller = new AbortController()
    const seen: string[] = []
    subscribeEngineTheme((mode) => seen.push(mode), controller.signal)

    useTheme.getState().setMode('light')
    expect(useTheme.getState().mode).toBe('light')

    useTheme.getState().toggle()
    expect(useTheme.getState().mode).toBe('dark')

    useTheme.getState().toggle()
    expect(useTheme.getState().mode).toBe('light')

    controller.abort()
    expect(seen).toEqual(['light', 'dark', 'light'])
  })
})
