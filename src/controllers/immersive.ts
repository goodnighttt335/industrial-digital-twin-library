import type { PageScope } from '../usePage'

interface BackRecord {
  path: string
  hash: string
  label?: string
}

interface NavEntry {
  url?: string
}
interface BrowserNavigation {
  entries(): NavEntry[]
  currentEntry: { index: number }
}

export function install(_scope: PageScope) {
  // Shared exit for standalone 3D workspaces. In-page station views use returnToList.
  const header = document.querySelector<HTMLElement>('body>header')
  const back = document.createElement('a')
  back.className = 'sceneBack'
  back.title = '返回上一级'
  back.setAttribute('aria-label', back.title)
  document.body.prepend(back)
  const legacy = header?.querySelector<HTMLAnchorElement>('a:not(.brand)')
  const fallback = document.querySelector<HTMLAnchorElement>('#return,#back') || legacy
  const token = new URLSearchParams(location.search).get('via')
  let record: BackRecord | undefined
  try {
    if (token) record = JSON.parse(sessionStorage.getItem('ly27.back.' + token) || 'null') || undefined
  } catch {}
  const known = !!(record && token && ['library.html', 'equipment.html'].includes(record.path))
  const destination = () =>
    known && record && token
      ? '../' + record.path + '?resume=' + encodeURIComponent(token) + record.hash
      : fallback?.href || '../equipment.html'
  back.href = destination()
  back.onclick = (e: MouseEvent) => {
    back.href = destination()
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const nav = (window as Window & { navigation?: BrowserNavigation }).navigation
    const prev = nav?.entries()[nav.currentEntry.index - 1]?.url
    if (
      known &&
      record &&
      prev &&
      new URL(prev).pathname === new URL(back.href).pathname &&
      new URL(prev).hash === record.hash
    ) {
      e.preventDefault()
      history.back()
    } else if (known) {
      e.preventDefault()
      location.replace(back.href)
    }
  }
  if (document.body.classList.contains('legacyScene')) {
    const right = header?.querySelector('.right')
    const footer = document.querySelector('footer')
    if (footer && right) footer.append(right)
  }
  if (document.body.classList.contains('hxScene')) {
    const aside = document.querySelector('aside')
    if (header && aside) {
      const actions = document.createElement('div')
      actions.className = 'hxActions'
      actions.append(...header.querySelectorAll('button,.push'))
      aside.prepend(actions)
    }
  }
}
