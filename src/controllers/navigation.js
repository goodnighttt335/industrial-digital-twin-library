import * as TwinUI from '../main'
import { processBook } from '../../web/process/routes'
import { actions, more, order, flowIds } from './catalog'
import { registry } from './registry'
export function installNavigation(
  scope,
  {
    atlas,
    router,
    action,
    openDevice,
    currentStation,
    catalogueState,
    rememberPage,
    readSection,
    player,
    restore,
    render,
  },
) {
  const pins = TwinUI.readPins
  ;(() => {
    const equipment = !!atlas,
      root = document.getElementById('sheet') || document.createElement('dialog')
    root.className = 'favoritesBox'
    document.body.append(root)
    function openSaved() {
      const groups = [[], [], [], []]
      function add(g, url, title) {
        groups[g].push({ href: url, title })
      }
      for (const id of pins('ly27.routes.v5')) {
        const route = processBook.routes[id]
        if (route?.title) add(0, 'library.html#' + route.id, route.title)
      }
      for (const i of pins('ly27.atlas.pins')) {
        if (!order.includes(i)) continue
        const row = more[i - 3]
        add(
          flowIds.includes(i) ? 2 : 1,
          row ? row[4] : 'equipment.html#item/' + i,
          row ? row[1] : ['滚筒式 AGV', '动力滚筒输送机', '线边料箱交接'][i],
        )
      }
      for (const id of pins()) {
        if (Object.hasOwn(registry.deviceByKey, id)) {
          const item = registry.deviceByKey[id]
          add(1, 'equipment.html#machine/' + id, item.title + ' · ' + item.code)
        } else if (/^task\d+$/.test(id)) {
          const a = actions[+id.slice(4)]
          if (a) add(3, a[3], a[0])
        } else if (/^\d\d[a-z]-\d\d$/.test(id)) {
          const [key, j] = id.split('-'),
            r = processBook.routes[key],
            s = r?.steps[+j - 1]
          if (s) add(1, 'equipment.html#machine/' + id, s[1] + ' · ' + r.title)
        }
      }
      TwinUI.favorites(root, { groups })
      root.querySelector('.exit').onclick = () => root.close()
      if (!root.open) root.showModal()
    }
    function fromHash() {
      if (!equipment) return
      const {
        name: kind,
        params: { key: id },
      } = router.resolve(location.hash)
      if (kind === 'pinned') openSaved()
      if (kind === 'item' && ['0', '1', '2'].includes(id)) action(['dev:0', 'dev:1', 'flow'][+id])
    }
    router?.afterNavigation(fromHash)
    queueMicrotask(fromHash)
    scope.listen(
      document,
      'click',
      (e) => {
        if (e.target.closest('#bookmarks')) {
          if (!equipment) player.pause()
          openSaved()
          return
        }
        const a = e.target.closest('a')
        if (!a) return
        if (root.contains(a)) {
          root.close()
          if (equipment && a.hash.startsWith('#machine/') && a.hash !== location.hash) {
            e.preventDefault()
            openDevice(a.hash.slice(9))
            return
          }
          if (equipment && a.hash === location.hash) {
            e.preventDefault()
            fromHash()
            return
          }
        }

        const url = new URL(a.href, location.href)
        if (url.origin !== location.origin) return
        const machine =
          !equipment && url.pathname.endsWith('/equipment.html') && url.hash.startsWith('#machine/')
        if (
          !machine &&
          !/\/(v03\/(index|course|atlas)|(stack|refinery|exchanger)\/index)\.html$/.test(
            url.pathname,
          )
        )
          return
        const token = Math.random().toString(36).slice(2)
        const record = {
          path: equipment ? 'equipment.html' : 'library.html',
          hash: location.hash,
          via: new URLSearchParams(location.search).get('via'),
          label: equipment ? (atlas.section === 'training' ? 'PLC 实训' : '三维设备') : '行业工艺',
          offset: scrollY,
        }
        if (equipment) {
          record.state = currentStation() ? history.state : catalogueState()
          rememberPage()
        } else if (document.getElementById('theater')) {
          player.pause()
          record.play = player.snapshot()
          record.label = '原工序'
        }
        try {
          const recent = Object.keys(sessionStorage).filter((k) => k.startsWith('ly27.back.'))
          if (recent.length >= 60) sessionStorage.removeItem(recent[0])
          sessionStorage.setItem('ly27.back.' + token, JSON.stringify(record))
          url.searchParams.set('via', token)
          a.href = url.href
        } catch {}
      },
      true,
    )
    const token = new URLSearchParams(location.search).get('resume')
    if (token) {
      try {
        const saved = JSON.parse(sessionStorage.getItem('ly27.back.' + token))
        history.replaceState(
          saved.state || null,
          '',
          location.pathname +
            (saved.via ? '?via=' + encodeURIComponent(saved.via) : '') +
            location.hash,
        )
        if (equipment) readSection(saved.state)
        else {
          restore(saved.play)
          render()
          requestAnimationFrame(() => scrollTo(0, saved.offset))
        }
      } catch {}
    }
  })()
}
