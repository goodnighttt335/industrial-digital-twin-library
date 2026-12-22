import { units as rawUnits } from '../three/units.js'
import { steps, sim, markers } from '../three/sim.js'
import { sites, industries, z, icon } from './data'
import type { PageScope } from '../usePage'

interface LabModel {
  draw(state: { focus: number; part: number; m: number; e: number; t: number; block: boolean }): void
  home(yaw?: number, pitch?: number): void
  dispose(): void
}

export function createLab(scope: PageScope, renderPage: (() => void) | null) {
  const query = new URLSearchParams(location.search),
    n = sites[Number(query.get('s')) - 1] ? Number(query.get('s')) : 1,
    site = sites[n - 1],
    units = rawUnits as typeof import('@engine/engine.js').default.units
  let ui = +(query.get('u') || 0) || 0,
    M = +(query.get('m') || 0) || Number(site[3]),
    view = 'home',
    device = 0,
    stage = 1,
    lesson = 0,
    industry = 23,
    article = 0,
    condition = true,
    answered = -1,
    score = 0,
    criterion = 0,
    spatial = 0
  const $ = (id: string) => document.getElementById(id)!,
    btn = (t: string, a: string, c = '') => `<button class="${c}" data-do="${a}">${t}</button>`
  const pic = (key: string) => `<img class="art" alt="原创设备示意" src="art/${key}.webp">`
  const mini = (s: unknown) => `<span class="mono">${s}</span>`,
    label = (s: string) => `<span class="eyebrow">${s}</span>`
  const primary = (t: string, a = 'flow') => btn(t + '　↗', a, 'primary')
  const parts = (d: number, active = -1) =>
    units[d][3]
      .map(([k], j) =>
        btn(mini(z(j + 1)) + k + '<i>↗</i>', 'part:' + j, j === active ? 'active' : ''),
      )
      .join('')
  const chips = (arr: string[], k: number, a: string) =>
    '<div class="chips">' +
    arr.map((s, i) => btn(s, a + ':' + i, i === k ? 'active' : '')).join('') +
    '</div>'
  function header() {
    return `<header>${btn(icon + '<b>良夜工业</b>' + mini(site[2]), 'home', 'logo')}<nav>${btn(['', '发现', '展台', '旅程', '图纸', '课程', '行业', '实验室', '读本', '对照', '车间'][n], 'home', view === 'home' ? 'here' : '')}${btn('设备库', 'devices', view === 'devices' ? 'here' : '')}${btn('工艺流程', 'flows', view === 'flows' ? 'here' : '')}${btn('行业分类', 'sectors', view === 'sectors' ? 'here' : '')}</nav><div class="end">${self === top ? '<a href="index.html">行业工艺 ↗</a>' : ''}<span class="live">教学样例</span></div></header>`
  }
  const tile = (img: string, id: string, t: string, a: string) =>
    btn(pic(img) + '<div>' + mini(id) + '<h3>' + t + '</h3></div><i>↗</i>', a, 'tile')
  const row = (d: number) => tile(d + 'angle', units[d][0], units[d][1], 'dev:' + d)
  const process = () => tile('line', 'FLOW–01', '线边料箱交接', 'flow')
  const tags = () =>
    [23, 13, 12, 31]
      .map((k, i) =>
        btn(
          industries[k][0] + ' ' + ['汽车', '化工', '炼油', '生物工程'][i],
          'industry:' + k,
          k === industry ? 'active' : '',
        ),
      )
      .join('')
  const featured = () =>
    `<div class="bar"><h2>精选样例</h2>${btn('浏览全部设备 →', 'devices')}</div><div class="tiles">${row(0) + row(1) + process()}</div>`
  function catalog() {
    return `<div class="catalog"><div class="intro">${label('01　 /　 EQUIPMENT LIBRARY')}<h1>工业设备图鉴</h1><p>从一台机器，读懂一条生产线。</p><form id="find"><span>⌕</span><input id="search" placeholder="搜索设备、部件、流程或行业" autocomplete="off"><button>搜索 ↗</button></form><div class="chips">${['AGV', '滚筒', '交接', '汽车'].map((s) => btn(s, 'term:' + s)).join('')}</div></div><div class="object">${pic('0angle')}${btn('＋　AGV–01', 'dev:0', 'flag')}</div></div><div id="results">${featured()}</div>`
  }
  function results() {
    let q = ($('search') as HTMLInputElement).value.trim().toLowerCase()
    if (!q) {
      $('results').innerHTML = featured()
      return
    }
    let s =
      units.map((u, i) => (JSON.stringify(u).toLowerCase().includes(q) ? row(i) : '')).join('') +
      ('线边交接物流流程料箱工艺agv滚筒输送'.includes(q) ? process() : '') +
      industries
        .map(([c, t, f], i) =>
          (String(c) + String(t) + String(f)).includes(q)
            ? btn(t + ' · 规划 ↗', 'industry:' + i, 'tile')
            : '',
        )
        .join('')
    $('results').innerHTML =
      '<h2>检索结果</h2><div class="tiles">' +
      (s || '<p>当前样例未收录。试试 AGV、滚筒或汽车。</p>') +
      '</div>'
  }
  function showroom() {
    return `<div class="show"><div>${label('EQUIPMENT　 /　 0' + (device + 1) + ' — 02')}<h1>${device ? 'CV' : 'AGV'}<em>.</em></h1><h2>${units[device][1]}</h2><p>${units[device][2]}</p>${primary('进入三维展台', 'dev:' + device)}</div><div class="turn">${pic(device + 'back')}<span>＋</span></div><div class="sideidx">${[0, 1].map((i) => btn(z(i + 1), 'choose:' + i, i === device ? 'active' : '')).join('')}</div></div><div class="showbar">${btn('←', 'choose:' + (1 - device))}${btn('→', 'choose:' + (1 - device))}　${mini('SERIES　 /　 MOBILE LOGISTICS')}<div></div>${btn('看两台设备如何协作　↗', 'flow')}</div>`
  }
  function stations(a: string, k?: number) {
    return (
      '<div class="stages">' +
      steps
        .map(([s], i) =>
          btn(mini(z(i + 1)) + '<strong>' + s + '</strong>', a + ':' + i, k === i ? 'active' : ''),
        )
        .join('') +
      '</div>'
    )
  }
  function journey() {
    return `<div class="bar"><div>${label('B–017　/　单件追踪')}<h1>一只料箱的旅程</h1></div>${primary('从这一步播放', 'playstep:' + stage)}</div><div class="route">${pic('route' + stage)}<div class="routebox" style="left:${[21, 25, 42, 62, 74][stage]}%">B-017</div></div>${stations('stage', stage)}<div class="explain">${mini(steps[stage][2])}<strong>${steps[stage][1]}</strong>${btn('定位设备　↗', 'dev:' + (stage > 2 ? 1 : 0))}</div>`
  }
  function drawing() {
    return `<div class="blue"><div class="sheet">${label('FIG 0' + (device + 1) + '　 /　 EXPLODED VIEW')}${pic(device + 'exp')}<div class="stamp">LY – 27　 /　 ${units[device][0]}　·　示意图　 NTS</div></div><div class="bom">${label('ASSEMBLY　 /　 装配索引')}<h1>${units[device][1]}</h1>${chips(['AGV–01', 'CV–02'], device, 'choose')}<div class="parts">${parts(device)}</div>${primary('打开三维拆解', 'explode:' + device)}</div></div>`
  }
  const questions: [string, string[], number, string][] = [
    [
      '接收区被占用，料箱会怎样？',
      ['留在车上', '立即进入辊道'],
      0,
      '本例需要对接完成且接收区可用，两个条件缺一不可。',
    ],
    [
      '料箱正跨过接缝，谁托着它？',
      ['只有固定辊道', '两段一起支承'],
      1,
      '箱底有一部分仍在车上，前段已经压到固定滚筒。',
    ],
    [
      '交接完成后，车和箱如何移动？',
      ['车箱一起返回', '车空载返回'],
      1,
      '末端留箱，车空载返回。任务中只有一个 B-017。',
    ],
  ]
  function quiz() {
    const [q, a, ok, why] = questions[lesson],
      cnt = [0, 1, 2].filter((i) => score & (1 << i)).length
    return `<div class="classroom"><aside>${label('MY COURSE')}<h2>物流基础课</h2><p>已通过 ${cnt} / 3 题</p><div class="progress"><i style="width:${(cnt * 100) / 3}%"></i></div>${['到站与等待', '交接与支承', '完成与返回'].map((t, i) => btn((score & (1 << i) ? '✓　' : z(i + 1) + '　') + t, 'lesson:' + i, lesson === i ? 'active' : '')).join('')}${btn('重置学习记录', 'restart')}</aside><div class="learn"><div class="demo">${pic(['ice', 'line', '1angle'][lesson])}${label('LESSON　0' + (lesson + 1))}</div><h2>${q}</h2>${chips(a, answered, 'answer')}<p>${answered === -1 ? '先选一个答案，再去模拟中验证。' : (answered === ok ? '✓ 正确。' : '再想想。') + why}</p>${primary('用模拟验证', 'verify')} ${answered === ok ? btn('下一题 →', 'lesson:' + ((lesson + 1) % 3)) : ''}</div></div>`
  }
  function directory() {
    let [c, name, sub] = industries[industry]
    return `<div class="directory"><aside><h2>行业索引</h2>${mini('C　 /　31 大类 + 专题')}<div class="scroll">${[31, ...industries.slice(0, 31).map((_, i) => i)].map((i) => btn(mini(industries[i][0]) + industries[i][1], 'sector:' + i, i === industry ? 'active' : '')).join('')}</div></aside><div class="directorybody"><div class="chips">${tags()}</div>${label('INDUSTRY　 /　 ' + c + '　·　专题内容规划中')}<h1>${name}</h1><p>${sub}</p><div class="industryart"><div>${mini('共用能力　/　厂内物流')}<h2>从线边配送开始</h2><p>以通用料箱为例，查看车与辊道的交接。行业专用产线待建。</p>${primary('查看共用流程')}</div>${pic('hero')}</div><div class="chips">${btn('AGV 设备详情 ↗', 'dev:0')}${btn('固定输送机 ↗', 'dev:1')}</div></div></div>`
  }
  function signals() {
    return `<div class="bar"><div>${label('SIMULATION　/　T + 04.0 s')}<h1>交接信号实验室</h1></div>${btn('接收区　' + (condition ? '占用 ●' : '空闲 ○'), 'condition', 'switch')}</div><div class="io"><div class="logic">${mini('INPUT　　01 / 02')}<h3>车辆对接</h3><strong>TRUE</strong><hr><h3>接收可用</h3><strong class="${condition ? 'off' : ''}">${condition ? 'FALSE' : 'TRUE'}</strong></div><div class="machine">${pic('unit')}<div class="chips">${btn('AGV–01 ↗', 'dev:0')}${btn('CV–02 ↗', 'dev:1')}</div></div><div class="logic">${mini('OUTPUT　/　AND')}<h3>允许移交</h3><strong class="${condition ? 'off' : ''}">${condition ? 'FALSE' : 'TRUE'}</strong><hr><p>${condition ? '接收区已有占用标记，料箱等待。' : '两个条件同时成立，料箱可以通过。'}</p>${primary('回放验证', 'logic')}</div></div><div class="trace">${mini('SIGNAL　 /　 00 — 04 s')}<svg viewBox="0 0 840 74" preserveAspectRatio="none"><path d="M0 31H630V6H840 M0 67H630${condition ? '' : 'V42'}H840" fill="none" stroke="currentColor" stroke-width="2"/></svg>对接 / 许可</div>`
  }
  function magazine() {
    let [title, sub, copy, img, a] = [
      [
        '移动的',
        '一段路',
        '车驶入接驳区，箱子却纹丝不动。看一看底盘和辊台，弄清两套运动怎样分工。',
        'hero',
        'dev:0',
      ],
      [
        '短暂的',
        '共同支承',
        '从车面到固定辊道，有一刻谁都不能缺席。把动画停在料箱跨越接缝的瞬间。',
        'line',
        'jump:2',
      ],
      [
        '抵达的',
        '那一刻',
        '车回去了，箱子留下来。到位检测和区段状态如何标记这次交接？',
        '1angle',
        'dev:1',
      ],
    ][article]
    return `<div class="mast">${mini('良夜　 /　 工业读本')}<b>物与流</b>${mini('VOL. 01　·　物流篇')}</div><div class="spread"><div><em>0${article + 1}</em><h1>${title}<br>${sub}</h1><p>${copy}</p>${primary('打开随文模型', a)}</div><figure>${pic(img)}<figcaption>FIG. 0${article + 1}　　 ${['载箱', '移交', '接收'][article]}</figcaption></figure></div><div class="mast">${btn('← 上一页', 'article:' + ((article + 2) % 3))}${mini('0' + (article + 1) + '　 /　 03')}${btn('下一页 →', 'article:' + ((article + 1) % 3))}</div>`
  }
  function dual() {
    return `<div class="bar"><h1>移动与固定</h1>${chips(['作用', '部件', '交接'], criterion, 'criterion')}</div><div class="dual">${units.map((u, i) => btn(mini('0' + (i + 1) + '　 /　 ' + u[0]) + '<h2>' + u[1] + '　↗</h2>' + pic(i + (criterion === 1 ? 'exp' : 'angle')) + '<p>' + [u[2], u[3].map((s) => s[0]).join(' / '), ['停靠并把箱子交出去。', '接过箱子，送至缓存位置。'][i]][criterion] + '</p>', (criterion === 1 ? 'explode:' : 'dev:') + i)).join('')}</div><center>${primary('同屏看协作')}</center>`
  }
  function floor() {
    return `<div class="floor"><div class="floorgrid"></div><div class="pinhead">${label('ZONE 01　 /　 LINE SIDE')}<h1>线边接驳区</h1>${mini('01 F　　 教学工位')}</div><div class="island">${pic('line')}${btn('01　移动站', 'hot:0', 'pin ' + (spatial ? '' : 'active'))}${btn('02　接收站', 'hot:1', 'pin b ' + (spatial ? 'active' : ''))}</div><div class="mapinfo">${mini(units[spatial][0])}<h2>${units[spatial][1]}</h2><p>${units[spatial][2]}</p>${primary('进入工位', 'dev:' + spatial)}</div><div class="footmap">${btn('◎　跟随 B-017　→', 'flow', 'primary')}${btn('切换工位 ⇄', 'hot:' + (1 - spatial))}</div></div>`
  }
  function directoryPage() {
    if (view === 'sectors') return directory()
    if (view === 'devices')
      return (
        label('EQUIPMENT　/　两台可用') +
        '<h1>设备库</h1><div class="tiles bigtiles">' +
        row(0) +
        row(1) +
        '</div><h2>跨行业应用</h2><div class="chips">' +
        tags() +
        '</div>'
      )
    return (
      label('PROCESS　/　一个可用流程') +
      '<h1>工艺流程</h1><div class="tiles bigtiles">' +
      process() +
      '</div>' +
      stations('jump') +
      '<p>厂内物流 · 12 秒教学周期。点击任一步定位，查看设备如何配合。</p>' +
      primary('试试接收区占用', 'blocked')
    )
  }
  function paint() {
    if (renderPage) return renderPage()
    document.body.className = 's' + n + ' u' + ui
    document.title = z(n) + ' ' + site[0] + ' · 良夜工业'
    $('app').innerHTML =
      header() +
      '<main class="' +
      view +
      '">' +
      (view === 'home'
        ? [catalog, showroom, journey, drawing, quiz, directory, signals, magazine, dual, floor][
            n - 1
          ]()
        : view === 'lab'
          ? work()
          : directoryPage()) +
      '</main>'
    if ($('find')) {
      $('find').onsubmit = (e) => {
        e.preventDefault()
        results()
        $('results').scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
      $('search').oninput = results
    }
    if (document.querySelector('.scroll')) {
      const a = document.querySelector<HTMLElement>('.scroll .active')
      if (a?.parentElement) a.parentElement.scrollTop = a.offsetTop - a.parentElement.offsetTop - 70
    }
  }

  let model: LabModel | null = null,
    animation = 0,
    time = 0,
    running = false,
    block = false,
    explode = 0,
    goal = 0,
    part = -1,
    focus = 2,
    rate = 1,
    feedback = '',
    origin = 'home',
    prevStage = -1,
    before = 0
  function extra() {
    const t = [
      ['图鉴 · 选一项部件，查看它如何参与交接。', '回设备库', 'devices'],
      ['展厅 · 从低角度看轮毂与滚筒。', '低角度特写', 'closeup'],
      ['追踪 B-017 · 何时由两段辊面共同支承？', '到交接瞬间', 'seek:2'],
      ['装配 · 先看横向轴系，再观察各组分离。', '复位至斜视', 'homecam'],
      [questions[lesson][0], '返回答题', 'home'],
      [industries[industry][1] + ' / 共用厂内物流', '切换行业', 'sectors'],
      ['输入与许可 · 试着改变接收区状态。', '查看信号表', 'signals'],
      [
        '随文观察 · ' + ['车辆与滚筒分时动作', '接缝下方的两段支承', '箱子留下，空车离开'][article],
        '继续阅读',
        'home',
      ],
      ['设备分工 · 回看移动站和固定站的差别。', '两机同屏', 'unit:2'],
      ['空间定位 · 观察两个对接端的相对位置。', '正上方俯视', 'above'],
    ][n - 1]
    return (
      '<div class="related">' +
      t[0] +
      btn(t[1] + ' ↗', t[2]) +
      '</div><div id="signals" hidden></div>'
    )
  }
  function work() {
    return `<div class="labtitle">${btn('← 返回', 'back')}<h2 id="device"></h2><div class="chips">${btn('移动站', 'unit:0')}${btn('固定站', 'unit:1')}${btn('协作流程', 'unit:2')}</div>${btn('收起说明', 'hide')}</div>
 <div class="labgrid"><div class="viewport"><div id="mount"></div><div class="tools">${btn('复位视角', 'homecam')}${btn('正视', 'front')}${btn('侧视', 'side')}</div><div class="notice" id="notice"></div><span class="hint">拖动环绕 · 滚轮缩放 · 点选部件</span></div><aside><div id="panel"></div>${extra()}</aside>
 <div class="timeline"><div class="controls">${btn('播放', 'start', 'primary')}${btn('重置', 'reset')}${btn('拆解', 'exp')}${btn('1×', 'rate')}<input id="time" aria-label="教学时间" type="range" min="0" max="12" step=".01"><b id="clock"></b>${btn('模拟占用', 'block')}</div>${stations('seek')}</div></div>`
  }
  const by = (a: string) => document.querySelector<HTMLButtonElement>('[data-do="' + a + '"]')!
  function panel() {
    $('device').textContent = focus === 2 ? '线边料箱交接' : units[focus][1]
    for (let i = 0; i < 3; i++) by('unit:' + i).classList.toggle('active', i === focus)
    const u = units[device],
      p = part >= 0 ? u[3][part % 5] : null
    $('panel').innerHTML =
      `<div class="bar">${label('PARTS　/　' + u[0])}${btn('换设备 ⇄', 'unit:' + (1 - device))}</div><div class="parts">${parts(device, part < 0 ? -1 : part % 5)}</div><div class="blurb"><h3>${p ? p[0] : u[1]}</h3><p>${p ? p[1] : u[2]}</p></div><div class="read"><b id="step"></b><p id="why"></p><div id="io"></div></div>`
    prevStage = -1
  }
  function paintState() {
    const u = sim(time, block)
    if (u.stage !== prevStage) {
      prevStage = u.stage
      if (focus === 2 && part === -1 && device !== +(u.stage > 2)) {
        device = +(u.stage > 2)
        panel()
      }
      document
        .querySelectorAll('.stages button')
        .forEach((e, i) => e.classList.toggle('active', i === u.stage))
      $('step').textContent = '0' + (u.stage + 1) + '　' + steps[u.stage][0]
    }
    $('why').textContent = u.wait
      ? '接收区被占用，移交许可为否。点击「释放占用」后继续。'
      : steps[u.stage][1]
    $('io').textContent =
      '已对接 ' +
      (u.docked ? '是' : '否') +
      '　许可 ' +
      (u.permit ? '是' : '否') +
      '　交付 ' +
      u.delivered +
      ' 箱'
    if (!$('signals').hidden)
      $('signals').textContent =
        '对接 ' +
        Number(u.docked) +
        '　接收可用 ' +
        Number(!block) +
        '　允许交接 ' +
        Number(u.permit) +
        '　末端到位 ' +
        Number(u.arrived)
    $('clock').textContent = time.toFixed(2) + ' s'
    ;($('time') as HTMLInputElement).value = String(time)
    by('start').textContent = u.wait
      ? '等待接收'
      : running
        ? '暂停'
        : time === 12
          ? '重播'
          : '播放动画'
    by('start').disabled = u.wait
    by('block').textContent = block ? '释放占用' : '模拟占用'
    by('block').classList.toggle('active', block)
    by('exp').textContent = goal ? '复装' : '爆炸拆解'
    $('notice').textContent = u.wait
      ? '等待接收 · 料箱留在车上'
      : goal
        ? '拆解示意 · 已暂停'
        : feedback || 'B-017　/　' + u.host
  }
  function frame(now: number) {
    const delta = (now - before) / 1000,
      dt = Math.max(0, Math.min(0.1, delta))
    before = now
    if (explode !== goal)
      explode = goal ? Math.min(1, explode + dt * 1.7) : Math.max(0, explode - dt * 1.7)
    if (running && explode === 0) {
      time = sim(time + rate * dt, block).t
      if (time >= 12 || (block && time >= 4)) running = false
      paintState()
    }
    model?.draw({ focus, part, m: M - 1, e: explode, t: time, block })
    animation = requestAnimationFrame(frame)
  }
  function selectPart(k: number) {
    part = k
    device = Math.floor(k / 5)
    if (focus !== 2 && focus !== device) focus = device
    if (running) running = false
    if (document.querySelector('.labgrid.closed')) hide()
    panel()
    paintState()
  }
  function hide() {
    let closed = document.querySelector('.labgrid')!.classList.toggle('closed')
    by('hide').textContent = closed ? '展开说明' : '收起说明'
  }
  async function enter(d: number, t = 3.5, auto = false, b = false, ex = 0, p = -1) {
    origin = view
    view = 'lab'
    device = d === 2 ? +(t >= 6.3) : d
    focus = d
    time = t
    running = auto
    block = b
    goal = ex
    explode = 0
    part = p
    rate = 1
    feedback = ''
    paint()
    panel()
    paintState()
    window.scrollTo(0, 0)
    const host = $('mount')
    try {
      const { default: LY } = await import('@engine/engine.js')
      if (!host.isConnected || view !== 'lab') return
      model = LY.create(host, selectPart)
      before = performance.now()
      frame(before)
    } catch (e) {
      if (!host.isConnected) return
      host.textContent = '三维视图未能启动，请检查网络。请用支持 WebGL 2 的浏览器并启用图形加速。'
      console.error(e)
    }
  }
  function show(v: string) {
    cancelAnimationFrame(animation)
    model?.dispose()
    model = null
    view = v
    paint()
    window.scrollTo(0, 0)
  }
  function action(x: string) {
    const [a, val] = x.split(':'),
      k = +val
    if (['home', 'devices', 'flows', 'sectors', 'back'].includes(a))
      return show(a === 'back' ? origin : a)
    if (a === 'term') {
      ;($('search') as HTMLInputElement).value = val
      results()
      return
    }
    if (a === 'dev') return enter(k)
    if (a === 'flow') return enter(2, 0, true)
    if (a === 'jump' || a === 'playstep') return enter(2, markers[k], a === 'playstep')
    if (a === 'blocked' || a === 'logic') return enter(2, 3, true, a === 'blocked' || condition)
    if (a === 'verify') return enter(2, [4, 5.6, 10.8][lesson], false, lesson === 0)
    if (a === 'explode') return enter(k, 3.5, false, false, 1)
    if (a === 'part')
      return view === 'lab'
        ? selectPart(device * 5 + k)
        : enter(device, 3.5, false, false, 1, device * 5 + k)
    if (a === 'industry') {
      industry = k
      return show('sectors')
    }
    if (view !== 'lab') {
      switch (a) {
        case 'sector':
          industry = k
          break
        case 'choose':
          device = k
          break
        case 'stage':
          stage = k
          break
        case 'criterion':
          criterion = k
          break
        case 'hot':
          spatial = k
          break
        case 'article':
          article = k
          break
        case 'condition':
          condition = !condition
          break
        case 'lesson':
          lesson = k
          answered = -1
          break
        case 'answer':
          answered = k
          if (k === questions[lesson][2]) score |= 1 << lesson
          break
        case 'restart':
          lesson = score = 0
          answered = -1
          break
      }
      paint()
      return
    }
    feedback = ''
    switch (a) {
      case 'hide':
        hide()
        break
      case 'front':
        model?.home(0, 0.09)
        break
      case 'side':
        model?.home(1.571, 0.11)
        break
      case 'above':
        model?.home(0, 1.55)
        break
      case 'closeup':
        model?.home(-0.88, 0.16)
        break
      case 'signals':
        $('signals').hidden = !$('signals').hidden
        by('signals').textContent = $('signals').hidden ? '查看信号表 ↗' : '收起信号表'
        break
      case 'homecam':
        model?.home()
        break
      case 'start':
        if (!running) {
          goal = 0
          focus = 2
          part = -1
          if (time === 12) time = 0
          panel()
        }
        running = !running
        break
      case 'unit':
        part = -1
        focus = k
        running = false
        goal = 0
        if (k !== 2) {
          device = k
          time = k === 1 ? 9 : 3.5
          block = false
        }
        panel()
        break
      case 'exp':
        if (!goal) {
          running = false
          focus = device
          time = 3.5
          block = false
          goal = 1
          panel()
        } else goal = 0
        break
      case 'seek':
        if (block && markers[k] > 4) feedback = '占用阻止移交'
        time = sim(markers[k], block).t
        focus = 2
        part = -1
        running = false
        goal = 0
        panel()
        break
      case 'reset':
        time = 0
        focus = 2
        goal = explode = 0
        running = block = false
        part = -1
        rate = 1
        by('rate').textContent = '1×'
        panel()
        model?.home()
        break
      case 'rate':
        rate = rate === 1 ? 0.5 : rate === 0.5 ? 2 : 1
        by('rate').textContent = rate + '×'
        break
      case 'block':
        block = !block
        goal = 0
        focus = 2
        part = -1
        if (block) {
          time = 3
          feedback = '占用演练 · 从对接开始'
        }
        running = true
        panel()
        break
    }
    paintState()
  }
  scope.listen(document, 'input', (e) => {
    const tgt = e.target as HTMLInputElement | null
    if (tgt?.id === 'time') {
      time = sim(+tgt.value, block).t
      running = false
      goal = 0
      focus = 2
      part = -1
      feedback = ''
      panel()
      paintState()
    }
  })
  scope.listen(document, 'click', (e) => {
    const b = (e.target as Element | null)?.closest<HTMLElement>('[data-do]')
    if (b?.dataset.do) action(b.dataset.do)
  })
  scope.listen(window, 'message', (ev) => {
    const e = ev as MessageEvent
    if (e.source !== parent || !e.data || e.data.type !== 'style') return
    ui = e.data.u
    M = e.data.m || Number(site[3])
    document.body.className = 's' + n + ' u' + ui
  })
  scope.listen(window, 'keydown', (ev) => {
    const e = ev as KeyboardEvent
    const tgt = e.target as Element | null
    if (
      self !== top &&
      ['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key) &&
      !tgt?.matches('input,select,textarea')
    ) {
      e.preventDefault()
      parent.postMessage({ key: e.key }, '*')
    }
  })

  return {
    paint,
    show,
    action,
    enter,
    work,
    btn,
    mini,
    label,
    pic,
    stations,
    units,
    steps,
    get view() {
      return view
    },
    dispose() {
      cancelAnimationFrame(animation)
      model?.dispose()
    },
  }
}
export function start(scope: PageScope) {
  const lab = createLab(scope, null)
  lab.paint()
  return lab.dispose
}
