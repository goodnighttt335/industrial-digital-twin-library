import { useLayoutEffect } from 'react'
import { disposeAll } from './viewSlots'
type Release = void | (() => void)

export class PageScope {
  private lifetime = new AbortController()
  readonly signal = this.lifetime.signal
  listen(
    target: EventTarget,
    name: string,
    listener: EventListener,
    options: boolean | AddEventListenerOptions = false,
  ) {
    const config = typeof options === 'boolean' ? { capture: options } : options
    target.addEventListener(name, listener, { ...config, signal: this.signal })
  }
  observe(target: Node, callback: MutationCallback, options: MutationObserverInit) {
    if (this.signal.aborted) return
    const observer = new MutationObserver(callback)
    observer.observe(target, options)
    this.signal.addEventListener('abort', () => observer.disconnect(), { once: true })
  }
  close() {
    this.lifetime.abort()
  }
}
export function usePage(start: (scope: PageScope) => Promise<Release>) {
  useLayoutEffect(() => {
    const scope = new PageScope()
    let release: Release
    // Run the imperative Three.js bridge after React finishes its commit.
    queueMicrotask(async () => {
      if (scope.signal.aborted) return
      try {
        const clean = await start(scope)
        if (scope.signal.aborted) clean?.()
        else release = clean
      } catch (error) {
        scope.close()
        console.error(error)
        const notice = document.createElement('p')
        notice.setAttribute('role', 'alert')
        notice.textContent = '页面初始化失败，请检查静态资源与 WebGL 支持后刷新。'
        document.body.prepend(notice)
      }
    })
    return () => {
      scope.close()
      release?.()
      queueMicrotask(disposeAll)
    }
  }, [])
}
