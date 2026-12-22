type Engine = typeof import('@engine/process/line.js')

export async function loadLine(id: string, active: () => boolean): Promise<Engine | null> {
  let expired = false
  let timer: number | undefined
  const load = async () => {
    const module = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches
      ? await import('@engine/process/mobile-line.js')
      : await import('@engine/process/line.js')
    if (expired || !active()) return null
    await module.prepare(id)
    return module
  }
  try {
    return await Promise.race([
      load(),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => {
          expired = true
          reject(new Error('三维资源请求超时'))
        }, 15000)
      }),
    ])
  } finally {
    window.clearTimeout(timer)
  }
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
