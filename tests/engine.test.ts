import { describe, expect, it, vi } from 'vitest'
import { SceneScope } from '../src/engine/scope'
import { SwitchGate } from '../src/engine/switchGate'
import {
  ENGINE_PALETTES,
  getEnginePalette,
  notifyEngineTheme,
  subscribeEngineTheme,
} from '../src/engine/theme'

describe('SceneScope', () => {
  it('幂等执行 dispose 并逆序清理回调与资源', () => {
    const scope = new SceneScope()
    const order: string[] = []
    scope.onDispose(() => order.push('first'))
    scope.onDispose(() => order.push('second'))
    scope.track({ dispose: () => order.push('resource') })

    expect(scope.stats()).toEqual({ closed: false, resources: 1, cleanup: 2, frames: 0 })

    scope.dispose()
    scope.dispose()

    expect(scope.isClosed).toBe(true)
    expect(scope.signal.aborted).toBe(true)
    expect(order).toEqual(['second', 'first', 'resource'])
    expect(scope.stats()).toEqual({ closed: true, resources: 0, cleanup: 0, frames: 0 })
  })

  it('已关闭后登记的回调与资源会立即释放', () => {
    const scope = new SceneScope()
    scope.dispose()

    const cleanup = vi.fn()
    scope.onDispose(cleanup)
    expect(cleanup).toHaveBeenCalledTimes(1)

    const dispose = vi.fn()
    expect(() => scope.track({ dispose })).toThrow('SceneScope already disposed')
    expect(dispose).toHaveBeenCalledTimes(1)
  })
})

describe('SwitchGate', () => {
  it('只允许最后一次导航提交，自动作废旧任务', () => {
    const gate = new SwitchGate()
    const first = gate.begin()
    expect(first.current()).toBe(true)

    const second = gate.begin()
    expect(first.current()).toBe(false)
    expect(first.signal.aborted).toBe(true)
    expect(second.current()).toBe(true)

    gate.cancel()
    expect(second.current()).toBe(false)
    expect(second.signal.aborted).toBe(true)
  })
})

describe('Engine theme bus', () => {
  it('昼夜配色令牌保持日间普鲁士蓝与夜间香槟金一致', () => {
    expect(ENGINE_PALETTES.light.shadowOpacity).toBeLessThan(ENGINE_PALETTES.dark.shadowOpacity)
    expect(getEnginePalette('light').outlineB[2]).toBeGreaterThan(
      getEnginePalette('light').outlineB[0],
    )
    expect(getEnginePalette('dark').outlineB[0]).toBeGreaterThan(
      getEnginePalette('dark').outlineB[2],
    )
  })

  it('订阅主题变更并支持 AbortSignal 自动退订', () => {
    const controller = new AbortController()
    const received: string[] = []
    subscribeEngineTheme((mode) => received.push(mode), controller.signal)

    notifyEngineTheme('dark')
    notifyEngineTheme('light')
    controller.abort()
    notifyEngineTheme('dark')

    expect(received).toEqual(['dark', 'light'])
  })
})
