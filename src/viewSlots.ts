import { createRoot, type Root } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { createElement, type FunctionComponent } from 'react'

// Scene controllers need the canvas host immediately after rendering.
const outlets = new Map<string, Root>()
export function dispose(...slots: string[]) {
  for (const key of slots) {
    outlets.get(key)?.unmount()
    outlets.delete(key)
  }
}
export function disposeAll() {
  dispose(...Array.from(outlets.keys()).reverse())
}
export function mount<P extends object>(
  key: string,
  host: Element,
  component: FunctionComponent<P>,
  props: P,
) {
  dispose(key)
  const root = createRoot(host)
  outlets.set(key, root)
  flushSync(() => root.render(createElement(component, props)))
}
