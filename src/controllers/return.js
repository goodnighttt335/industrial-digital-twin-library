export function install(scope) {
  ;(() => {
    const token = new URLSearchParams(location.search).get('via')
    let saved
    try {
      if (token) saved = JSON.parse(sessionStorage.getItem('ly27.back.' + token))
    } catch {}
    const links = document.querySelectorAll(
      'header a[href="../library.html"],nav a[href="../library.html"]',
    )
    const back = links[links.length - 1]
    if (!back) return
    const ok = saved && ['library.html', 'equipment.html'].includes(saved.path)
    back.href = ok
      ? '../' + saved.path + '?resume=' + encodeURIComponent(token) + saved.hash
      : '../equipment.html'
    back.textContent = '‹ 返回' + (ok ? saved.label : '三维设备')
    if (links.length > 1) {
      links[0].href = '../library.html#all'
      links[0].title = '行业工艺'
    }
    scope.listen(
      document,
      'click',
      (e) => {
        const a = e.target.closest('a')
        if (!a || !ok) return
        const u = new URL(a.href)
        if (/\/v03\/(course|atlas|index|compare)\.html$/.test(u.pathname)) {
          u.searchParams.set('via', token)
          a.href = u.href
        }
      },
      true,
    )
  })()
}
