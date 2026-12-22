import workshop from '@engine/v03/station.js'
import type { PageScope } from '../usePage'

interface CourseRig {
  draw(t: number, k?: number, spread?: number): { label: string; flags: boolean[]; stage: number }
  home(yaw?: number, pitch?: number): void
  dispose?: () => void
}

interface CourseUnit {
  id: string
  sub: string
  title: string
  guide: string
  stages: string[]
  signals: string[]
  parts: string[]
  hints: string[]
  times: number[]
  topics?: string[]
  questions: [string, string][]
}

export function start(scope: PageScope) {
  let frameHandle = 0
  const $ = (id: string) => document.getElementById(id)!
  const { course, problem, training } = workshop.practice as {
    course: CourseUnit[]
    problem: (c: number, topic: number, sample: number) => { t: number; options: string[]; answer: number }
    training: (el: HTMLElement, c: number, pick: (i: number) => void) => CourseRig
  }
  const params = new URLSearchParams(location.search)
  function val(name: string, max: number) {
    const a = Number(params.get(name))
    return Number.isInteger(a) && a >= 0 && a < max ? a : 0
  }
  const c = val('id', course.length)
  const u = course[c]
  const key = 'ly27.v3.questions'
  let t = 0
  let k = -1
  let e = 0
  let playing = false
  let rate = 1
  let topic = val('q', 4)
  let sample = val('s', 9)
  let done: number[] = []
  try {
    done = (JSON.parse(localStorage.getItem(key) || '[]') as unknown[]).filter(
      (x): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < course.length * 36,
    )
  } catch {}
  const code = (a = topic, b = sample) => c * 36 + a * 9 + b
  const compare = $('compare') as HTMLAnchorElement
  if (c === 0) {
    compare.hidden = false
    compare.href = 'index.html?lesson=0'
    compare.textContent = '逻辑练习 ↗'
  } else {
    compare.hidden = true
  }
  document.title = u.title + ' · 动作实验室'
  const tabs = $('tabs')
  tabs.innerHTML = course
    .map((v, i) => `<a class="${i === c ? 'on' : ''}" href="course.html?id=${i}">${v.title}</a>`)
    .join('')
  tabs.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  $('steps').innerHTML = u.stages
    .map((x, i) => `<button data-step="${i}">0${i + 1}　${x}</button>`)
    .join('')
  $('detail').innerHTML = `<small>${u.id}　 /　${u.sub}</small><h2>${u.title}</h2><p>${u.guide}</p>
<b>状态信号</b><div class="pair">${u.signals.map((x, i) => `<div id="s${i}">${x}<i>0</i></div>`).join('')}</div>
<b>部件讲解</b><div class="pair">${u.parts.map((x, i) => `<button data-k="${i}">0${i + 1}　${x}</button>`).join('')}</div><p id="hint">点选模型或部件名称查看用途。</p>`
  function pick(i: number) {
    k = k === i ? -1 : i
    document.querySelectorAll('[data-k]').forEach((el, j) => el.classList.toggle('picked', j === k))
    $('hint').textContent = u.hints[k] || '点选模型或部件名称查看用途。'
  }
  let rig: CourseRig
  try {
    rig = training($('mount'), c, pick)
  } catch {
    $('mount').innerHTML =
      '<img style="width:100%;height:100%;object-fit:contain" src="' +
      c +
      'cover.webp" alt="设备静态示意">'
    const tools = $('scene').querySelector<HTMLElement>('.tools')
    if (tools) tools.hidden = true
    const foot = $('scene').querySelector('.scenefoot span')
    if (foot) foot.textContent = 'WebGL 2 不可用 · 静态图，信号可回放'
    rig = { draw: (pos) => workshop.practice.evaluate(c, pos), home: () => {} }
  }
  function halt(pos = t) {
    playing = false
    t = pos
    $('start').textContent = '▶ 启动'
  }
  function assemble() {
    e = 0
    $('exp').textContent = '拆解'
  }
  $('exp').onclick = () => {
    halt()
    if (e) assemble()
    else {
      e = 1
      $('exp').textContent = '复装'
    }
  }
  $('home').onclick = () => rig.home()
  $('front').onclick = () => rig.home(0, 0)
  $('side').onclick = () => rig.home(Math.PI / 2, 0)
  $('night').onclick = () => {
    $('night').textContent = document.body.classList.toggle('night') ? '日间' : '夜间'
  }
  $('start').onclick = () => {
    if (playing) return halt()
    assemble()
    if (t >= 10) t = 0
    playing = true
    $('start').textContent = 'Ⅱ 暂停'
  }
  $('step').onclick = () => {
    assemble()
    halt(Math.min(10, Math.round(t * 100 + 10) / 100))
  }
  $('reset').onclick = () => {
    assemble()
    halt(0)
    pick(-1)
  }
  $('speed').onclick = () => {
    rate = rate === 2 ? 0.25 : 2 * rate
    $('speed').textContent = rate + '×'
  }
  const seek = $('seek') as HTMLInputElement
  seek.oninput = () => {
    assemble()
    halt(+seek.value)
  }
  function quiz(jump = false) {
    const a = problem(c, topic, sample)
    if (jump) {
      assemble()
      halt(a.t)
    }
    $('quiz').innerHTML =
      `<div><small>定格练习　 /　本机已通过 ${done.filter((i) => Math.floor(i / 36) === c).length} / 36</small><h2>读懂每一步</h2>
 ${[0, 1, 2, 3]
   .map(
     (n) =>
       `<button class="${topic === n ? 'picked' : ''}" data-topic="${n}">${
         u.topics?.[n] ||
         [
           ['方向', '上位', '下位', '预测'],
           ['读数', '遮挡', '预测', '余量'],
           ['到达', '伸出', '预测', '对位'],
         ][c][n]
       }</button>`,
   )
   .join('')}
 <div>${Array.from({ length: 9 }, (_, n) => `<button class="${sample === n ? 'picked' : done.includes(code(topic, n)) ? 'done' : ''}" data-s="${n}">${n + 1}</button>`).join('')}</div></div>
 <div><small>第 ${a.t.toFixed(1)} 秒的画面</small>　<button data-replay>定位题目时刻</button>
 <h3>${u.questions[topic][0]}</h3>${a.options.map((x, i) => `<button data-answer="${i}">${x}</button>`).join('')} <button data-tip>提示</button><button data-next>下一题 →</button><p id="response" role="status">${done.includes(code()) ? '本题已通过，可再次验证。' : '定位后可单步观察，也可以拖动时间轴。'}</p></div>`
  }
  scope.listen(document, 'click', (ev) => {
    const target = ev.target as Element | null
    const btn = target?.closest<HTMLButtonElement>('button')
    if (!btn) return
    const d = btn.dataset
    if ('k' in d) pick(+(d.k || 0))
    if ('step' in d) {
      const s = +(d.step || 0)
      assemble()
      halt((u.times[s] + u.times[s + 1]) / 2)
    }
    if ('topic' in d) {
      topic = +(d.topic || 0)
      sample = 0
      quiz(true)
    }
    if ('s' in d) {
      sample = +(d.s || 0)
      quiz(true)
    }
    if ('replay' in d) quiz(true)
    if ('next' in d) {
      sample = (sample + 1) % 9
      if (!sample) topic = (topic + 1) % 4
      quiz(true)
    }
    if ('tip' in d) $('response').textContent = u.questions[topic][1]
    if ('answer' in d) {
      const a = problem(c, topic, sample)
      const ok = +(d.answer || -1) === a.answer
      let saved = true
      if (ok && !done.includes(code())) {
        done.push(code())
        try {
          localStorage.setItem(key, JSON.stringify(done))
        } catch {
          saved = false
        }
      }
      quiz(true)
      const res = $('response')
      res.style.color = ok ? 'var(--ok)' : 'var(--err)'
      res.textContent =
        (ok ? '✓ 正确。' : '再观察一次。') +
        u.questions[topic][1] +
        (saved ? '' : ' 当前浏览器未允许保存。')
    }
  })
  quiz(!params.has('play') && !params.has('t'))
  if (params.has('t') && Number.isFinite(Number(params.get('t'))))
    halt(Math.max(0, Math.min(10, Number(params.get('t')))))
  if (params.has('play')) $('start').click()
  let last = performance.now()
  let stamp = -1
  let spread = 0
  function tick(now: number) {
    const dt = Math.max(0, Math.min(0.12, (now - last) / 1000))
    last = now
    if (playing) {
      t = Math.min(10, t + rate * dt)
      if (t === 10) halt()
    }
    spread += Math.sign(e - spread) * Math.min(Math.abs(e - spread), dt * 1.9)
    const p = rig.draw(t, k, spread)
    if (stamp !== t) {
      $('clock').textContent = t.toFixed(2) + ' s'
      seek.value = String(t)
      $('now').textContent = p.label
      p.flags.forEach((v, i) => {
        const node = $('s' + i)
        node.classList.toggle('lit', v)
        if (node.lastElementChild) node.lastElementChild.textContent = String(+v)
      })
      document
        .querySelectorAll('[data-step]')
        .forEach((el, j) => el.classList.toggle('picked', p.stage === j))
      stamp = t
    }
    frameHandle = requestAnimationFrame(tick)
  }
  frameHandle = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(frameHandle)
    rig?.dispose?.()
  }
}
