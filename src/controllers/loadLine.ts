import { preloadLine, singleBundle } from '../engine/preload'
type Engine = typeof import('@engine/process/line.js')

export async function loadLine(
  id: string,
  active: () => boolean,
  host: HTMLElement,
): Promise<Engine | null> {
  // A slow dynamic import can still resolve. Never discard it on a timer.
  const timer = window.setTimeout(() => {
    if (!active() || !host.isConnected) return
    const loader = host.querySelector<HTMLElement>('.ly-reveal')
    if (!loader) return
    const status = loader.querySelector('span')
    if (status) status.textContent = '加载较慢，正在继续等待…'
    loader.parentElement?.setAttribute('aria-label', '三维资源仍在加载')
    const button = document.createElement('button')
    button.textContent = '刷新重试'
    button.style.cssText = 'pointer-events:auto;margin-top:10px;padding:6px 14px;border-radius:18px;font-size:13px'
    button.onclick = () => location.reload()
    loader.parentElement?.removeAttribute('aria-hidden')
    loader.removeAttribute('aria-hidden')
    loader.append(button)
  }, 8000)
  try {
    const mobile = singleBundle()
    if (!mobile) preloadLine(id)
    const module = mobile
      ? await import('@engine/process/mobile-line.js')
      : await import('@engine/process/line.js')
    if (!active()) return null
    await module.prepare(id)
    return active() ? module : null
  } finally {
    window.clearTimeout(timer)
  }
}

export function failureMessage(error: unknown, rendering: boolean) {
  if (!rendering) return navigator.onLine
    ? '三维模块载入失败，请刷新重试'
    : '当前已离线，请联网后重试'
  return error instanceof Error && /WebGL|graphics context/i.test(error.message)
    ? '浏览器未能启动 WebGL，请关闭其他三维页面后重试'
    : '三维场景初始化失败，请重试'
}

export function showRetry(host: HTMLElement, message: string) {
  host.removeAttribute('aria-busy')
  const notice = document.createElement('div')
  notice.style.cssText = 'position:absolute;inset:25% 0;display:grid;place-content:center;justify-items:center;gap:12px;text-align:center;z-index:3'
  notice.setAttribute('role', 'alert')
  notice.textContent = message
  const button = document.createElement('button')
  button.textContent = '重新加载'
  button.style.cssText = 'padding:10px 20px;border-radius:24px;background:#183969;color:white;pointer-events:auto'
  button.onclick = () => location.reload()
  notice.append(button)
  host.replaceChildren(notice)
}
