import { preloadLine, singleBundle } from '../engine/preload'
import { failureMessage, loadLine, showRetry } from './loadLine'
import * as TwinUI from '../main'
import { processBook } from '../../web/process/routes'
import { industries, z } from './data'
import { registry } from './registry'
import { installNavigation } from './navigation'
import { useQuality } from '../stores/quality'
import { getEngineTheme, subscribeEngineTheme } from '../engine/theme'
import type { PageScope } from '../usePage'
export function start(scope: PageScope) {
  let resume: { id: string; time: number; one: boolean; compare: boolean } | null = null
  const player = (() => {
    let compare = false,
      engine: any = null,
      time = 0,
      playing = false,
      rate = 1,
      one = false,
      prev = 0,
      raf = 0,
      generation = 0,
      expanded = false
    function update() {
      if (!$('theater')) return
      const cell = engine?.cells[n],
        step = r.steps[n]
      $('theater').classList.toggle('expanded', expanded)
      document
        .querySelector('[data-line="overview"]')!
        .classList.toggle('activated', !one && !compare)
      document.querySelector('[data-line="compare"]')!.classList.toggle('activated', compare)
      $('stationName').hidden = compare
      $('specimens').hidden = !compare
      $('specimens').innerHTML = '<b>投入　' + input(n) + '</b><b>产出　' + step[2] + '</b>'
      document.querySelector('[data-line="follow"]')!.classList.toggle('activated', one && !compare)
      $('stationName').innerHTML = `<span>${z(n + 1)}</span>${step[1]}`
      $('flowstate').textContent = input(n) + '　→　' + step[2]
      $('machineNote').textContent = compare
        ? '同一工序的两种交接状态，样件独立缩放。只表示外观类别，检验与记录变化请看台账。'
        : (cell?.display ? '前台左进右出。' : '') + (cell?.note || '正在装入设备…')
      document.querySelector('[data-play]')!.textContent = playing
        ? 'Ⅱ 暂停'
        : time >= r.steps.length
          ? '↺ 重播'
          : '▶ 播放'
      bar()
    }
    function bar() {
      const progress = $('progress') as HTMLInputElement
      progress.value = String(Math.round(time * 500))
      progress.style.setProperty('--at', (time / r.steps.length) * 100 + '%')
      const f = time - n
      const phase = compare
        ? '前后样品'
        : r.id === '22a'
          ? time > 4.29
            ? '复卷分切'
            : '连续运转'
          : f < 0.32
            ? '投入'
            : f > 0.69
              ? '交付'
              : '工位动作'
      $('phase').textContent = (playing ? '● ' : 'Ⅱ ') + phase
      $('seconds').textContent = (time * 5).toFixed(1) + ' / ' + r.steps.length * 5 + ' s'
    }
    function seek(t: number, force = false) {
      if (!$('theater')) return
      time = Math.max(0, Math.min(r.steps.length, t))
      const i = Math.min(r.steps.length - 1, Math.floor(time))
      if (i !== n || force) {
        n = i
        detail()
        saveURL()
        engine?.show(i, one)
        update()
      }
      engine?.seek(time)
      bar()
    }
    function loop(stamp: number) {
      if (!$('theater')) return
      const delta = prev ? Math.min(0.44, (stamp - prev) / 1000) : 0
      prev = stamp
      if (playing && !document.hidden) {
        seek(time + (delta * rate) / 5)
        if (time >= r.steps.length) {
          playing = false
          update()
        }
      }
      if (engine?.dirty) engine.draw()
      raf = requestAnimationFrame(loop)
    }
    function pick(i: number) {
      if (compare) {
        compare = false
        engine?.compare(false)
      }
      one = true
      playing = false
      seek(i + 0.434, true)
      engine?.frame()
      update()
    }
    function remove() {
      cancelAnimationFrame(raf)
      generation++
      engine?.disconnect()
      engine = null
      compare = expanded = playing = false
      prev = 0
      document.body.classList.remove('watching')
    }
    function init() {
      remove()
      time = n + 0.09
      rate = 1
      one = window.innerWidth <= 700
      update()
      const ticket = generation
      queueMicrotask(async () => {
        if (ticket !== generation || !$('world')) return
        const watch = processRouter.resolve(location.hash).params.mode
        if (watch === 'watch') {
          one = true
          playing = true
          time = n
        }
        if (watch === 'run') {
          one = false
          playing = true
          time = n
        }
        if (watch === 'goods') compare = true
        const saved = resume
        if (saved && saved.id === r.id) {
          resume = null
          one = saved.one
          compare = saved.compare
          playing = false
          time = saved.time
        }
        let rendering = false
        try {
          const host = $('world')
          const TwinEngine = await loadLine(r.id, () => ticket === generation, host)
          if (ticket !== generation || !TwinEngine) return
          rendering = true
          engine = TwinEngine.line()
          engine.attach($('world'), r.id, n, pick, one, undefined, useQuality.getState().mode)
          engine.setTheme?.(getEngineTheme())
          if (compare) engine.compare(true)
          engine.seek(time)
          update()
          engine.draw()
          host.removeAttribute('aria-busy')
          host.querySelector('.st-loader')?.remove()
        } catch (error) {
          if (ticket !== generation) return
          console.error(error)
          engine?.disconnect()
          engine = null
          playing = false
          update()
          $('machineNote').textContent = '三维未就绪，仍可查看工序和台账。'
          showRetry($('world'), failureMessage(error, rendering))
          return
        }
        raf = requestAnimationFrame(loop)
      })
    }
    function go(i: number) {
      playing = false
      seek(((i + r.steps.length) % r.steps.length) + 0.09, true)
    }
    function action(key: string) {
      if (!$('theater')) return
      if (key === 'speed') {
        rate = rate === 1 ? 2 : rate === 2 ? 0.5 : 1
        document.querySelector('[data-line="speed"]')!.textContent = rate + '×'
      }
      if (key === 'play') {
        if (!playing && time >= r.steps.length) seek(0, true)
        playing = !playing
        prev = 0
      }
      if (key === 'back') go(n - 1)
      if (key === 'next') go(n + 1)
      if (key === 'reset') {
        seek(0, true)
        playing = true
        prev = 0
      }
      if (key === 'home') engine?.frame()
      if (key === 'compare') {
        compare = !compare
        playing = false
        engine?.compare(compare)
      }
      if (key === 'follow' || key === 'overview') {
        if (compare) {
          compare = false
          engine?.compare(false)
        }
        one = key === 'follow'
        engine?.show(n, one)
        engine?.frame()
      }
      if (key === 'expand') {
        expanded = !expanded
        document.body.classList.toggle('watching', expanded)
        requestAnimationFrame(() => engine?.frame())
      }
      update()
    }
    scope.listen(document, 'input', (e: Event) => {
      const target = e.target as HTMLInputElement | null
      if (target?.id === 'progress') {
        playing = false
        seek(+target.value / 500)
        update()
      }
    })
    scope.listen(document, 'keydown', (e: Event) => {
      if ((e as KeyboardEvent).key === 'Escape' && expanded) action('expand')
    })
    const unsubscribe = useQuality.subscribe(({ mode }) => engine?.setQuality(mode))
    scope.signal.addEventListener('abort', unsubscribe, { once: true })
    subscribeEngineTheme((mode) => {
      engine?.setTheme?.(mode)
      if (engine?.dirty) engine.draw()
    }, scope.signal)
    return {
      init,
      remove,
      go,
      action,
      pick,
      pause() {
        playing = false
        update()
      },
      get time() {
        return time
      },
      snapshot() {
        return { id: r.id, time, one, compare }
      },
      get running() {
        return playing
      },
    }
  })()

  const $ = (id: string) => document.getElementById(id)!,
    routes = processBook.routes as unknown as Record<string, any>,
    refs = processBook.refs as unknown as Record<string, string[]>,
    statusMap = processBook.status as unknown as Record<string, string>,
    linksAll = processBook.links as unknown as [
      string,
      number,
      string,
      number,
      string,
      string,
      string,
    ][],
    all: any[] = Object.values(routes)
  const names =
    '农副食品加工业|食品制造业|酒、饮料和精制茶制造业|烟草制品业|纺织业|纺织服装、服饰业|皮革、毛皮、羽毛及其制品和制鞋业|木材加工和木、竹、藤、棕、草制品业|家具制造业|造纸和纸制品业|印刷和记录媒介复制业|文教、工美、体育和娱乐用品制造业|石油、煤炭及其他燃料加工业|化学原料和化学制品制造业|医药制造业|化学纤维制造业|橡胶和塑料制品业|非金属矿物制品业|黑色金属冶炼和压延加工业|有色金属冶炼和压延加工业|金属制品业|通用设备制造业|专用设备制造业|汽车制造业|铁路、船舶、航空航天和其他运输设备制造业|电气机械和器材制造业|计算机、通信和其他电子设备制造业|仪器仪表制造业|其他制造业|废弃资源综合利用业|金属制品、机械和设备修理业'.split(
      '|',
    )
  const codes = names.map((_, i) => String(i + 13))
  const short = (c: string) => String(industries[+c - 13][1])
  const subset = (c: string) => all.filter((r) => r.id.startsWith(c))
  const name = (c: string) => names[+c - 13]
  const aliases: Record<string, string> = {
    13: '粮油 磨面',
    14: '乳业 乳品 奶酪 烘焙',
    15: '茶厂 瓶装水',
    16: '卷烟厂 烟叶复烤 烟草 1610 1620 1690 梗丝',
    17: '棉花 布料',
    18: '服装 衣服',
    19: '皮具 鞋厂',
    20: '木业 木板',
    22: '纸厂',
    25: '石化 炼油厂 焦化',
    26: '化工 日化 化学品 油漆',
    27: '制药 药厂',
    28: '化纤',
    29: '塑料 生物工程 生物基 PLA',
    30: '建材',
    31: '钢铁 炼钢 钢厂',
    32: '铝业',
    34: '机械',
    36: '造车 车厂 车企 整车厂',
    37: '船厂 造船',
    38: '锂电池 新能源',
    39: '电子厂 PCBA',
    42: '废品回收 循环经济',
    43: '修船 维修',
  }
  const normalize = (s: unknown) =>
    String(s)
      .toLowerCase()
      .replace(/[\s、，/-]/g, '')
  const favKey = 'ly27.routes.v5'
  let favorites: string[] = [],
    r: any,
    c = '',
    n = 0,
    mode = 'map'
  try {
    favorites = JSON.parse(localStorage.getItem(favKey) || '[]').filter((id: string) =>
      Object.hasOwn(routes, id),
    )
  } catch {}
  let sectorCode = ''
  function rail() {
    const code = sectorCode || c
    TwinUI.industryTree($('tree'), {
      mode: 'library',
      rows: registry,
      words: industries.map((row) => row.map(String)),
      active: code ? Number(code) - 13 : -1,
      query: ($('filter') as HTMLInputElement).value,
      target: location.hash.slice(1).split('/')[0],
      aliases,
      total: all.length,
    })
  }
  const connect: Record<string, [string, string][]> = {
    '16a': [
      ['16b', '片烟到制丝'],
      ['16e', '碎片的一种去向'],
    ],
    '16b': [
      ['16a', '追溯片烟'],
      ['16e', '再造烟叶来源'],
      ['16c', '供给卷接包'],
    ],
    '16c': [
      ['16b', '追溯烟丝'],
      ['16d', '追溯滤棒'],
      ['23a', '纸盒加工参考'],
    ],
    '16d': [['16c', '接装汇合点']],
    '16e': [
      ['16a', '来料来源示例'],
      ['16b', '薄片丝掺配'],
    ],
    '13b': [['14b', '用粉示例']],
    '14b': [['13b', '面粉从哪来']],
    '17a': [['17b', '织造用纱']],
    '17b': [
      ['17a', '纺纱来源'],
      ['18a', '成衣用布'],
    ],
    '18a': [['17b', '坯布上游']],
    '20b': [['21a', '板材应用']],
    '21a': [['20b', '板材来源']],
    '22a': [['22b', '纸板下游加工']],
    '22b': [['22a', '箱板纸原料线']],
    '25b': [['31a', '焦炭应用']],
    '31a': [
      ['25b', '焦炭来源'],
      ['36a', '板材应用'],
    ],
    '31b': [['42b', '废钢来源']],
    '42b': [['31b', '电炉路径']],
    '32a': [['32b', '型材加工']],
    '32b': [['32a', '铝棒上游']],
    '36a': [
      ['36b', '线束配套'],
      ['29a', '轮胎配套'],
    ],
    '29a': [['36a', '整车装配']],
    '36b': [['36a', '整车装配']],
    '37a': [['43b', '后续坞修']],
    '43b': [['37a', '新船制造']],
    '39a': [['39b', '电子模组示例']],
  }
  const scenes: Record<string, [number, string, string]> = {
    '38a': [1, 'stack/index.html#run', '叠片机工作台'],
    '34a': [0, 'v03/course.html?id=3', '车床运动示意'],
    '36a': [3, 'equipment.html#flow', '线边交接示意'],
    '16b': [7, 'equipment.html#flow', '箱式物流示意'],
  }
  function reachLabel(key: string) {
    const status = statusMap[key]
    return status === 'PDF'
      ? '已读取 PDF 文件头'
      : status === 'page'
        ? '网页有响应'
        : '本机未确认可访问 · ' + status
  }
  function sourceList(row: any) {
    return row.refs
      .concat('1x1', '1')
      .sort(
        (a: string, b: string) =>
          Number(!['PDF', 'page'].includes(statusMap[a])) -
          Number(!['PDF', 'page'].includes(statusMap[b])),
      )
      .map((key: string) => {
        const [title, url] = refs[key],
          u = new URL(url),
          p = u.hash.match(/page=(\d+)/)
        return {
          title,
          url,
          note: u.hostname + '　·　' + reachLabel(key) + (p ? '　·　PDF 第 ' + p[1] + ' 页' : ''),
        }
      })
  }
  function handovers() {
    const items = linksAll.filter(([s, , d]) => s === r.id || d === r.id)
    if (!items.length) return ''
    return `<article class="handoffs"><h2>上下游交接 <small>　·　示例路径</small></h2>${items
      .map(([s, i, d, j, mat, kind, note]) => {
        const edge = (id: string, k: number) =>
          `<a href="#${id}/map/${k}" class="${id === r.id && k === n + 1 && mode === 'map' ? 'match' : ''}">${routes[id].title} · ${z(k)} ${routes[id].steps[k - 1][0]} ↗</a>`
        return `<div class="handoff"><div>${edge(s, i)}<b>→　${mat}　→</b>${edge(d, j)}</div><p><strong>${kind}</strong>　${note}</p></div>`
      })
      .join('')}</article>`
  }
  function headings() {
    TwinUI.dispose('process', 'detail', 'report', 'stage')
    const related = connect[r.id] || []
    const links = related
      .concat(
        subset(c)
          .filter((v) => v !== r && !related.some((a) => a[0] === v.id))
          .map((v) => [v.id, v.title]),
      )
      .slice(0, 4)
    TwinUI.sheet($('page'), { r, mode, links, sources: sourceList(r) })
  }
  function input(i: number) {
    return i ? r.steps[i - 1][2] : r.raw
  }
  function detail() {
    const model = scenes[r.id],
      from = n === 0 ? '原料接收' : r.steps[n - 1][0],
      to = n === r.steps.length - 1 ? '路线交付' : r.steps[n + 1][0]
    TwinUI.detail($('inspect'), {
      item: TwinUI.stationView(r, n),
      from,
      to,
      related: registry.panel(r.id + '-' + z(n + 1)),
    })
    $('inspect').insertAdjacentHTML(
      'beforeend',
      `
 ${r.id.startsWith('16') ? tobaccoNote() : ''}
 ${model && n === model[0] ? `<a class="link" href="${model[1]}">查看三维 · ${model[2]} ↗</a>` : ''}`,
    )
    $('bridges').innerHTML = handovers()
    const nodes = document.querySelectorAll('.node')
    nodes.forEach((el, i) => {
      el.classList.toggle('here', i === n)
      el.classList.toggle('past', i < n)
      el.setAttribute('aria-pressed', String(i === n))
    })
    const el = nodes[n] as HTMLElement,
      box = document.querySelector('.scroller') as HTMLElement
    box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2
  }
  function display() {
    if (mode === 'map' && !singleBundle()) preloadLine(r.id)
    TwinUI.processHeader($('processHeader'), {
      route: r,
      industry: 'C' + c + ' · ' + short(c),
      position: n + 1,
      saved: favorites.includes(r.id),
      mode,
    })
    const host = $('view')
    TwinUI.dispose('report')
    if (mode === 'map') {
      TwinUI.stage(host, { r })
      detail()
      player.init()
      return
    }
    player.remove()
    if (mode === 'table') TwinUI.ledger(host, { route: r })
    else if (mode === 'batch') {
      TwinUI.batch(host, { route: r })
    }
    $('bridges').innerHTML = handovers()
  }
  function saveURL() {
    const tour = document.querySelector('.openTour') as HTMLAnchorElement | null
    if (tour) tour.href = 'refinery/index.html#watch/' + (n + 1)
    processRouter.track('#' + r.id + '/' + mode + '/' + (n + 1))
  }
  function stop() {
    player.pause()
  }
  function jump(i: number) {
    if (mode !== 'map') {
      mode = 'map'
      n = i
      headings()
      display()
      saveURL()
    } else player.go(i)
  }
  function render() {
    TwinUI.dispose('process', 'detail', 'report', 'stage')
    player.remove()
    $('hits').hidden = true
    ;($('search') as HTMLInputElement).value = ''
    document.body.classList.remove('open')
    ;($('sheet') as HTMLDialogElement).close()
    const { name: page, params } = processRouter.resolve(location.hash)
    const id =
        params.routeId ||
        params.section ||
        (page === 'home' ? '' : page === 'overview' ? 'all' : page),
      m = params.mode || params.code || '',
      k = params.step || ''
    if (['equipment', 'flow', 'training', 'pinned'].includes(id)) {
      location.replace('equipment.html' + location.hash)
      return
    }
    sectorCode = id === 'sector' && codes.includes(m) ? m : ''
    r = Object.hasOwn(routes, id) ? routes[id] : routes['22a']
    c = ['all', 'cases', 'sector'].includes(id) || !id ? '' : r.id.slice(0, 2)
    mode = ['table', 'sources', 'batch'].includes(m) ? m : 'map'
    n = +k >= 1 && +k <= r.steps.length && Number.isInteger(+k) ? +k - 1 : 0
    if (!$('tree').children.length || !($('filter') as HTMLInputElement).value) rail()
    else {
      ;($('filter') as HTMLInputElement).value = ''
      rail()
    }
    $('crumb').innerHTML =
      '<a href="#all">全部行业</a>' +
      (sectorCode
        ? '　/　' + short(sectorCode)
        : c
          ? '　/　<a href="#sector/' + c + '">' + short(c) + '</a>　/　' + r.title
          : '')
    if (c) headings()
    else
      TwinUI.directory($('page'), {
        code: sectorCode,
        cases: id === 'cases',
        all,
        codes,
        name,
        aliases,
      })
    if (id === 'cases') $('crumb').innerHTML += '　/　现场问题'
    const top = document.querySelector('header.unified nav')!
    const ec = sectorCode || c
    ;(top.children[1] as HTMLAnchorElement).href = 'equipment.html#equipment' + (ec ? '/' + ec : '')
    ;(top.children[2] as HTMLAnchorElement).href = 'equipment.html#training' + (ec ? '/' + ec : '')
    document.title =
      (sectorCode ? name(sectorCode) : c ? r.title : id === 'cases' ? '现场问题库' : '全部行业') +
      ' · 良夜工业'
    if (c) display()
    const row = document.querySelector('.treeSectorLink.chosen,.everything.chosen')
    const tree = $('tree')
    tree.scrollTop = 0
    if (row && row.getBoundingClientRect().bottom > tree.getBoundingClientRect().bottom - 90)
      tree.scrollTop = row.getBoundingClientRect().top - tree.getBoundingClientRect().top - 48
    window.scrollTo(0, 0)
  }
  function csv(full = false) {
    const rows: (string | number)[][] = [
      [
        '分类',
        '行业',
        '路线编号',
        '路线',
        '序号',
        '工序',
        '代表设备',
        '上游投入',
        '另行投入或单据',
        '主线输出',
        '分支与暂存',
        '建议观察',
        '批次主线',
        '常见问题',
        '编辑解读',
        '关联交接示例',
        '路线参考资料（非逐项证据）',
        '页面锚点',
      ],
    ]
    for (const v of full ? all : [r]) {
      const cc = v.id.slice(0, 2)
      v.steps.forEach(([s, d, o, obs, feed, off]: string[], i: number) => {
        const extra = linksAll
          .filter(([s, j, t, k]) => (s === v.id && j === i + 1) || (t === v.id && k === i + 1))
          .map(
            ([s, j, t, k, mat, type, note]) =>
              routes[s].title + ' → ' + routes[t].title + ' · ' + mat + ' · ' + note,
          )
        rows.push([
          'C' + cc,
          name(cc),
          v.id,
          v.title,
          i + 1,
          s,
          d,
          i ? v.steps[i - 1][2] : v.raw,
          feed,
          o,
          off,
          obs,
          v.trace,
          v.q,
          v.answer,
          extra.join(' | '),
          v.refs.map((k: string) => refs[k].join(' ') + ' (' + reachLabel(k) + ')').join(' | '),
          'library.html#' + v.id + '/map/' + (i + 1),
        ])
      })
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob(
        [
          '\uFEFF' +
            rows
              .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
              .join('\r\n'),
        ],
        { type: 'text/csv;charset=utf-8' },
      ),
    )
    a.download = full ? '制造业_31类_工序交接.csv' : r.id + '_' + r.title + '_工序交接.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  function search() {
    const q = normalize(($('search') as HTMLInputElement).value)
    if (!q) {
      $('hits').hidden = true
      return
    }
    const hits: [number, string, string, string][] = []
    if (['物流', 'agv', '物流车', '自动导引车', '厂内物流'].includes(q))
      hits.push([-1, 'flow', '跨行业物流 · AGV', '进入设备与教学流程库'])
    for (const v of all) {
      const cc = v.id.slice(0, 2),
        test = (s: unknown) => normalize(s).includes(q)
      const steps = v.steps.flatMap((st: string[], i: number) => (st.some(test) ? [i] : []))
      if (steps.length)
        for (const i of steps) {
          const st = v.steps[i]
          hits.push([0, v.id + '/map/' + (i + 1), v.title + ' · ' + st[0], st.find(test) || ''])
        }
      else if (
        [
          v.title,
          v.raw,
          v.trace,
          v.q,
          v.answer,
          ...(v.lots?.[1] || []),
          'C' + cc,
          name(cc),
          aliases[cc] || '',
        ].some(test)
      )
        hits.push([1, v.id, v.title, name(cc) + '　·　' + v.raw])
    }
    $('hits').innerHTML =
      '<b>' +
      hits.length +
      ' 项匹配</b>' +
      hits
        .sort((a, b) => a[0] - b[0])
        .map(([, hash, t, desc]) => `<a href="#${hash}">${t}<small>${desc}</small></a>`)
        .join('') +
      (hits.length ? '' : '<p>试试“片烟”“白车身”或“板坯”。</p>')
    $('hits').hidden = false
  }
  TwinUI.header(document.querySelector('header.unified')!, 'library', '#all')
  $('filter').oninput = rail
  $('search').oninput = search
  $('search').onfocus = search
  $('search').onkeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !$('hits').hidden) $('hits').querySelector('a')?.click()
  }
  scope.listen(document, 'keydown', (e: Event) => {
    const ke = e as KeyboardEvent
    if (ke.key === 'Escape') {
      $('hits').hidden = true
      document.body.classList.remove('open')
    }
    if (ke.key === '/' && (ke.target as Element | null)?.tagName !== 'INPUT') {
      ke.preventDefault()
      $('search').focus()
    }
  })
  scope.listen(document, 'click', (e: Event) => {
    const target = e.target as Element | null
    if (!target) return
    if (!target.closest('.find')) $('hits').hidden = true
    if (target.closest('header nav .current')) {
      e.preventDefault()
      return
    }
    if (target.closest('a[href^="#"]')) {
      if (target.closest('a')?.hash === location.hash) render()
      return
    }
    if (target.closest('.shade')) document.body.classList.remove('open')
    const b = target.closest('button')
    if (!b) return
    const a = b.dataset
    if (b.id === 'menu' || b.id === 'close') document.body.classList.toggle('open', b.id === 'menu')
    if (b.classList.contains('close')) ($('sheet') as HTMLDialogElement).close()
    if ('play' in a) {
      player.action('play')
      return
    }
    if ('line' in a && a.line) {
      player.action(a.line)
      return
    }
    if ('pick' in a) return
    if ('lot' in a || 'impact' in a) return
    stop()
    if ('mode' in a && a.mode) {
      mode = a.mode
      saveURL()
      headings()
      display()
    }
    if ('step' in a) {
      if (b.closest('.film')) player.pick(+a.step!)
      else jump(+a.step!)
    }
    if ('prev' in a) jump(n - 1)
    if ('next' in a) jump(n + 1)
    if ('export' in a) csv()
    if ('all' in a) csv(true)

    if ('print' in a) window.print()
    if ('fav' in a) {
      favorites = favorites.includes(r.id)
        ? favorites.filter((id) => id !== r.id)
        : favorites.concat(r.id)
      b.textContent = favorites.includes(r.id) ? '★ 已收藏' : '☆ 收藏路线'
      try {
        localStorage.setItem(favKey, JSON.stringify(favorites))
      } catch {
        b.textContent = '仅本次会话'
      }
    }
  })
  const processRouter = TwinUI.createNavigation(render)

  const smoke: Record<string, string[]> = {
    '16a': [
      '收料界面要问清烟包毛重还是扣皮净重，等级单和过磅单分别能证明什么。',
      '混合投料时，一箱成品可能牵涉多个原烟批。单看成品箱签难以还原每次投料。',
      '同一物料吸水后湿重可能增加。对比不同工段的重量前，先统一干湿口径。',
      '看两边的分选效果。烟片里残留多少梗，和梗上还带多少叶，是不同问题。',
      '片烟、梗、碎片可能有不同的干燥和包装路径。这里只沿烟片主线前进。',
      '箱内水分和整批平均水分不能互相替代。重量、水分和箱号应对应同一交接单元。',
      '试着选“批次追溯”，从一箱片烟出发查看哪个制丝批使用了它。',
    ],
    '16b': [
      '领料计划和实际投料之间可能有未投完的尾箱。追溯起点应取实际投料记录。',
      '原料从压实状态变为松散烟片，体积变化不等于产量变化。',
      '操作记录可追踪到工序位置，资料库不提供配方和添加参数。',
      '这里还没有切丝。贮叶与贮丝之间至少隔着切制和叶丝处理。',
      '切制完成仍可能在后续输送中产生碎丝。不同位置取样不宜直接比较。',
      '对照前后工段时把水分迁移与物料流失分别核对。',
      '图中把梗丝和薄片丝作为可选输入。复烤烟梗不等于可直接掺入的梗丝。',
      '搬运烟丝箱的车辆编号只能说明物流交接。柜式供丝与箱式配送的交接记录不同。',
    ],
    '16c': [
      '箱号、喂丝机号和卷烟机号可能分别管理。用料窗口可能跨班次。',
      '连续烟条还没有分切。“烟条”和包装后的“条烟”不能混用。',
      '成形纸属于滤棒支线，接装纸在这里将滤嘴段和烟支连接。',
      '抽样结果只代表对应的样本和时段，剔除数量另行记录。',
      '小盒更换版次可能早于条盒，必须分两次记录切换。',
      '盒数、条数和件数的转换依据本品规包装定义，不能全厂写死一个倍率。',
      '成品件码是追溯入口。在“批次追溯”中选择件烟，可同时反查原烟、滤棒和包装批。',
    ],
    '16d': [
      '统计分类明确区分丝束原料制造与卷烟制造。本例从外购丝束开始。',
      '丝束到滤棒的计量对象变化，需保留丝束包到成形时段的对应关系。',
      '只示意普通成形主线。资料中的特殊结构为企业实例，不代表所有滤棒。',
      '成形机和接装机可能分属不同车间，滤棒盘是可以追踪的中间交接单元。',
      '这里的交付物是滤棒，不是烟支。成品支线的接装和检测在后续工位。',
    ],
    '16e': [
      '原料接收要区分碎片、梗和末。资料没有给出某个卷烟厂实际采用的配方。',
      '液相经过处理后与片基重新汇合。在系统内部转移的质量不应重复算作原料。',
      '此处借用造纸的纤维成形原理。制成的片基与直接分离出的烟片是两种物料。',
      '看两个上游批号能否在同一卷上找到对应。',
      '再造烟叶是另一个生产边界的产品。从薄片到制丝用料还存在中间加工。',
    ],
  }
  const topics: Record<string, string[]> = {
    '16a': ['216x1', '3.1', '3.1', '3.1', '210', '210', '210'],
    '16b': ['11', '11', '11', '5', '6', '11', '6', '205'],
    '16c': ['5.1x1', '5.1x2', '5.1x2', '11', '5.1', '5.1', '5.1'],
    '16d': ['216x1', '8x3', '8', '8x2', '8x2'],
    '16e': ['7.3', '12', '12', '12', '7.3'],
  }
  function tobaccoNote() {
    const [title, url] = refs[topics[r.id][n]]
    return `<div class="field">${smoke[r.id][n]}<br><a class="link" rel="noopener noreferrer" target="_blank" href="${url}">相关资料　${title} ↗　<small>${reachLabel(topics[r.id][n])}</small></a></div><div class="tobacco">${[
      ['16a', '复烤'],
      ['16b', '制丝'],
      ['16c', '卷接包'],
      ['16d', '滤棒 → 接装'],
      ['16e', '再造烟叶 → 制丝'],
    ]
      .map(
        ([id, s], i) =>
          `<a href="#${id}" class="${id === r.id ? 'on' : ''}">${s}</a>${i < 2 ? '→' : ''}`,
      )
      .join('')}</div>`
  }
  // Lot links are invented for teaching. Paths contain no production parameters.
  render()

  installNavigation(scope, {
    player,
    render,
    restore: (state: any) => {
      resume = state
    },
  })
  return () => {
    processRouter.dispose()
    player.remove()
  }
}
