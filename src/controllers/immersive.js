export function install(scope) {
  // Shared exit for standalone 3D workspaces. In-page station views use returnToList.
  ;(() => {
    const header = document.querySelector('body>header')
    const back = document.createElement('a')
    back.className = 'sceneBack'
    back.title = '返回上一级'
    back.setAttribute('aria-label', back.title)
    document.body.prepend(back)
    const legacy = header?.querySelector('a:not(.brand)')
    const fallback = document.querySelector('#return,#back') || legacy
    const token = new URLSearchParams(location.search).get('via')
    let record
    try {
      if (token) record = JSON.parse(sessionStorage.getItem('ly27.back.' + token))
    } catch {}
    const known = record && ['library.html', 'equipment.html'].includes(record.path)
    const destination = () =>
      known
        ? '../' + record.path + '?resume=' + encodeURIComponent(token) + record.hash
        : fallback?.href || '../equipment.html'
    back.href = destination()
    back.onclick = (e) => {
      back.href = destination()
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const nav = window.navigation,
        prev = nav?.entries()[nav.currentEntry.index - 1]?.url
      if (
        known &&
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
      document.querySelector('footer').append(header.querySelector('.right'))
    }
    if (document.body.classList.contains('hxScene')) {
      const actions = document.createElement('div')
      actions.className = 'hxActions'
      actions.append(...header.querySelectorAll('button,.push'))
      document.querySelector('aside').prepend(actions)
    }
  })()
}
