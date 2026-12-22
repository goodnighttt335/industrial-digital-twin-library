import type { Disposable } from './types'

/**
 * 资源作用域与幂等生命周期管理器。
 * 借鉴自 `12_智慧汽车总装车间/scripts/factory-twin/src/engine/scope.ts`，
 * 使用结构化 `Disposable` 接口以避免在非 Three 场景模块中引入额外运行时体积。
 */
export class SceneScope {
  private readonly controller = new AbortController()
  private readonly cleanup: (() => void)[] = []
  private readonly resources = new Set<Disposable>()
  private readonly frames = new Set<number>()
  private closed = false

  readonly signal: AbortSignal = this.controller.signal

  get isClosed() {
    return this.closed
  }

  track<T extends Disposable>(resource: T): T {
    if (this.closed) {
      resource.dispose()
      throw new Error('SceneScope already disposed')
    }
    this.resources.add(resource)
    return resource
  }

  onDispose(fn: () => void) {
    if (this.closed) {
      fn()
      return
    }
    this.cleanup.push(fn)
  }

  listen(
    target: EventTarget,
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: AddEventListenerOptions | boolean,
  ) {
    if (this.closed) return
    const opts: AddEventListenerOptions =
      typeof options === 'boolean'
        ? { capture: options, signal: this.signal }
        : { ...options, signal: this.signal }
    target.addEventListener(type, handler, opts)
  }

  raf(callback: FrameRequestCallback): number {
    if (this.closed) return 0
    const id = requestAnimationFrame((now) => {
      this.frames.delete(id)
      if (!this.closed) callback(now)
    })
    this.frames.add(id)
    return id
  }

  cancelRaf(id: number) {
    if (this.frames.delete(id)) cancelAnimationFrame(id)
  }

  dispose() {
    if (this.closed) return
    this.closed = true
    this.controller.abort()
    for (const id of this.frames) cancelAnimationFrame(id)
    this.frames.clear()
    for (let i = this.cleanup.length - 1; i >= 0; i--) {
      this.cleanup[i]()
    }
    this.cleanup.length = 0
    for (const resource of this.resources) resource.dispose()
    this.resources.clear()
  }

  stats() {
    return {
      closed: this.closed,
      resources: this.resources.size,
      cleanup: this.cleanup.length,
      frames: this.frames.size,
    }
  }
}
