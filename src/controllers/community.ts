import { registry } from './registry'
import { industries } from './data'
import { processBook } from '../../web/process/routes'
import type { PageScope } from '../usePage'

const routes = processBook.routes as Record<string, { steps: string[][] }>
const deviceByKey = registry.deviceByKey as Record<string, { industry?: number }>

export const STAR_CACHE_KEY = 'ly27.github.stars.v1'
export const STAR_TTL_MS = 6 * 60 * 60 * 1000
export const STAR_BACKOFF_MS = 30 * 60 * 1000

type StarCache = { stars?: number; expires: number }

export function readStarCache(storage: Pick<Storage, 'getItem'>, now = Date.now()): StarCache | null {
  try {
    const raw = storage.getItem(STAR_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StarCache>
    if (typeof parsed.expires !== 'number' || parsed.expires <= now) return null
    if (parsed.stars !== undefined && !Number.isInteger(parsed.stars)) return null
    return { stars: parsed.stars, expires: parsed.expires }
  } catch {
    return null
  }
}

export function writeStarCache(
  storage: Pick<Storage, 'setItem'>,
  stars: number | undefined,
  ttlMs: number,
  now = Date.now(),
) {
  try {
    storage.setItem(STAR_CACHE_KEY, JSON.stringify({ stars, expires: now + ttlMs }))
  } catch {
    // 隐私模式或存储空间不足时静默忽略
  }
}

export function install(scope: PageScope) {
  const owner = 'goodnighttt335'
  const repo = 'industrial-digital-twin-library'
  const github = 'https://github.com/' + owner + (repo ? '/' + repo : '')
  const external = (url: string, text: string) =>
    '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + text + ' ↗</a>'
  const local = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(location.hostname)
  const dialog = document.createElement('dialog')
  const toast = document.createElement('div')
  dialog.id = 'lyDialog'
  dialog.setAttribute('aria-labelledby', 'lyHeading')
  toast.id = 'lyToast'
  toast.role = 'status'
  document.body.append(dialog, toast)
  let timer: ReturnType<typeof setTimeout> | undefined
  let stars = ''

  function notify(text: string) {
    clearTimeout(timer)
    toast.textContent = text
    timer = setTimeout(() => {
      toast.textContent = ''
    }, 3200)
  }

  const svg = (d: string) =>
    '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    d +
    '"/></svg>'

  function mount() {
    const actions = document.querySelector('header.unified .st-header-actions')
    if (!actions || actions.querySelector('.lyGit')) return
    const logo = actions.closest('header')?.querySelector<HTMLElement>('#brand,.logo')
    if (logo) {
      logo.dataset.ly = 'about'
      logo.title = '关于良夜工业 · 更新日志'
      logo.setAttribute('aria-haspopup', 'dialog')
    }
    actions.insertAdjacentHTML(
      'afterbegin',
      '<a class="lyGit" aria-label="' +
        (repo ? '项目 GitHub' : '作者 GitHub') +
        '" href="' +
        github +
        '" target="_blank" rel="noopener noreferrer">' +
        svg(
          'M9 21v-3c-4 1-4-2-6-2M15 21v-4c0-1-.2-1.5-.8-2 4-.5 6-2 6-6 0-1.2-.4-2.3-1.3-3.2.2-1 .2-2-.2-3-1.6 0-3 .7-4 1.4a13 13 0 0 0-5.4 0C8.3 3.5 7 2.8 5.4 2.8c-.5 1-.5 2-.2 3C4.3 6.7 4 7.8 4 9c0 4 2 5.5 6 6-.7.5-1 1.3-1 2',
        ) +
        '<span>' +
        (repo ? 'GitHub' : '作者 GitHub') +
        stars +
        '</span></a><button data-ly="copy" aria-label="复制页面链接" title="复制页面链接">' +
        svg(
          'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
        ) +
        '</button><button data-ly="about" aria-label="关于项目与更新日志" title="关于项目与更新日志">' +
        svg('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7.5v.2') +
        '</button>',
    )
  }

  mount()
  scope.observe(document.body, mount, { childList: true, subtree: true })

  if (repo && !local) {
    const cached = readStarCache(localStorage)
    if (cached) {
      if (Number.isInteger(cached.stars)) {
        stars = ' ☆ ' + cached.stars
        const el = document.querySelector('.lyGit span')
        if (el) el.textContent = 'GitHub' + stars
      }
    } else {
      fetch('https://api.github.com/repos/' + owner + '/' + repo, { referrerPolicy: 'no-referrer' })
        .then((r) => {
          if (!r.ok) {
            writeStarCache(localStorage, undefined, STAR_BACKOFF_MS)
            return null
          }
          return r.json() as Promise<{ stargazers_count?: number }>
        })
        .then((d) => {
          if (!d || !Number.isInteger(d.stargazers_count)) return
          writeStarCache(localStorage, d.stargazers_count, STAR_TTL_MS)
          stars = ' ☆ ' + d.stargazers_count
          const el = document.querySelector('.lyGit span')
          if (el) el.textContent = 'GitHub' + stars
        })
        .catch(() => {
          writeStarCache(localStorage, undefined, STAR_BACKOFF_MS)
        })
    }
  }

  function show(title: string, html: string) {
    dialog.innerHTML =
      '<div class="lyHead"><img width="26" height="26" src="favicon.svg" alt="">良夜工业<button data-ly="close" aria-label="关闭">×</button></div><h2 id="lyHeading">' +
      title +
      '</h2>' +
      html
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }

  async function copy(text: string, msg: string) {
    try {
      await navigator.clipboard.writeText(text)
      if (dialog.open) dialog.close()
      notify(msg)
    } catch {
      show(
        '手动复制',
        '<p>浏览器未允许写入剪贴板，请复制下方内容。</p><textarea readonly aria-label="待复制内容"></textarea>',
      )
      const box = dialog.querySelector<HTMLTextAreaElement>('textarea')
      if (box) {
        box.value = text
        box.select()
      }
    }
  }

  function feedback() {
    const [section, key] = location.hash.slice(1).split('/')
    const code =
      section === 'machine'
        ? (deviceByKey[key]?.industry ?? Number(key?.slice(0, 2)))
        : Number(section.slice(0, 2))
    const industry = industries.find(([id]) => Number(id) === code)?.[1]
    const station = routes[section]?.steps[Number(location.hash.split('/')[2]) - 1]?.[0]
    const context = [industry, document.title.split(' · 良夜工业')[0], station]
      .filter(Boolean)
      .join(' / ')
    show(
      '纠错与建议',
      '<p id="lyContext"></p><label>反馈类型<select><option>工艺资料纠错</option><option>模型结构问题</option><option>建议新增设备</option><option>补充行业资料</option><option>参与开发</option></select></label><label>具体说明<textarea maxlength="900" placeholder="请说明问题、建议和资料来源，避免填写非公开信息。"></textarea></label><p>' +
        (repo
          ? '打开 GitHub 后确认内容，再自行提交。'
          : '仓库尚未公开。复制后可自行转交作者，不会自动发送。') +
        '</p><button class="lyPrimary" data-ly="draft">' +
        (repo ? '在 GitHub 起草 Issue ↗' : '复制反馈内容') +
        '</button>',
    )
    const ctxEl = dialog.querySelector('#lyContext')
    if (ctxEl) ctxEl.textContent = context
    const draftBtn = dialog.querySelector<HTMLButtonElement>('[data-ly=draft]')
    if (draftBtn)
      draftBtn.onclick = () => {
        const subject =
          (dialog.querySelector<HTMLSelectElement>('select')?.value || '') + ' · ' + context
        const body =
          (local ? location.pathname.split('/').pop() : location.origin + location.pathname) +
          location.hash +
          '\n' +
          (dialog.querySelector<HTMLTextAreaElement>('textarea')?.value.trim() || '')
        if (repo)
          window.open(
            github + '/issues/new?' + new URLSearchParams({ title: subject, body }),
            '_blank',
            'noopener,noreferrer',
          )
        else copy(subject + '\n' + body, '反馈已复制，尚未发送')
      }
  }

  function about() {
    const metrics: [number, string][] = [
      [industries.filter((x) => typeof x[0] === 'number').length, '制造业大类'],
      [Object.keys(routes).length, '工艺路线'],
      [Object.keys(registry.rows).length, '三维工位'],
      [registry.equipment.length, '专题设备'],
    ]
    show(
      '工业数字孪生库',
      '<p>从一批原料出发，沿工序追踪产出，拆开设备看清机构如何配合。部分工位共用教学模型，演示不连接现场设备。</p><div class="lyStats">' +
        metrics.map(([n, label]) => '<div><b>' + n + '</b>' + label + '</div>').join('') +
        '</div><h3>开放与协作</h3><p>原创代码采用 MIT，原创模型与预览图采用 ' +
        external('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0') +
        '。第三方内容沿用原许可。</p><p>' +
        external(github, repo ? '项目 GitHub' : '作者 @' + owner) +
        '　' +
        external('https://' + owner + '.github.io/digital-twin-showcase/', '数字孪生展馆') +
        '</p><h3>下一步</h3><p>细化化工、汽车和造纸设备，补充部件结构依据与跨工位物料动画。</p><div class="lyRow"><button data-ly="history">更新日志</button><button class="lyPrimary" data-ly="feedback">反馈与贡献</button></div>',
    )
  }

  scope.listen(
    document,
    'click',
    (e) => {
      const target = e.target as Element | null
      const action = target?.closest<HTMLElement>('[data-ly]')?.dataset.ly
      if (!action || action === 'draft') return
      e.preventDefault()
      e.stopPropagation()
      if (action === 'close') dialog.close()
      if (action === 'copy')
        copy(location.href, local ? '已复制本机链接，仅在本机服务运行时可用' : '已复制页面链接')
      if (action === 'about') about()
      if (action === 'feedback') feedback()
      if (action === 'history')
        show(
          '更新日志',
          '<p>本地开发记录 · 2026 年 12 月</p><h3>V30　开放协作</h3><p>加入项目介绍、页面分享与反馈，梳理代码和模型许可。</p><h3>V29　设备目录</h3><p>汽车专题改用焊装和合装工位，移除外部静态参考模型。</p><h3>V28　部件讲解</h3><p>独立讲解面板，切换部件时保持位置稳定。</p><button data-ly="about">← 关于项目</button>',
        )
    },
    true,
  )
  dialog.addEventListener('keydown', (e) => e.stopPropagation())
}
