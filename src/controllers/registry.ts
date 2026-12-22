import * as TwinUI from '../main'
import * as TwinEngine from '@engine/process/line.js'
import { processBook } from '../../web/process/routes'
import type { Route } from '../domain/catalog'
// Shared process bindings. A family is a teaching mechanism, not a vendor model.
export const registry = (() => {
  // The stage stays opaque until its own first draw, never over the rendered device.
  function settle(host: HTMLElement, error?: string) {
    if (!host.hasAttribute('aria-busy')) return
    host.removeAttribute('aria-busy')
    if (error) host.textContent = error
    else host.querySelector('.st-loader')?.remove()
  }
  const index = TwinUI.createRegistry(
    processBook.routes as unknown as Record<string, Route>,
    TwinEngine.plan,
  )
  return { ...index, settle, panel: (key: string) => TwinUI.linksFor(index, key) }
})()
