import type { PageScope } from '../usePage'
import { notifyEngineTheme } from '../engine/theme'
export function install(scope: PageScope) {
  /* 良夜工业 · 正式双模昼夜图标切换（T04 日间冷瓷 ↔ T07 夜间黑曜石） */
  ;(() => {
    const KEY = 'ly27.studio.theme'
    const saved = localStorage.getItem(KEY) || 'light'

    const ICON_SUN =
      '<svg class="st-ico-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
    const ICON_MOON =
      '<svg class="st-ico-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'

    function renderIconState(el: Element | null, isDark: boolean) {
      if (!el) return
      el.innerHTML = isDark ? ICON_SUN : ICON_MOON
      el.setAttribute('aria-label', isDark ? '切换为日间模式' : '切换为夜间模式')
      el.setAttribute('title', isDark ? '切换为日间模式' : '切换为夜间模式')
      el.setAttribute('aria-pressed', String(isDark))
      el.classList.add('st-icon-toggle')
    }

    function applyTheme(mode: string) {
      const isDark = mode === 'dark'
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
      document.body?.classList.toggle('night', isDark)
      localStorage.setItem(KEY, isDark ? 'dark' : 'light')
      renderIconState(document.getElementById('stThemeToggle'), isDark)
      renderIconState(document.getElementById('night'), isDark)
      notifyEngineTheme(isDark ? 'dark' : 'light')
    }

    function injectHeaderToggle() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
      const header =
        document.querySelector('[data-view-actions]') || document.querySelector('header.unified')
      if (header && !header.querySelector('#stThemeToggle')) {
        const btn = document.createElement('button')
        btn.id = 'stThemeToggle'
        btn.type = 'button'
        btn.className = 'st-theme-toggle st-icon-toggle'
        renderIconState(btn, isDark)
        const bm = header.querySelector<HTMLElement>('#bookmarks')
        let wrap = header.querySelector('.st-header-actions')
        if (!wrap) {
          wrap = document.createElement('div')
          wrap.className = 'st-header-actions'
          header.appendChild(wrap)
        }
        wrap.appendChild(btn)
        if (bm) {
          bm.style.marginLeft = '0'
          wrap.appendChild(bm)
        }
      }
      const v03Night = document.getElementById('night')
      if (v03Night && !v03Night.classList.contains('st-icon-toggle')) {
        renderIconState(v03Night, isDark)
      }

      // 桌面端左侧导航栏展开/收起按钮（兼容 library.html .toolbar 与 equipment.html .crumb）
      const toolbar = document.querySelector('.toolbar') || document.querySelector('.crumb')
      const side = document.querySelector('.shell > aside')
      if (toolbar && side && !document.getElementById('stRailToggle')) {
        const rb = document.createElement('button')
        rb.id = 'stRailToggle'
        rb.type = 'button'
        rb.className = 'st-icon-toggle st-rail-toggle'
        rb.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>'
        rb.title = '展开或收起左侧导航栏'
        rb.setAttribute('aria-label', '展开或收起左侧导航栏')
        rb.setAttribute(
          'aria-expanded',
          String(!document.body.classList.contains('rail-collapsed')),
        )
        toolbar.insertBefore(rb, toolbar.firstChild)
      }
    }

    const RAIL_KEY = 'ly27.rail.collapsed'
    if (localStorage.getItem(RAIL_KEY) === '1') {
      document.body?.classList.add('rail-collapsed')
    }

    scope.listen(
      document,
      'click',
      (e) => {
        const target = e.target as Element | null
        const railBtn = target?.closest('#stRailToggle')
        if (railBtn) {
          e.preventDefault()
          e.stopPropagation()
          const collapsed = document.body.classList.toggle('rail-collapsed')
          railBtn.setAttribute('aria-expanded', String(!collapsed))
          localStorage.setItem(RAIL_KEY, collapsed ? '1' : '0')
          setTimeout(() => window.dispatchEvent(new Event('resize')), 240)
          return
        }
        if (target?.closest('#stThemeToggle') || target?.closest('#night')) {
          e.preventDefault()
          e.stopPropagation()
          const next =
            document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
          applyTheme(next)
        }
      },
      true,
    )

    scope.listen(document, 'click', (e) => {
      const ev = e as MouseEvent
      const box = ev.target as HTMLDialogElement | null
      if (!box || typeof box.matches !== 'function' || !box.matches('dialog[open]')) return
      const r = box.getBoundingClientRect()
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
        box.close()
    })
    scope.listen(window, 'storage', (e) => {
      const ev = e as StorageEvent
      if (ev.key === KEY && ev.newValue) applyTheme(ev.newValue)
    })
    applyTheme(saved)
    if (document.readyState === 'loading')
      scope.listen(document, 'DOMContentLoaded', () => {
        applyTheme(saved)
        injectHeaderToggle()
      })
    else injectHeaderToggle()
    scope.observe(document.body, injectHeaderToggle, { childList: true, subtree: true })
  })()
}
