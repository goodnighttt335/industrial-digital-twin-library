import type { StationView } from '../domain/catalog'
import { Playback } from './playback'

interface Cell {
  f: { children: { userData: { guide?: unknown } }[] }
}
interface Engine {
  attach(
    host: HTMLElement,
    id: string,
    index: number,
    select: () => void,
    isolated: boolean,
    station: StationView,
  ): void
  disconnect(): void
  draw(): void
  frame(): void
  seek(position: number): void
  separate(value: number): void
  cells: Cell[]
  dirty: boolean
}
interface Ports {
  station: StationView
  engine: () => Engine
  settle: (host: HTMLElement, error?: string) => void
  exportGLB: (cell: Cell, key: string, title: string) => Promise<void>
  split: (
    root: HTMLElement,
    apply: Engine['separate'],
    notify: (open: boolean) => void,
    label: string,
    note: string,
  ) => () => void
}

export function connectStation(
  root: HTMLElement,
  id: string,
  index: number,
  key: string,
  title: string,
  ports: Ports,
) {
  const host = root.querySelector<HTMLElement>('.machineStage')!
  const tools = root.querySelector<HTMLElement>('.stationTools')!
  const play = tools.querySelector<HTMLButtonElement>('.motion')!
  const speed = tools.querySelector<HTMLButtonElement>('.viewSpeed')!
  const slider = tools.querySelector<HTMLInputElement>('input')!
  const time = tools.querySelector<HTMLElement>('.viewTime')!
  const save = tools.querySelector<HTMLButtonElement>('.exportGLB')!
  const controls = tools.querySelectorAll<HTMLInputElement | HTMLButtonElement>('button,input')
  const events = new AbortController()
  const options = { signal: events.signal }
  const playback = new Playback()
  let engine: Engine | undefined
  let closeSplit: (() => void) | undefined
  let frameId = 0

  function transport() {
    play.textContent = playback.running ? '暂停' : '播放'
    play.dataset.running = String(playback.running)
    play.setAttribute('aria-label', play.textContent)
  }

  function paint(line: Engine) {
    const value = playback.position
    slider.value = String(value * 1000)
    const percentage = Math.round(value * 100) + '%'
    time.textContent = percentage
    slider.style.setProperty('--played', percentage)
    line.seek(index + value)
  }

  function start() {
    if (!root.isConnected || events.signal.aborted) return
    try {
      const line = (engine = ports.engine())
      line.attach(host, id, index, () => {}, true, ports.station)
      paint(line)
      line.draw()
      const cell = line.cells[index]
      const grouped =
        cell.f.children.some((o) => o.userData.guide) ||
        id === '25a' ||
        ['31a-01', '38a-02'].includes(key)
      closeSplit = ports.split(
        root,
        line.separate,
        (open) => {
          playback.explode(open)
          transport()
          for (const control of [play, slider, speed]) control.disabled = open
        },
        '爆炸拆解',
        grouped ? '部件分组' : '空间分区示意',
      )
      tools.querySelector('.resetView')!.addEventListener('click', () => line.frame(), options)
      play.addEventListener(
        'click',
        () => {
          playback.running = !playback.running
          transport()
        },
        options,
      )
      slider.addEventListener(
        'input',
        () => {
          playback.scrub(slider.valueAsNumber / 1000)
          transport()
          paint(line)
        },
        options,
      )
      save.addEventListener(
        'click',
        async () => {
          const label = save.querySelector('span')!
          save.disabled = true
          label.textContent = '生成中…'
          try {
            await ports.exportGLB(cell, key, title)
            label.textContent = '导出 GLB'
            save.title = '再次导出 GLB'
          } catch (error) {
            console.error(error)
            save.title = '导出失败，点此重试'
            label.textContent = '重试导出'
          } finally {
            save.disabled = false
          }
        },
        options,
      )
      transport()
      controls.forEach((el) => (el.disabled = false))
      ports.settle(host)
      let last = performance.now()
      function frame(now: number) {
        if (playback.running) {
          playback.advance(now - last, Number(tools.dataset.speed || 1))
          paint(line)
        }
        last = now
        if (playback.running || line.dirty) line.draw()
        frameId = requestAnimationFrame(frame)
      }
      frameId = requestAnimationFrame(frame)
    } catch (error) {
      ports.settle(host, '三维工位载入失败，请检查 WebGL 2 支持。')
      console.error(error)
    }
  }

  controls.forEach((el) => (el.disabled = true))
  frameId = requestAnimationFrame(() => {
    frameId = requestAnimationFrame(start)
  })
  return () => {
    events.abort()
    cancelAnimationFrame(frameId)
    closeSplit?.()
    engine?.disconnect()
  }
}
