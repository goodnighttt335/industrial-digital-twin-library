import { preloadLine, singleBundle } from '../engine/preload'
import { failureMessage, loadLine, showRetry } from './loadLine'
import * as TwinUI from '../main'
import { processBook } from '../../web/process/routes'
import { industries } from './data'
import { actions, lessonNames, workbench, more, order, flowIds } from './catalog'
import { registry } from './registry'
import { installNavigation } from './navigation'
import { createLab } from './logistics'

import { splitControl, splitShell } from '../engine/split'
import type { PageScope } from '../usePage'
import type { Device, Route } from '../domain/catalog'

const routes = processBook.routes as unknown as Record<string, Route>
const deviceByKey = registry.deviceByKey as Record<string, Device>

interface AtlasState {
  selected: number
  section: string
  word: string
  treeWord: string
  top: number
  offset: number
  fav: number[]
  family: string
  fromQuick?: boolean
}

export function start(scope: PageScope) {
  const $ = (id: string) => document.getElementById(id)!
  const labState = createLab(scope, paint)
  const { action, work, show, enter, btn, mini, label, pic, stations, units, steps } = labState

  const atlas: AtlasState = {
    selected: -1,
    section: 'all',
    word: '',
    treeWord: '',
    top: 0,
    offset: 0,
    fav: [],
    family: '',
  }
  const terms = ['AGV', '输送机', '料箱交接', '占用']
  const samples = [
    ['AGV–01', '滚筒式 AGV', '0angle', '自动导引车 搬运车 小车 仓储 厂内物流', 'dev:0'],
    ['CV–02', '动力滚筒输送机', '1angle', '辊道 固定站 输送线 厂内物流', 'dev:1'],
    [
      'FLOW–01',
      '线边料箱交接',
      'line',
      '流程 工序 工艺 物流 占用 模拟 AGV 滚筒 输送机 料箱 接驳 B017',
      'flow',
    ],
  ]
  const special = [23, 13, 12, 31]
  const shortNames = ['汽车制造', '化工', '炼油', '生物工程']
  const prompts: Record<number, string[]> = {
    23: [
      '线边配送',
      '箱子跨过接缝时，哪两段滚筒一起托着它？',
      '跳到交接瞬间',
      'jump:2',
      'line',
      'B–017',
    ],
    13: [
      '包装后输送',
      '接收区被占用，已经到站的料箱会停在哪里？',
      '模拟占用',
      'blocked',
      '1angle',
      'CV–02',
    ],
    12: [
      '备件物流',
      '箱子送达后，空车和备件箱分别留在哪里？',
      '查看空车返回',
      'jump:4',
      'unit',
      'FLOW–01',
    ],
    31: [
      '通用包装物流',
      '料箱离开车面后，谁把它送到接收端？',
      '查看缓存步骤',
      'jump:3',
      '1angle',
      'CV–02',
    ],
  }
  const saveKey = 'ly27.atlas.pins'
  const clean = (s: unknown) =>
    String(s)
      .replace(/[\s\-–—]/g, '')
      .toLowerCase()
  const lineIcons: Record<string, string> = {
    folder: 'M3 6h7l2 2h9v12H3z M3 11h18',
    search: 'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    cards: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    pin: 'M6 3h12v18l-6-4-6 4z',
    cube: 'M12 2 2 7v10l10 5 10-5V7L12 2zm0 20V12M2 7l10 5 10-5',
    flow: 'M3 4h7v6H3zM14 14h7v6h-7zM10 7h7v4M6 13v4h5',
    menu: 'M3 5h18M3 12h18M3 19h18',
    cross: 'M5 5l14 14M19 5 5 19',
  }
  const svg = (k: string) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${lineIcons[k]}"/></svg>`
  const cmd = (op: string, t: string, c = '', alt = '') =>
    `<button type="button" class="${c}" data-atlas="${op}" ${alt ? 'aria-label="' + alt + '"' : ''}>${t}</button>`
  function matchesIndustry(i: number, q: string) {
    return clean(industries[i].join(' ') + (shortNames[special.indexOf(i)] || '')).includes(q)
  }
  const routeFolds = new Map()
  function mountRail() {
    TwinUI.industryTree($('links'), {
      mode: atlas.section,
      rows: registry,
      words: industries as (string | number)[][] as string[][],
      active: atlas.selected,
      target: currentStation() || '',
      folds: routeFolds,
      query: atlas.treeWord,
      aliases: Object.fromEntries(special.map((id, i) => [id + 13, shortNames[i]])),
      total: Object.keys(processBook.routes).length,
    })
  }
  function matchPart(i: number, q: string) {
    if (i > 1 || !q) return -1
    return units[i][3].findIndex(([name]: string[]) => clean(name).includes(q))
  }
  function logisticsSample(i: number, q: string) {
    const [code, title, key, , op] = samples[i],
      p = matchPart(i, q)
    const saved = atlas.fav.includes(i)
    return `<article class="sample"><button class="inspect" ${p >= 0 ? 'data-atlas="piece:' + i + ':' + p + '"' : 'data-do="' + op + '"'}>
 <div class="render">${pic(key)}<span>${svg(i === 2 ? 'flow' : 'cube')}${i === 2 ? '工艺流程' : '3D 设备'}</span></div>
 <div class="meta">${mini(code)}<h3>${title}<i>↗</i></h3><small>${p >= 0 ? '定位部件 · ' + units[i][3][p][0] : ['车载移交 · 5 组部件', '固定接收 · 5 组部件', '5 道工序 · 12 秒动画'][i]}</small></div></button>
 ${cmd('pin:' + i, svg('pin'), 'bookmark' + (saved ? ' saved' : ''), (saved ? '取消收藏' : '收藏') + title)}
 </article>`
  }
  function updateList() {
    TwinUI.dispose('catalog')
    if (atlas.section === 'equipment') return equipmentList(clean(atlas.word))
    if (atlas.section === 'training')
      return TwinUI.training($('list'), {
        industry: atlas.selected < 0 ? null : atlas.selected + 13,
        query: clean(atlas.word),
        actions,
        lessonNames,
        workbench,
        clean,
      })
    $('list').innerHTML = listing()
  }
  function paint() {
    const lab = labState.view === 'lab'
    const station = !lab && currentStation()
    if (station && !Object.hasOwn(deviceByKey, station) && !singleBundle()) {
      preloadLine(station.split('-')[0])
    }
    releaseStation()
    TwinUI.dispose('viewer', 'catalog', 'header', 'industry')
    const row = industries[atlas.selected]
    TwinUI.layout($('app'), {
      section: atlas.section,
      title: row?.[1] ? String(row[1]) : undefined,
      code: atlas.selected === 31 ? '跨行业' : row?.[0] != null ? String(row[0]) : undefined,
      terms,
      station: station || undefined,
      lab: lab ? work() : undefined,
      processLink: 'library.html#' + (atlas.selected < 0 ? 'all' : industryRoute()),
    })
    if (lab) return
    mountRail()
    const treeInput = $('tree') as HTMLInputElement
    treeInput.value = atlas.treeWord
    treeInput.oninput = (e) => {
      atlas.treeWord = (e.target as HTMLInputElement).value
      mountRail()
      $('links').scrollTop = 0
    }
    const rail = $('links'),
      active = rail.querySelector('.chosen')
    rail.scrollTop = history.state?.top || 0
    if (active) {
      const a = active.getBoundingClientRect(),
        b = rail.getBoundingClientRect()
      if (a.top < b.top || a.bottom > b.bottom - 100) rail.scrollTop += a.top - b.top - 48
    }
    if (station) {
      openMachine(station)
      return
    }
    const qInput = $('q') as HTMLInputElement
    qInput.value = atlas.word
    qInput.oninput = (e) => {
      atlas.word = (e.target as HTMLInputElement).value
      updateList()
    }
    $('lookup').onsubmit = (e) => {
      e.preventDefault()
      updateList()
      $('list').scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
    updateList()
    const pos = atlas.offset
    requestAnimationFrame(() => {
      if (labState.view !== 'lab' && !currentStation()) window.scrollTo(0, pos)
    })
  }

  function remember() {
    atlas.offset = window.scrollY
    atlas.top = $('links').scrollTop
  }
  scope.listen(document, 'click', (e) => {
    const target = (e.target as Element | null)?.closest<HTMLButtonElement>('button')
    if (!target) return
    if (labState.view !== 'lab') remember()
    const op = target.dataset.atlas
    if (!op) {
      if (target.dataset.do === 'devices') {
        atlas.section = 'equipment'
        atlas.word = ''
        atlas.offset = 0
      }
      return
    }
    const [a, v, p] = op.split(':'),
      k = Number(v)
    if (a === 'menu' || a === 'close') {
      document.querySelector('.shell')?.classList.toggle('open', a === 'menu')
      if (a === 'menu') $('tree').focus({ preventScroll: true })
      return
    }
    if (a === 'pin') {
      atlas.fav = atlas.fav.includes(k) ? atlas.fav.filter((i) => i !== k) : atlas.fav.concat(k)
      try {
        localStorage.setItem(saveKey, JSON.stringify(atlas.fav))
      } catch {}
      updateList()
      return
    }
    if (a === 'piece') {
      enter(k, 3.5, false, false, 1, k * 5 + Number(p))
      return
    }
    if (a === 'hint' || a === 'clear') {
      if (a === 'clear') atlas.family = ''
      atlas.word = a === 'hint' ? terms[k] : ''
      ;($('q') as HTMLInputElement).value = atlas.word
      updateList()
      if (a === 'hint') $('list').scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      return
    }
    atlas.offset = 0
    atlas.word = ''
    if (a === 'sector' || a === 'reset') {
      atlas.selected = a === 'reset' ? -1 : k
      atlas.section = 'all'
      atlas.treeWord = ''
      atlas.top = Math.max(0, (atlas.selected - 2) * 40)
    } else atlas.section = a
    show('home')
  })
  scope.listen(document, 'keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Escape') document.querySelector('.shell')?.classList.remove('open')
  })

  special.unshift(25, 21)
  shortNames.unshift('电池制造', '机床与机器人')
  terms.splice(0, 4, '叠片机', '机器人', '数控', 'AGV', '电柜')
  try {
    const stored: number[] = JSON.parse(localStorage.getItem(saveKey) || '[]')
    atlas.fav = order.filter((i) => stored.includes(i))
  } catch {}
  function stackPart(i: number, q: string) {
    return q && [3, 7].includes(i)
      ? [
          '机架与防护',
          '横移模组',
          '左取片头',
          '右取片头',
          '隔膜导向',
          '往复叠台',
          '左右料仓',
          '操作屏与塔灯',
          '独立电柜',
          '电源模块',
          '逻辑单元',
          '输入输出模块',
          '端子排',
        ].findIndex((v, k) => (i === 3 ? k < 8 : k >= 8) && v.includes(q))
      : -1
  }
  function sample(i: number, q: string) {
    if (i < 3) return logisticsSample(i, q)
    const [code, title, key, desc, link] = more[i - 3],
      fav = atlas.fav.includes(i),
      flow = flowIds.includes(i)
    const part = stackPart(i, q)
    return `<article class="sample"><a class="inspect" href="${part < 0 ? link : 'stack/index.html#part/' + part}"><div class="render"><img src="v03/${key}.webp" alt=""><span>${svg(flow ? 'flow' : 'cube')}${flow ? '工艺流程' : '3D 设备'}</span></div>
 <div class="meta">${mini(code)}<h3>${title}<i>↗</i></h3><small>${part < 0 ? desc : '查看匹配部件 →'}</small></div></a>
 ${cmd('pin:' + i, svg('pin'), 'bookmark' + (fav ? ' saved' : ''), (fav ? '取消收藏' : '收藏') + title)}</article>`
  }
  function listing() {
    const q = clean(atlas.word),
      sec = atlas.section,
      sector = atlas.selected
    const ids = order.filter((i) => {
      if (
        (sec === 'pinned' && !atlas.fav.includes(i)) ||
        (sec === 'equipment' && flowIds.includes(i)) ||
        (sec === 'flow' && !flowIds.includes(i))
      )
        return false
      if (sec !== 'pinned' && sector >= 0) {
        if (sector !== 25 && [3, 7, 8].includes(i)) return false
        if (sector !== 21 && i >= 12) return false
        if (sector === 21 && i < 12) return false
      }
      const fields =
        i < 3
          ? [samples[i].join(' '), i === 2 ? steps.flat().join(' ') : JSON.stringify(units[i])]
          : more[i - 3]
      return clean(fields.join(' ') + (flowIds.includes(i) ? '工艺流程' : '设备')).includes(q)
    })
    const suggest = q
      ? industries.flatMap((v, i) =>
          matchesIndustry(i, q) ? [cmd('sector:' + i, v[1] + '　→')] : [],
        )
      : []
    let out = ''
    const task = prompts[sector]
    if (task && !q && sec === 'all')
      out = `<div class="question"><b>${task[0]}</b><span>${task[1]}</span>${btn(task[2] + ' →', task[3])}</div>`
    if (suggest.length) out += '<div class="suggestion">相关行业' + suggest.join('') + '</div>'
    const head =
      sec === 'pinned'
        ? '我的收藏'
        : q
          ? '搜索结果'
          : sector >= 0 && sector !== 25 && sector !== 21
            ? '通用物流样例'
            : sec === 'flow'
              ? '工艺流程'
              : sec === 'equipment'
                ? '设备库'
                : '精选设备'
    out += `<div class="sectionline"><h2>${head}</h2>${q ? cmd('clear', '清除搜索 ×') : ''}<span>${sector >= 0 && sector !== 25 && sector !== 21 ? '专线规划中　 /　 共用设备' : ids.filter((i) => !flowIds.includes(i)).length + ' 台设备　 /　 ' + ids.filter((i) => flowIds.includes(i)).length + ' 条流程'}</span></div>`
    if (!ids.length)
      return (
        out +
        `<div class="nothing">${sec === 'pinned' && !atlas.fav.length ? '点击设备或流程右上方的书签即可收藏。' : '本页没有匹配项。'}${cmd('reset', '浏览全部 →')}</div>`
      )
    const cards = (arr: number[]) => {
      let extra = ''
      if (sec === 'all' && !q && arr.length === 11)
        extra =
          '<a class="lessonLink" href="v03/index.html?probe&t=2.75"><small>ST–04　 /　 互动练习</small><h3>怎样判断左侧吸头正拿着一张片？</h3><p>编辑观察灯的规则，回到三维画面检查每一步。</p><strong>开始随动验算　→</strong></a>'
      return '<div class="samples">' + arr.map((i) => sample(i, q)).join('') + extra + '</div>'
    }
    if (sec === 'all' && !q) {
      out +=
        cards(ids.filter((i) => !flowIds.includes(i))) +
        '<div class="sectionline"><h2>工艺流程</h2><span>跟随物料走完每一步</span></div>' +
        cards(ids.filter((i) => flowIds.includes(i)))
    } else out += cards(ids)
    if (ids.includes(2) && sec === 'flow')
      out +=
        '<div class="journey"><h3>线边料箱交接</h3>' +
        stations('jump', undefined) +
        btn('模拟占用　↗', 'blocked', 'primary') +
        '</div>'
    return (
      out +
      `<div class="libraryFoot"><a href="index.html">行业工艺</a>　 /　 <a href="v03/atlas.html">设备图鉴</a></div>`
    )
  }
  const industryRoute = () => (atlas.selected === 31 ? '29c' : 'sector/' + (atlas.selected + 13))
  const catalogueState = () => ({
    origin: atlas.selected,
    family: atlas.family,
    word: atlas.word,
    treeWord: atlas.treeWord,
    top: $('links')?.scrollTop || 0,
    offset: scrollY,
  })
  function rememberPage() {
    if (!currentStation() && labState.view !== 'lab' && !document.querySelector('dialog[open]'))
      history.replaceState(catalogueState(), '')
  }
  function readSection(state: unknown) {
    const route = TwinUI.equipmentLocation(deviceRouter.resolve(location.hash).params, registry)
    atlas.family = ''
    atlas.section = route.page
    atlas.selected = route.selected
    Object.assign(
      atlas,
      { word: '', treeWord: '', top: Math.max(0, (atlas.selected - 2) * 40), offset: 0 },
      (state as Partial<AtlasState>) || {},
    )
    document.title = (atlas.section === 'training' ? 'PLC 实训' : '三维设备') + ' · 良夜工业'
  }
  const deviceRouter = TwinUI.createNavigation(() => {
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close())
    readSection(history.state)
    show('home')
  })
  history.scrollRestoration = 'manual'
  readSection(history.state)
  function changeSection(sec: string, k: number) {
    rememberPage()
    const hash = TwinUI.sectionHash(sec, k)
    deviceRouter.go(hash)
  }
  scope.listen(
    document,
    'click',
    (ev) => {
      const e = ev as MouseEvent
      const tgt = e.target as Element | null
      const btnEl = tgt?.closest<HTMLElement>('[data-atlas]'),
        op = btnEl?.dataset.atlas
      if (op?.startsWith('sector:') || op === 'reset') {
        e.stopImmediatePropagation()
        atlas.fromQuick = !!(
          btnEl &&
          !btnEl.closest('#links') &&
          op !== 'sector:-1' &&
          op !== 'reset'
        )
        changeSection(atlas.section, op === 'reset' ? -1 : Number(op.split(':')[1]))
      }
      const a = tgt?.closest<HTMLAnchorElement>('nav a')
      if (tgt?.closest('a[href="#flow"]')) {
        e.preventDefault()
        changeSection('flow', atlas.selected)
        return
      }
      if (a?.classList.contains('current') && currentStation()) {
        e.preventDefault()
        returnToList()
        return
      }
      if (a?.classList.contains('current') && atlas.section !== 'flow') {
        e.preventDefault()
        return
      }
      if (a && a.getAttribute('href')?.startsWith('#') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        changeSection(a.hash.slice(1), atlas.selected)
      }
      const id = tgt?.closest<HTMLElement>('[data-machine]')?.dataset.machine
      if (id) {
        e.preventDefault()
        openDevice(id)
      }
    },
    true,
  )
  function openDevice(id: string) {
    const replace = !!currentStation()
    if (!replace) rememberPage()
    deviceRouter.go('#machine/' + id, replace, {
      fromCatalogue: !replace || !!history.state?.fromCatalogue,
    })
  }
  function equipmentList(q: string) {
    const k = atlas.selected
    const detailed = atlas.family
      ? []
      : order.filter(
          (i) =>
            !flowIds.includes(i) &&
            (k < 0 || (k === 21 && i >= 12) || (k === 25 && [3, 7].includes(i))) &&
            clean(
              i < 3 ? samples[i].join(' ') + JSON.stringify(units[i]) : more[i - 3].join(' '),
            ).includes(q),
        )
    const examples = detailed.map((i) => {
      const [code, title, key, desc, action] = i < 3 ? samples[i] : more[i - 3]
      const part = i < 3 ? matchPart(i, q) : stackPart(i, q)
      const text =
        i < 3
          ? part >= 0
            ? '定位部件 · ' + units[i][3][part][0]
            : ['车载移交 · 5 组部件', '固定接收 · 5 组部件'][i]
          : part < 0
            ? desc
            : '查看匹配部件 →'
      return {
        i,
        code,
        title,
        text,
        saved: atlas.fav.includes(i),
        image: (i < 3 ? 'art/' : 'v03/') + key + '.webp',
        href: i < 3 ? undefined : part < 0 ? action : 'stack/index.html#part/' + part,
        operation: i < 3 && part < 0 ? action : undefined,
        piece: i < 3 && part >= 0 ? 'piece:' + i + ':' + part : undefined,
      }
    })
    TwinUI.catalog($('list'), {
      index: registry,
      clean,
      names: industries.map((i) => String(i[1])),
      examples,
      query: { industry: k < 0 ? null : k === 31 ? 'bio' : k + 13, family: atlas.family, word: q },
    })
  }
  let releaseStation = () => {}
  function currentStation() {
    return TwinUI.equipmentLocation(deviceRouter.resolve(location.hash).params, registry).station
  }
  function returnToList() {
    const via = new URLSearchParams(location.search).get('via')
    if (via && !history.state?.fromStation && !history.state?.fromCatalogue) {
      try {
        const r = JSON.parse(sessionStorage.getItem('ly27.back.' + via) || 'null')
        if (r?.path === 'library.html') {
          location.replace('library.html?resume=' + encodeURIComponent(via) + r.hash)
          return
        }
      } catch {}
    }
    if (history.state?.fromCatalogue || history.state?.fromStation) {
      deviceRouter.back()
      return
    }
    deviceRouter.go(TwinUI.sectionHash('equipment', atlas.selected), true)
  }
  scope.listen(
    document,
    'keydown',
    (ev) => {
      const e = ev as KeyboardEvent
      const tgt = e.target as Element | null
      if (
        e.key === 'Escape' &&
        currentStation() &&
        !document.querySelector('dialog[open],.shell.open,:fullscreen') &&
        !tgt?.matches('input,textarea,select')
      )
        returnToList()
    },
    true,
  )
  async function openMachine(key: string) {
    if (Object.hasOwn(deviceByKey, key))
      return showProcessDevice(deviceByKey[key])
    const [id, j] = key.split('-'),
      i = Number(j) - 1,
      r = routes[id],
      [, d] = r.steps[i]
    const box = $('stationRoot'),
      processURL = 'library.html#' + id + '/map/' + (i + 1)
    document.title = d + ' · ' + r.title + ' · 良夜工业'
    const firstNav = document.querySelector<HTMLAnchorElement>('header.unified nav a')
    if (firstNav) firstNav.href = processURL
    const station = TwinUI.stationView(r, i)
    let active = true
    releaseStation = () => { active = false }
    let engine: ReturnType<typeof import('@engine/process/line.js').line> | undefined
    TwinUI.viewer(box, {
      item: station,
      related: registry.panel(key),
      preset: (v: unknown) => engine?.preset(v),
    })
    const backBtn = box.querySelector<HTMLElement>('.backList')
    if (backBtn) backBtn.onclick = returnToList

    const selectedButton = document.querySelector('#links [data-machine="' + key + '"]')
    if (selectedButton) {
      selectedButton.setAttribute('aria-current', 'page')
      const rail = $('links'),
        bounds = rail.getBoundingClientRect(),
        rect = selectedButton.getBoundingClientRect()
      if (rect.bottom > bounds.bottom - 30 || rect.top < bounds.top)
        rail.scrollTop += rect.top - bounds.top - bounds.height * 0.45
    }
    const host = box.querySelector<HTMLElement>('.machineStage')!
    const TwinEngine = await loadLine(id, () => active, host).catch((error) => {
      if (active) showRetry(host, failureMessage(error, false))
      return null
    })
    if (!active || !TwinEngine) return
    const detach = TwinUI.connectStation(box, id, i, key, d, {
      station,
      references: r.refs
        .map((ref) => (processBook.refs as Record<string, string[]>)[String(ref)])
        .filter((row): row is [string, string] => row?.length === 2),
      engine: () => (engine = TwinEngine.line()),
      settle: registry.settle,
      exportGLB: TwinEngine.exportStation,
      split: splitControl,
    })
    releaseStation = () => {
      detach()
      releaseStation = () => {}
    }
  }

  scope.listen(document, 'change', (e) => {
    const tgt = e.target as HTMLSelectElement | null
    if (tgt?.id === 'mechanism') {
      atlas.family = tgt.value
      updateList()
      $('mechanism')?.focus({ preventScroll: true })
    }
  })
  function showProcessDevice(item: Device) {
    const box = $('stationRoot')
    document.title = item.title + ' · 三维设备 · 良夜工业'
    TwinUI.viewer(box, { item })
    const backBtn = box.querySelector<HTMLElement>('.backList')
    if (backBtn) backBtn.onclick = returnToList
    releaseStation = TwinUI.connectSpecialist(box, item, { splitShell, settle: registry.settle })
  }

  installNavigation(scope, {
    atlas,
    router: deviceRouter,
    action,
    openDevice,
    currentStation,
    catalogueState,
    rememberPage,
    readSection,
  })
  paint()
  return () => {
    deviceRouter.dispose()
    releaseStation()
    labState.dispose()
  }
}
