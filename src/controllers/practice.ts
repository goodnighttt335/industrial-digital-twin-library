import workshop from '@engine/v03/station.js'
import type { PageScope } from '../usePage'

interface TrialState {
  i: number
  a: number
  b: number
  invA: boolean
  invB: boolean
  invQ: boolean
  gate: number
  elapsed: number
  count: number
  feedback: string
  passed: number[]
}

interface ProbeState {
  enabled: boolean
  task: number
  gate: number
  negA: boolean
  negB: boolean
  negY: boolean
  checked: boolean
}

interface PracticeState {
  probe: ProbeState
  page: number
  s: Record<string, any>
  k: number
  tag: number
  labels: boolean
  clear: boolean
  expand: boolean
  door: number
  opened: boolean
  e: number
  speed: number
  drawer: boolean
  solo: boolean
  soloBefore?: boolean
  watch: number[]
  filter: string
  events: [string, string][]
  rack: number
  savedCam: [number, number, number] | null
  restoreCam?: boolean
  guide: boolean
  tour?: boolean
}

export function start(scope: PageScope) {
  let frameHandle = 0
  // Closed teaching sandbox. No program addresses, controller or external side effects.
  const lessons = [
    ['串联条件', 'A 和 B 同时亮时，结果灯才亮。', '比较两个输入中只有一个亮的情况。', '0001'],
    ['并联条件', '至少有一个输入亮，结果灯就亮。', '两边都亮时，结果也应亮。', '0111'],
    ['取反', '只要 A 熄灭，结果灯就亮。B 不参与判断。', '用取反观察 A 的相反状态。', '1100'],
    ['条件排除', '只在 A 亮、B 灭时点亮结果。', '其中一个条件需要取反。', '0010'],
    ['单侧触发', '两个输入恰好有一个亮时，点亮结果。', '两边相同的两种情况都应熄灭。', '0110'],
    ['状态一致', '当两边都亮或都灭时点亮结果。', '相同与不同的结果相反。', '1001'],
    [
      '延时观察',
      '保持 A 点亮两秒，观察计时完成。关闭 A 后计时归零。',
      '只累计连续点亮的教学时间。',
    ],
    ['边沿计数', '使 A 从灭变亮三次，观察计数。持续点亮只计一次。', '先关再开才产生新的一次变化。'],
  ]
  const trial: TrialState = {
    i: 0,
    a: 0,
    b: 0,
    invA: false,
    invB: false,
    invQ: false,
    gate: 0,
    elapsed: 0,
    count: 0,
    feedback: '',
    passed: [],
  }
  const trials = ['与 AND', '或 OR', '异或 XOR', '只看 A']
  function truth(a: number, b: number) {
    const A = a ^ Number(trial.invA),
      B = b ^ Number(trial.invB)
    return [A & B, A | B, A ^ B, A][trial.gate] ^ Number(trial.invQ)
  }
  function taskStart(i: number) {
    Object.assign(trial, {
      i,
      a: 0,
      b: 0,
      invA: false,
      invB: false,
      invQ: false,
      gate: 0,
      elapsed: 0,
      count: 0,
      feedback: '',
    })
  }
  function output() {
    return trial.i === 6
      ? +(trial.elapsed >= 2)
      : trial.i === 7
        ? +(trial.count >= 3)
        : truth(trial.a, trial.b)
  }
  function taskAction(a: string, i: number) {
    if (a === 'task') taskStart(i)
    if (a === 'default') taskStart(trial.i)
    if (a === 'gate') trial.gate = (trial.gate + 1) % 4
    if (a === 'a' || a === 'b') {
      trial[a] = 1 - trial[a]
      if (a === 'a') {
        if (trial.a) trial.count++
        else trial.elapsed = 0
      }
    }
    if (a === 'invA' || a === 'invB' || a === 'invQ') trial[a] = !trial[a]
    trial.feedback = ''
    if (a === 'hint') trial.feedback = lessons[trial.i][2]
    if (a === 'check') {
      const wanted = lessons[trial.i][3]
      let wrong = wanted ? [0, 1, 2, 3].find((k) => truth(k >> 1, k % 2) !== +wanted[k]) : undefined
      if (wanted && wrong !== undefined)
        trial.feedback =
          '再想想。A = ' +
          (wrong >> 1) +
          '，B = ' +
          (wrong % 2) +
          '，预期 ' +
          wanted[wrong] +
          '，当前 ' +
          truth(wrong >> 1, wrong % 2) +
          '。'
      else if (!wanted && !output()) trial.feedback = '尚未达到目标。' + lessons[trial.i][2]
      else {
        if (!trial.passed.includes(trial.i)) trial.passed.push(trial.i)
        trial.feedback = wanted ? '通过 · 4 种输入全部吻合。' : '通过 · 已观察到目标状态。'
      }
    }
  }
  function taskHTML() {
    const t = trial,
      i = t.i,
      binary = i < 6
    return `<div class="lesson"><div class="bar"><div><small>独立练习　 /　 不影响三维设备</small><h2>${lessons[i][0]}</h2></div><b>已通过 ${t.passed.length} / 8</b></div>
 <div class="choices">${lessons.map(([title], j) => button('task:' + j, (t.passed.includes(j) ? '✓ ' : '') + title, j === i)).join('')}</div>
 <p>${lessons[i][1]}</p>
 <div class="schematic"><span>┃</span>${button('a', 'A　' + t.a, !!t.a)}${binary ? button('invA', t.invA ? '取反 A' : '直通 A', t.invA) + button('gate', trials[t.gate]) + button('b', 'B　' + t.b, !!t.b) + button('invB', t.invB ? '取反 B' : '直通 B', t.invB) + button('invQ', t.invQ ? '取反结果' : '直通结果', t.invQ) : '<strong id="counter"></strong>'}<b id="bulb"></b><span>┃</span></div>
 <small>${binary ? '点击输入切换状态。点击中间的运算符和取反按钮编辑规则，再检查全部四种输入。' : '用 A 切换输入。教学计时独立于设备播放。'}</small>
 ${binary ? '<table><tr><th>A</th><th>B</th><th>预期</th><th>你的结果</th></tr>' + [0, 1, 2, 3].map((k) => '<tr class="' + (k === 2 * t.a + t.b ? 'current' : '') + '"><td>' + (k >> 1) + '</td><td>' + (k % 2) + '</td><td>' + lessons[i][3][k] + '</td><td>' + truth(k >> 1, k % 2) + '</td></tr>').join('') + '</table>' : ''}
 <div class="choices">${button('check', '检查答案', true)}${button('hint', '讲思路')}${button('default', '恢复默认')}${button('task:' + ((i + 1) % 8), '下一题 →')}</div><b class="feedback">${t.feedback}</b></div>`
  }
  function taskTick(dt: number) {
    if (trial.i === 6 && trial.a) trial.elapsed = Math.min(2, trial.elapsed + dt)
    const count = $('counter')
    if (count)
      count.textContent =
        trial.i === 6 ? trial.elapsed.toFixed(1) + ' / 2.0 s' : trial.count + ' / 3 次'
    const bulb = $('bulb')
    if (bulb) {
      bulb.className = output() ? 'on' : ''
      bulb.textContent = output() ? '● 亮' : '○ 灭'
    }
  }

  // A separate observation lamp reads the animation, never drives it.
  const freshProbe = (): ProbeState => ({
    enabled: false,
    task: 0,
    gate: 1,
    negA: false,
    negB: false,
    negY: false,
    checked: false,
  })
  const goals = ['左头持片', '右头持片', '左侧轮次未持片', '右侧轮次未持片']
  const checkpoints = Array.from(
    { length: 20 },
    (_, i) => 6 * Math.floor(i / 5) + (workshop.gates[i % 5] + workshop.gates[(i % 5) + 1]) / 2,
  )
  function lampRead(p: any) {
    const r = S.probe
    const a = +p.code[12],
      b = +(p.d < 0),
      x = a ^ +r.negA,
      y = b ^ +r.negB
    const result = [x & y, x | y, x ^ y, x][r.gate] ^ +r.negY
    const expected = +[p.code[13], p.code[14], !a && b, !a && !b][r.task]
    return { a, b, result, expected, ok: result === expected }
  }
  function probeHTML() {
    const r = S.probe,
      rows = checkpoints.map((t) => lampRead(signals({ ...initial(), t }))),
      miss = rows.findIndex((x) => !x.ok)
    return `<div class="bar"><h3>随动验算</h3>${button('probe', '退出')}</div>
 <p>调整规则，让观察灯仅在<strong>${goals[r.task]}</strong>时亮。灯不改变设备运动。</p>
 <div class="choices">${goals.map((v, i) => button('goal:' + i, v, i === r.task)).join('')}</div>
 <div class="probeForm">
 ${button('negA', (r.negA ? '非 ' : '') + 'A　持片反馈', r.negA)}
 ${button('logic', trials[r.gate], true)}
 ${button('negB', (r.negB ? '非 ' : '') + 'B　左侧轮次', r.negB)}
 ${button('negY', r.negY ? '输出取反' : '直接输出', r.negY)}</div>
 <small>点输入或输出取反，点运算符切换规则。</small>
 <div class="bar">${button('audit', '验算 20 个阶段', true)} ${button('probeDefault', '恢复默认')}</div>
 ${r.checked ? `<div class="audit">${rows.map((v, i) => `<button data-a="checkpoint:${i}" title="第 ${Math.floor(i / 5) + 1} 轮 · ${phases[i % 5][0]} · ${checkpoints[i]} 秒" class="${v.ok ? 'yes' : 'no'}">${v.ok ? '✓' : '×'} ${i + 1}</button>`).join('')}</div><p>正常批次 · ${rows.filter((x) => x.ok).length} / 20 吻合。${miss < 0 ? '所有阶段中点均通过。' : '点击标记回看对应动作。'}</p>${miss < 0 ? '' : button('checkpoint:' + miss, '定位首个不符点 →')}` : ''}`
  }
  function probeUpdate(p: any) {
    const on = S.page === 0 && S.probe.enabled
    const panel = $('observation')
    panel.hidden = !on
    if (!on) return
    const v = lampRead(p),
      stamp = [v.a, v.b, v.expected, v.result].join()
    if (panel.dataset.stamp === stamp) return
    panel.dataset.stamp = stamp
    panel.innerHTML = `<span>A ${v.a}　B ${v.b}</span> <b class="${v.result ? 'glow' : ''}">● 观察灯 ${v.result}</b><span>目标 ${v.expected}</span><strong>${v.ok ? '✓ 吻合' : '× 不符'}</strong>`
    panel.classList.toggle('miss', !v.ok)
  }
  function probeAction(op: string, i: number) {
    const r = S.probe
    if (op === 'probe') {
      if (S.page !== 0) go(0)
      r.enabled = !r.enabled
      if (r.enabled) {
        setState('pause')
        rebuild()
        S.k = -1
        S.drawer = false
        document.body.classList.remove('wide')
      }
    } else if (op === 'checkpoint') {
      if (S.s.latch || S.s.lost || S.s.emptyR || S.s.emptyL) {
        notify('验算基于正常批次，请先解除演练条件和锁定')
        return
      }
      seek(checkpoints[i])
      return
    } else if (op === 'audit') r.checked = true
    else {
      r.checked = false
      if (op === 'probeDefault') Object.assign(r, freshProbe(), { enabled: true, task: r.task })
      if (op === 'goal') r.task = i
      if (op === 'logic') r.gate = (r.gate + 1) % 4
      if (op === 'negA' || op === 'negB' || op === 'negY') r[op] = !r[op]
    }
    lastInfo = ''
    refresh()
    if (op === 'audit') document.querySelector('.audit')?.scrollIntoView({ block: 'nearest' })
  }

  const { parts, phases, gates, initial, signals, command, tags, rules } = workshop
  const $ = (id: string) => document.getElementById(id)!
  const tabs = [
    '3D 设备',
    '逻辑图',
    '电气设计',
    '教学梯形图',
    'I/O 变量',
    '监控表',
    '组态',
    '程序信息',
    '入门练习',
  ]
  const button = (op: string, title: string, on = false) =>
    `<button data-a="${op}" class="${on ? 'active' : ''}">${title}</button>`
  const badge = (i: number) => `<span class="value" data-bit="${i}"></span>`
  const S: PracticeState = {
    probe: freshProbe(),
    page: 0,
    s: initial(),
    k: -1,
    tag: 9,
    labels: false,
    clear: false,
    expand: false,
    door: 0,
    opened: false,
    e: 0,
    speed: 1,
    drawer: false,
    solo: false,
    watch: [0, 6, 8, 9, 12],
    filter: '',
    events: [],
    rack: 0,
    savedCam: null,
    guide: false,
  }
  const savedKey = 'ly.workshop.v03'
  let model: any = null,
    lastFrame = performance.now(),
    lastStamp = '',
    lastInfo = '',
    lastBits = '',
    lastPhase = -1,
    tid: ReturnType<typeof setTimeout> | undefined
  const query = new URLSearchParams(location.search)
  const pad = (i: number) => String(i).padStart(2, '0')
  const safe = (t: unknown) =>
    String(t)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  function notify(t: string) {
    $('toast').textContent = t
    $('toast').className = 'show'
    clearTimeout(tid)
    tid = setTimeout(() => ($('toast').className = ''), 3200)
  }
  function record(t: string) {
    S.events.unshift([S.s.t.toFixed(2), t])
    S.events.length = Math.min(48, S.events.length)
  }
  function setState(op: string, a?: number) {
    const was = signals(S.s)
    S.s = command(S.s, op, a)
    const p = signals(S.s)
    if (op !== 'tick') {
      const name = (
        {
          start: '启动',
          pause: '暂停',
          step: '单步',
          manual: '模式切换',
          seek: '跳转',
          stop: '急停演练',
          door: '防护门',
          reset: '复位',
          emptyL: '左仓缺片',
          emptyR: '右仓缺片',
          lost: '吸附反馈',
        } as Record<string, string>
      )[op]
      if (name) record(name + '　' + p.reason)
    } else if (p.phase !== was.phase || p.i !== was.i || p.done !== was.done) {
      record(p.done ? '示意批次完成' : (p.d < 0 ? '左侧 ' : '右侧 ') + phases[p.phase][0])
      if (!p.ok && !p.done) notify(p.reason)
    }
  }
  function go(page: number) {
    if (page === S.page) return
    if (S.expand) rebuild()
    if (S.page === 2 || page === 2) {
      if (page === 2 && model)
        S.savedCam = [
          model.controls.getAzimuthalAngle(),
          Math.PI / 2 - model.controls.getPolarAngle(),
          model.controls.getDistance(),
        ]
      S.opened = page === 2
      S.expand = false
      S.k = page === 2 ? 8 : -1
      if (page !== 2 && S.savedCam) S.restoreCam = true
    }
    if (page === 8 || page === 2) setState('pause')
    S.page = page
    S.filter = ''
    $('workspace').scrollTop = 0
    document.querySelector('aside')!.scrollTop = 0
    if (page !== 0 && page !== 2) document.body.classList.remove('wide')
    render()
  }
  function focusPart(i: number) {
    S.probe.enabled = false
    if (i >= 8 && S.page !== 2) go(2)
    else if (i < 8 && S.page !== 0) go(0)
    S.k = i
    if (i >= 9) S.opened = true
    const j = tags.findIndex((v: any) => v[2] === i)
    if (j >= 0) S.tag = j
    render()
  }
  function selectTag(i: number) {
    S.tag = i
    S.k = tags[i][2]
    if (S.page === 0 && S.k >= 8) S.solo = false
    lastInfo = ''
    render()
  }
  function blockTag(i: number) {
    const v = tags[i]
    return `<button data-a="tag:${i}" class="node ${i === S.tag ? 'picked' : ''}" data-node="${i}"><code>${v[0]}</code>${v[1]}${badge(i)}</button>`
  }
  function graph() {
    const columns = [
      [0, 1, 2, 3, 4, 5, 16],
      [6, 7, 8, 9, 12],
      [10, 11, 13, 14, 15],
    ]
    const nodes: Record<number, [number, number]> = {}
    columns.forEach((ids, c) =>
      ids.forEach((id, j) => (nodes[id] = [c * 330, 20 + j * (c ? 93 : 66) + (c ? 10 : 0)])),
    )
    let lines = ''
    for (const [i, row] of tags.entries())
      for (let j of row[3]) {
        let [x, y] = nodes[j],
          [a, b] = nodes[i]
        let path
        if (x === a)
          path = `M${x + 224} ${y + 23} C${x + 287} ${y + 23} ${a + 287} ${b + 23} ${a + 224} ${b + 23}`
        else path = `M${x + 224} ${y + 23} C${x + 287} ${y + 23} ${a - 65} ${b + 23} ${a} ${b + 23}`
        lines += `<path class="${[i, j].includes(S.tag) ? 'picked' : ''}" data-path="${j}" d="${path}"/>`
      }
    return `<div class="bar"><h2>信号关系</h2>${button('locate', '定位部件 ↗')}</div>
 <p>从条件跟到结果。选择一个信号，查看参与判断的上游条件与当前值。</p><div class="graphbox"><div class="graph">
 <svg viewBox="0 0 884 480">${lines}</svg>${Object.entries(nodes)
   .map(
     ([i, [x, y]]) =>
       `<div style="left:${(100 * x) / 884}%;top:${(100 * y) / 480}%">${blockTag(+i)}</div>`,
   )
   .join('')}</div></div>
 <small>蓝框为选中项，绿线表示来源值为真。阶段条件见右侧说明。</small>`
  }
  function ladder() {
    const rows: [number, (number | string)[]][] = [
      [7, [0, 1, 5]],
      [8, [6, 7, '反馈满足', '未完成']],
      [9, [8, '播放请求']],
      [10, [9, '换位阶段']],
      [11, [9, '送料阶段']],
      [12, [4, '持片区间']],
      [13, [12, '左侧轮次']],
      [14, [12, '右侧轮次']],
      [15, [9, '下放阶段']],
    ]
    return `<div class="bar"><h2>教学梯形图</h2><div>${button('probe', '随动验算')}${button('page:8', '自己编写练习 →', true)}</div></div><p>选择触点或结果线圈追踪信号。这里展示简化布尔关系，不生成可下装程序。</p><div class="ladder">${rows.map(([i, src], j) => `<div class="rung"><small>${pad(j + 1)}</small>${src.map((x) => (typeof x === 'number' ? `<button data-a="tag:${x}" data-node="${x}">┤ ${tags[x][0]} ├<small>${tags[x][1]}</small></button>` : `<span data-cond="${x}">┤ · ├<small>${x}</small></span>`)).join('')}<button class="coil" data-a="tag:${i}" data-node="${i}">( ${tags[i][0]} )<small>${tags[i][1]}</small></button></div>`).join('')}</div>`
  }
  function variables() {
    const watch = S.page === 5
    return `<div class="bar"><h2>${watch ? '监控表' : 'I/O 与变量'}</h2>${button('page:' + (watch ? 4 : 5), watch ? '＋ 添加监控' : '查看监控 ' + S.watch.length)}</div>
 <input id="filter" type="search" placeholder="搜索编号或名称" value="${safe(S.filter)}" aria-label="搜索信号">
 <table><thead><tr><th>编号</th><th>名称</th><th>状态</th><th>监控</th></tr></thead><tbody>${tags.map(([code, name]: [string, string], j: number) => (watch && !S.watch.includes(j) ? '' : `<tr data-row="${j}"><td><code>${code}</code></td><td>${button('tag:' + j, name, j === S.tag)}</td><td>${badge(j)}</td><td>${button('pin:' + j, S.watch.includes(j) ? '移除' : '＋ 添加')}</td></tr>`)).join('')}</tbody></table><p id="noRows" hidden>暂无符合条件的信号。</p>
 ${watch ? '<h3>最近 12 秒 · 模拟时间</h3><div id="trend"></div><small>横向每格 1 秒，亮色为真。按当前演练条件重算，非历史采集。</small>' : ''}`
  }
  function faults() {
    return `<div class="choices">${[
      ['emptyL', '左仓缺片'],
      ['emptyR', '右仓缺片'],
      ['lost', '吸附反馈缺失'],
    ]
      .map(([k, v]) => button(k, v + '　' + (S.s[k] ? '开' : '关'), S.s[k]))
      .join('')}</div>`
  }
  function configuration() {
    return `<h2>演练组态</h2><p>ST–04 / 四片教学批次。调节观察速度，或加入可撤销的异常。设置仅影响本机动画。</p>
 <article><h3>播放速度</h3><div class="choices">${[0.25, 0.5, 1, 2].map((v) => button('rate:' + v, v + '×', v === S.speed)).join('')}</div><h3>故障条件</h3>${faults()}
 <p>缺片在相应取片前阻塞，吸附反馈缺失会冻结持片区间。取消异常后重新启动。复位保留已选择的故障条件。</p>
 <h3>显示</h3><div class="choices">${button('label', '信号标注', S.labels)}${button('cover', '隐藏外罩', S.clear)}${button('night', '夜间主题', document.body.classList.contains('night'))}</div></article>
 <p>只读通道组　6 个输入条件 / 4 个中间量 / 6 个动作与反馈 / 1 个完成标志。</p>`
  }
  function info() {
    return `<div class="bar"><h2>项目与案例要求</h2>${button('save', '保存当前项目', true)}</div><article><small>ST–04　 /　 Z 型叠片原理　 /　 规则模拟</small>
 <h3>为什么左右两边要轮流取片？</h3><p>观察两种色片交替放置，隔膜在叠台换位时覆盖前一层。蓝橙只用来辨识来源。重点看单片由谁支承、何时移交。</p>
 <ol><li>点启动，确认塔灯变绿。选择“横移对位”，检查持片反馈。</li><li>在操作面板打开“右仓缺片”，观察何时无法继续。</li><li>从 M03 追到 M01，解释阻塞。关闭缺片，重新启动。</li><li>观察 4 张色片是否都只计数一次。切换单步可逐段验证。</li></ol>
 <p>本例简化定位、吸附、隔膜折返和机械结构，省略真实生产参数、工艺处方及接线。非工艺验证和操作培训工具。模拟秒没有产能含义。</p>
 ${button('guide', '开始缺片挑战', true)} ${button('page:8', '逻辑练习')}</article>
 <h3>最近事件</h3><div id="events"></div>`
  }
  function rackHTML() {
    const pages = [
      '<p>功能模块按教学用途分组，可点击器件或下表定位。</p>' +
        parts
          .slice(9)
          .map(([t]: [string], i: number) => button('part:' + (i + 9), pad(i + 1) + '　' + t, i + 9 === S.k))
          .join(''),
      '<p>从上到下依次观察供电与逻辑、输入输出、端子分界。隔离显示可看清不同层次。</p>' +
        button('part:9', '上层 · 供电') +
        button('part:10', '上层 · 逻辑') +
        button('part:11', '中层 · 接口') +
        button('part:12', '下层 · 端子'),
      '<p>功能示意图 · 不表示实际接线。</p>' +
        [0, 7, 8, 9, 11].map((i) => blockTag(i)).join('<div class="arrow">↓</div>'),
    ]
    const i = S.k >= 8 ? S.k : 8
    return `<div class="bar"><h3>E–01　独立电柜</h3>${button('cabdoor', S.opened ? '关闭柜门' : '打开柜门')}</div><div class="choices">${['模块表', '柜内布局', '功能图'].map((t, j) => button('rack:' + j, t, S.rack === j)).join('')}</div><div class="rack">${pages[S.rack]}</div><article><h3>${parts[i][0]}</h3><p>${parts[i][1]}</p></article>${button('page:0', '← 返回整机')}</div>`
  }
  function explanation() {
    const [id, name, k, src] = tags[S.tag],
      q = signals(S.s)
    if (S.page === 2) return rackHTML()
    if (S.page !== 0) {
      if (S.page === 8)
        return (
          '<h3>逻辑实验台</h3><p>每道练习独立运行。先预测结果，再切换输入。通过后可以在“我的项目”中保存练习进度。</p>' +
          button('page:3', '回教学梯形图')
        )
      return `<div class="bar"><h3>${id}　${name}</h3>${badge(S.tag)}</div>
  <p>${rules[S.tag]}</p><h4>来源条件</h4>${src.length ? src.map(blockTag).join('') : '<p>由演练输入或时间位置给定。</p>'}
  <div class="choices">${button('pin:' + S.tag, S.watch.includes(S.tag) ? '移出监控' : '加入监控')}${button('locate', '看对应部件 ↗', true)}</div>`
    }
    if (S.probe.enabled) return probeHTML()
    const i =
      S.k >= 0 ? S.k : q.phase === 1 || q.phase === 3 ? (q.d < 0 ? 2 : 3) : phases[q.phase][2]
    return `<div class="bar"><h3>${S.k < 0 ? '随动讲解' : '部件定位'}</h3>${button('follow', '跟随工序', S.k < 0)}</div>
 <article><b>${parts[i][0]}</b><p>${parts[i][1]}</p></article>
 <div class="partgrid">${parts
   .slice(0, 9)
   .map(([name]: [string], j: number) => button('part:' + j, pad(j + 1) + '　' + name, j === i))
   .join('')}</div>
 <div class="bar">${button('page:1', '信号追踪 →')}${button('probe', '随动验算')}${button('guide', '缺片挑战')}</div>`
  }
  function togglePanel() {
    $('controls').hidden = !S.drawer
    if (!S.drawer) return
    const keys = [
      ['start', S.s.run ? '暂停' : '启动', 'green'],
      ['pause', '停止', 'red'],
      ['reset', '复位', 'yellow'],
      ['stop', S.s.stop ? '解除急停' : '急停演练', 'red'],
      ['door', S.s.door ? '关门' : '开门演练', 'grey'],
      ['manual', S.s.manual ? '切自动' : '切单步', 'grey'],
      ['step', '单步推进', 'blue'],
      ['emptyL', '左仓缺片', 'blue'],
      ['emptyR', '右仓缺片', 'blue'],
      ['lost', '反馈缺失', 'blue'],
    ]
    $('controls').innerHTML =
      '<div class="console">' +
      keys
        .map(
          ([k, name, c]) =>
            `<button data-a="${k}" class="${c} ${S.s[k] ? 'pressed' : ''}"><i></i>${name}</button>`,
        )
        .join('') +
      '</div><small>虚拟操作面板 · 只改变教学时间与显示状态。' +
      (S.s.manual ? '当前为单步模式。' : '当前为自动模式。') +
      '</small>'
  }
  function render() {
    document.body.dataset.page = String(S.page)
    $('tabs').innerHTML = tabs.map((t, i) => button('page:' + i, t, S.page === i)).join('')
    const three = [0, 2].includes(S.page)
    $('scene').hidden = !three
    $('workspace').hidden = three
    const pageViews: Record<number, () => string> = {
      1: graph,
      3: ladder,
      4: variables,
      5: variables,
      6: configuration,
      7: info,
      8: taskHTML,
    }
    $('workspace').innerHTML = three ? '' : pageViews[S.page]()
    $('workspace').scrollTop = 0
    if ($('filter')) {
      $('filter').oninput = filterRows
      filterRows()
    }
    if (S.page === 8) taskTick(0)
    $('steps').innerHTML = phases
      .map(([t]: [string], i: number) => button('phase:' + i, pad(i + 1) + '　' + t))
      .join('')
    $('steps').insertAdjacentHTML(
      'beforeend',
      '<select id="turn" aria-label="片次">' +
        [1, 2, 3, 4]
          .map(
            (j, i) =>
              '<option value="' + i + '">第 ' + j + ' 片 · ' + (j % 2 ? '左' : '右') + '</option>',
          )
          .join('') +
        '</select>',
    )
    $('turn').onchange = (e: Event) => seek(6 * Number((e.target as HTMLSelectElement).value))
    $('cover').hidden = S.page === 2
    $('solo').hidden = S.page === 2
    $('labels').innerHTML = ''
    lastInfo = lastBits = lastStamp = ''
    lastPhase = -1
    refresh()
  }
  function filterRows() {
    S.filter = ($('filter') as HTMLInputElement).value
    let n = 0
    for (const el of document.querySelectorAll<HTMLElement>('[data-row]')) {
      el.hidden = !tags[Number(el.dataset.row)]
        .slice(0, 2)
        .join('')
        .toLowerCase()
        .includes(S.filter.trim().toLowerCase())
      if (!el.hidden) n++
    }
    $('noRows').hidden = !!n
  }
  function trends() {
    if (!$('trend')) return
    const end = Math.max(12, S.s.t)
    $('trend').innerHTML = S.watch
      .map(
        (i) =>
          '<div><code>' +
          tags[i][0] +
          '</code>' +
          Array.from({ length: 48 }, (_, j) => {
            const t = end - 12 + j / 4
            return (
              '<i class="' +
              (t > S.s.t ? 'future' : signals({ ...S.s, t }).code[i] ? 'high' : '') +
              '"></i>'
            )
          }).join('') +
          '</div>',
      )
      .join('')
  }
  function refresh() {
    const p = signals(S.s)
    probeUpdate(p)
    const key = [
      S.k,
      S.tag,
      S.page,
      S.probe.enabled ? 0 : p.phase,
      S.probe.enabled ? 0 : p.i,
      S.rack,
      S.opened,
      S.watch.join(),
    ].join('|')
    if (lastInfo !== key) {
      lastInfo = key
      $('detail').innerHTML = explanation()
      lastBits = ''
    }
    const stamp = [
      p.phase,
      p.i,
      p.reason,
      p.count,
      S.s.manual,
      S.s.emptyL,
      S.s.emptyR,
      S.s.lost,
      S.s.door,
      S.s.stop,
      S.drawer,
      S.speed,
      S.expand,
      S.labels,
      S.clear,
      S.solo,
      S.guide,
    ].join('|')
    if (stamp !== lastStamp) {
      lastStamp = stamp
      let expl = phases[p.phase][1]
      if (p.done) expl = '四张示意片都已交付，复位后可再试。'
      else if (!p.clear) expl = '先关闭模拟门、解除演练急停，再点复位。不会自动重启。'
      else if (!p.stock) expl = '本轮没有可取的色片。取消对应的缺片演练，再点启动。'
      else if (!p.ok) expl = '取消反馈缺失演练后再启动。模型已冻结，未模拟掉片。'
      else if (S.guide) expl = '观察下一次换位。右侧轮到取片时会发生什么？'
      $('summary').innerHTML =
        `<div class="bar"><strong class="status ${p.red || (!p.ok && !p.done) ? 'warn' : p.moving ? 'go' : ''}">●　${p.reason}</strong><code>已放 ${p.count} / 4</code></div><h2>${p.done ? '本轮完成' : (p.d < 0 ? '左侧' : '右侧') + ' · ' + phases[p.phase][0]}</h2><p>${expl}</p>${S.guide ? button('endguide', '退出挑战') : ''}`
      $('start').textContent = S.s.run
        ? 'Ⅱ 暂停'
        : S.s.manual
          ? '▷ 单步'
          : p.done
            ? '↻ 重播'
            : '▶ 启动'
      $('speed').textContent = S.speed + '×'
      $('exp').textContent = S.expand ? '复装' : '拆解'
      $('cover').textContent = S.clear ? '显示外罩' : '隐藏外罩'
      $('label').classList.toggle('active', S.labels)
      $('solo').textContent = S.solo ? '整站' : '单机'
      $('panel').classList.toggle('active', S.drawer)
      ;($('turn') as HTMLSelectElement).value = String(p.i)
      document
        .querySelectorAll('#steps button')
        .forEach((el, i) => el.classList.toggle('active', i === p.phase))
      togglePanel()
    }
    const bits = [...p.code, p.phase, p.i, p.need].join('')
    if (bits !== lastBits) {
      lastBits = bits
      document.querySelectorAll<HTMLElement>('[data-bit]').forEach((el) => {
        const v = p.code[Number(el.dataset.bit)]
        el.textContent = String(+v)
        el.classList.toggle('lit', v)
      })
      document
        .querySelectorAll<HTMLElement>('[data-node]')
        .forEach((el) => el.classList.toggle('live', p.code[Number(el.dataset.node)]))
      document
        .querySelectorAll<Element>('[data-path]')
        .forEach((el) => el.classList.toggle('lit', p.code[Number((el as HTMLElement).dataset.path)]))
      const predicates = [
        !p.hold || !S.s.lost,
        !p.done,
        S.s.run,
        p.phase === 0,
        p.phase === 2,
        p.hold,
        p.d < 0,
        p.d > 0,
        p.phase === 3,
      ]
      document
        .querySelectorAll('[data-cond]')
        .forEach((el, i) => el.classList.toggle('live', predicates[i]))
    }
    $('clock').textContent = S.s.t.toFixed(2) + ' s'
    ;($('seek') as HTMLInputElement).value = String(S.s.t)
    $('stateLine').textContent = 'ST–04　/　' + (S.s.manual ? '单步' : '自动') + '　/　' + p.reason
    if ($('events'))
      $('events').innerHTML =
        S.events
          .map(([t, s]) => '<div><code>' + safe(t) + ' s</code>　' + safe(s) + '</div>')
          .join('') || '还没有操作。'
    if ($('trend') && (lastPhase !== Math.floor(S.s.t * 4) || $('trend').dataset.state !== bits)) {
      lastPhase = Math.floor(S.s.t * 4)
      $('trend').dataset.state = bits
      trends()
    }
  }

  function rebuild() {
    if (S.expand && S.page === 0) S.solo = S.soloBefore ?? false
    S.expand = false
    S.e = 0
  }
  function seek(t: number) {
    if (S.s.latch) {
      ;($('seek') as HTMLInputElement).value = String(S.s.t)
      ;($('turn') as HTMLSelectElement).value = String(signals(S.s).i)
      notify('演练锁定，解除后复位')
      return
    }
    rebuild()
    S.k = -1
    setState('seek', t)
    refresh()
  }
  function labels(p: any) {
    if (!S.labels) {
      $('labels').replaceChildren()
      return
    }
    const pins =
      S.page === 2
        ? [
            [10, 8],
            [11, 9],
            [12, 16],
          ]
        : [
            [0, 0],
            [2, 13],
            [3, 14],
            [5, 10],
            [7, 9],
            [6, p.d < 0 ? 2 : 3],
          ]
    const markup = pins
      .map(
        ([k, j]) =>
          `<button data-a="track:${j}" class="${p.code[j] ? 'lit' : ''}">${tags[j][0]} · ${+p.code[j]}</button>`,
      )
      .join('')
    if ($('labels').dataset.last !== markup || !$('labels').childElementCount) {
      $('labels').innerHTML = markup
      $('labels').dataset.last = markup
    }
    const { clientWidth: w, clientHeight: h } = $('labels')
    const taken: [number, number][] = []
    pins.forEach(([k, j], i) => {
      const [a, b, z] = model.project(k),
        el = $('labels').children[i] as HTMLElement
      const x = Math.min(w - 40, Math.max(40, w * a)),
        y = Math.min(h - 58, Math.max(60, h * b))
      el.hidden =
        z > 1 ||
        z < -1 ||
        a < 0 ||
        a > 1 ||
        b < 0 ||
        b > 1 ||
        taken.some(([l, t]) => Math.abs(l - x) < 78 && Math.abs(t - y) < 28)
      if (!el.hidden) {
        el.style.left = x + 'px'
        el.style.top = y + 'px'
        taken.push([x, y])
      }
    })
  }
  function frame(now: number) {
    const dt = Math.max(0, Math.min(0.1, (now - lastFrame) / 1000))
    lastFrame = now
    if (S.s.run && !S.tour) {
      setState('tick', dt * S.speed)
      refresh()
    }
    if (S.page === 8) taskTick(dt)
    const animate = (u: number, enabled: boolean) =>
      enabled ? Math.min(1, u + dt * 1.65) : Math.max(0, u - dt * 1.65)
    S.e = animate(S.e, S.expand)
    S.door = animate(S.door, S.opened)
    if (model && (S.page === 0 || S.page === 2)) {
      const p = signals(S.s)
      const drawn = model.draw(p, {
        focus: S.page === 2 ? 'cab' : S.solo ? 'machine' : 'all',
        e: S.e,
        expand: S.expand || S.e > 0,
        k: S.k,
        clear: S.clear,
        open: S.door,
      })
      if (S.restoreCam && S.savedCam) {
        S.restoreCam = false
        const [a, b, d] = S.savedCam
        model.home(a, b)
        model.cam.position.sub(model.controls.target).setLength(d).add(model.controls.target)
        model.controls.update()
      }
      if (
        drawn ||
        (S.labels && !$('labels').childElementCount) ||
        (!S.labels && $('labels').childElementCount)
      )
        labels(p)
    }
    frameHandle = requestAnimationFrame(frame)
  }
  function projects(): any[] {
    let old: unknown = []
    try {
      old = JSON.parse(localStorage.getItem(savedKey) || '[]')
    } catch {}
    return Array.isArray(old) ? old : []
  }
  function storeProgress() {
    const rows = projects()
    const entry = {
      date: new Date().toLocaleString('zh-CN'),
      t: S.s.t,
      page: S.page,
      s: { ...S.s, run: false },
      watch: S.watch,
      probe: { ...S.probe },
      trial: { ...trial },
      k: S.k,
      tag: S.tag,
      speed: S.speed,
      events: S.events,
      solo: S.solo,
      clear: S.clear,
      labels: S.labels,
    }
    try {
      localStorage.setItem(savedKey, JSON.stringify([entry, ...rows].slice(0, 12)))
      notify('已存到本机 · 恢复后保持暂停')
    } catch {
      notify('浏览器存储不可用，未保存')
    }
  }
  function archives() {
    const d = $('archive') as HTMLDialogElement
    d.innerHTML =
      '<div class="bar"><h2>我的项目</h2>' +
      button('close', '关闭') +
      '</div><p>本机最近 12 个进度。加载后保持暂停。</p>' +
      projects()
        .map(
          (r, i) =>
            '<article class="bar"><div>' +
            safe(r.date) +
            '<p>ST–04　' +
            tabs[r.page] +
            '　' +
            Number(r.t).toFixed(2) +
            ' s</p></div>' +
            button('load:' + i, '载入', true) +
            '</article>',
        )
        .join('') +
      button('save', '保存当前进度')
    if (!d.open) d.showModal()
  }
  function handle(op: string, i = 0) {
    switch (op) {
      case 'probe':
      case 'goal':
      case 'logic':
      case 'negA':
      case 'negB':
      case 'negY':
      case 'audit':
      case 'checkpoint':
      case 'probeDefault':
        probeAction(op, i)
        return
      case 'page':
        go(i)
        $('tabs').querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'center' })
        return
      case 'part':
        focusPart(i)
        return
      case 'follow':
        S.k = -1
        break
      case 'locate':
        focusPart(tags[S.tag][2])
        return
      case 'tag':
        selectTag(i)
        return
      case 'track':
        go(1)
        selectTag(i)
        return
      case 'pin':
        S.watch = S.watch.includes(i) ? S.watch.filter((k) => k !== i) : [...S.watch, i]
        render()
        return
      case 'rack':
        S.rack = i
        render()
        return
      case 'cabdoor':
        S.opened = !S.opened
        S.expand = false
        S.k = 8
        render()
        return
      case 'solo':
        if (S.expand) {
          rebuild()
          S.solo = false
        } else S.solo = !S.solo
        break
      case 'wide':
        document.body.classList.toggle('wide')
        $('wide').textContent = document.body.classList.contains('wide') ? '显示说明' : '展开视图'
        break
      case 'cam':
        model?.home(S.page === 2 ? -0.26 : 0.41, S.page === 2 ? 0.135 : 0.29)
        break
      case 'front':
        model?.home(0, 0.02)
        break
      case 'side':
        model?.home(Math.PI / 2, 0.05)
        break
      case 'night':
        document.body.classList.toggle('night')
        $('night').textContent = document.body.classList.contains('night') ? '日间' : '夜间'
        if (S.page === 6) render()
        break
      case 'label':
        S.labels = !S.labels
        if (S.page === 6) render()
        break
      case 'cover':
        S.clear = !S.clear
        if (S.page === 6) render()
        break
      case 'panel':
        S.drawer = !S.drawer
        break
      case 'exp':
        S.expand = !S.expand
        setState('pause')
        if (S.page === 2) S.opened = true
        if (S.expand && S.page === 0) {
          S.soloBefore = S.solo
          S.solo = true
        } else if (S.page === 0) S.solo = S.soloBefore ?? false
        break
      case 'phase':
        seek(signals(S.s).i * 6 + (gates[i] + gates[i + 1]) / 2)
        return
      case 'speed':
        S.speed = [0.25, 0.5, 1, 2][([0.25, 0.5, 1, 2].indexOf(S.speed) + 1) % 4]
        if (S.page === 6) render()
        break
      case 'rate':
        S.speed = i
        render()
        return
      case 'guide':
        if (S.s.latch) {
          notify('请先解除演练锁定并复位')
          return
        }
        S.probe.enabled = false
        go(0)
        S.s = { ...initial(), t: 4.5, emptyR: true, run: true }
        S.drawer = true
        S.guide = true
        rebuild()
        S.k = -1
        record('右仓缺片挑战开始')
        break
      case 'endguide':
        S.guide = false
        S.s.emptyR = false
        setState('pause')
        break
      case 'start':
        if (S.s.run) {
          setState('pause')
          break
        }
        if (S.s.t >= 24) setState('reset')
        if (!signals(S.s).ok) {
          notify(signals(S.s).reason)
          break
        }
        rebuild()
        S.k = -1
        setState(S.s.manual ? 'step' : 'start')
        break
      case 'step':
        if (!S.s.manual) {
          notify('请切换到单步模式')
          break
        }
        rebuild()
        setState('step')
        break
      case 'pause':
      case 'reset':
      case 'door':
      case 'stop':
      case 'manual':
      case 'lost':
      case 'emptyL':
      case 'emptyR':
        if (op === 'reset' && (S.s.stop || S.s.door)) notify('请先关闭模拟门并解除急停')
        if (op === 'reset') {
          rebuild()
          S.k = -1
        }
        setState(op)
        if (op === 'emptyR' && !S.s.emptyR && S.guide) {
          S.guide = false
          notify('已消除缺片条件，点启动继续')
        }
        if (S.page === 6) render()
        break
      case 'save':
        storeProgress()
        if (($('archive') as HTMLDialogElement).open) archives()
        break
      case 'archive':
        archives()
        break
      case 'close':
        ;($('archive') as HTMLDialogElement).close()
        break
      case 'load': {
        const entry = projects()[i]
        if (!entry) break
        const { date, t, trial: tr, ...state } = entry
        Object.assign(S, { probe: freshProbe() }, state, {
          expand: false,
          e: 0,
          guide: false,
          opened: entry.page === 2,
          restoreCam: false,
          filter: '',
        })
        Object.assign(trial, tr)
        ;($('archive') as HTMLDialogElement).close()
        render()
        return
      }
      default:
        if (S.page === 8) {
          taskAction(op, i)
          render()
        }
    }
    refresh()
  }
  scope.listen(document, 'click', (e: Event) => {
    const b = (e.target as Element | null)?.closest('[data-a]') as HTMLElement | null
    if (!b || !b.dataset.a) return
    const [op, arg] = b.dataset.a.split(':')
    handle(op, Number(arg))
  })
  $('seek').oninput = (e: Event) => seek(Number((e.target as HTMLInputElement).value))
  scope.listen(window, 'keydown', (e: Event) => {
    const ke = e as KeyboardEvent
    if (
      (ke.target as Element | null)?.matches('input,select,button') ||
      ($('archive') as HTMLDialogElement).open
    )
      return
    if (ke.key === ' ') {
      ke.preventDefault()
      handle('start')
    }
    if (ke.key === 'Escape' && S.drawer) handle('panel')
  })
  const valid = (name: string, max: number) => {
    const k = Number(query.get(name))
    return Number.isInteger(k) && k >= 0 && k < max ? k : 0
  }
  if (query.has('tag')) S.tag = valid('tag', tags.length)
  S.page = valid('page', 9)
  S.opened = S.page === 2
  S.drawer = query.has('panel')
  S.s.t = Math.min(24, Math.max(0, Number(query.get('t')) || 0))
  if (query.has('lesson')) {
    S.page = 8
    taskStart(valid('lesson', 8))
  }
  if (query.has('part')) {
    S.k = valid('part', parts.length)
    S.page = S.k >= 8 ? 2 : 0
    S.opened = S.page === 2
  }
  if (query.has('play') && S.page === 0) S.s = command(S.s, 'start')
  render()
  try {
    model = workshop.stacker($('mount'), focusPart)
    $('load').hidden = true
  } catch (err) {
    $('load').textContent = '无法建立 WebGL 2 场景，请检查浏览器图形加速。逻辑与练习仍可用。'
    console.error(err)
  }
  frameHandle = requestAnimationFrame(frame)

  if (query.has('probe')) handle('probe')
  if (query.has('projects')) archives()
  if (query.has('challenge')) handle('guide')

  return () => {
    cancelAnimationFrame(frameHandle)
    model?.dispose?.()
  }
}
