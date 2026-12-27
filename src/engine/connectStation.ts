import { stationSheet, type StationReference } from '../domain/stationSheet'
import type { StationView } from '../domain/catalog'
import { useQuality } from '../stores/quality'
import { Playback } from './playback'
import { SceneScope } from './scope'
import { getEngineTheme, subscribeEngineTheme } from './theme'
import type { StationCell, StationEngine } from './types'

interface Ports {
  station: StationView
  references: StationReference[]
  engine: () => StationEngine
  settle: (host: HTMLElement, error?: string) => void
  exportGLB: (cell: StationCell, key: string, title: string) => Promise<void>
  split: (
    root: HTMLElement,
    apply: StationEngine['separate'],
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
  const sheet = root.querySelector<HTMLButtonElement>('.stationSheet')!
  const tools = root.querySelector<HTMLElement>('.stationTools')!
  const play = tools.querySelector<HTMLButtonElement>('.motion')!
  const speed = tools.querySelector<HTMLButtonElement>('.viewSpeed')!
  const slider = tools.querySelector<HTMLInputElement>('input')!
  const time = tools.querySelector<HTMLElement>('.viewTime')!
  const save = tools.querySelector<HTMLButtonElement>('.exportGLB')!
  const controls = tools.querySelectorAll<HTMLInputElement | HTMLButtonElement>('button,input')
  const scope = new SceneScope()
  const playback = new Playback()
  let engine: StationEngine | undefined
  let closeSplit: (() => void) | undefined

  function transport() {
    play.textContent = playback.running ? '暂停' : '播放'
    play.dataset.running = String(playback.running)
    play.setAttribute('aria-label', play.textContent)
  }

  function paint(line: StationEngine) {
    const value = playback.position
    slider.value = String(value * 1000)
    const percentage = Math.round(value * 100) + '%'
    time.textContent = percentage
    slider.style.setProperty('--played', percentage)
    line.seek(index + value)
  }

  function start() {
    if (!root.isConnected || scope.isClosed) return
    try {
      const line = (engine = ports.engine())
      line.attach(host, id, index, () => {}, true, ports.station, useQuality.getState().mode)
      const detail = root.querySelector<HTMLButtonElement>('.trainToggle')
      if (detail && line.focusAssembly) {
        detail.hidden = false
        scope.listen(detail, 'click', () => {
          const active = detail.getAttribute('aria-pressed') !== 'true'
          line.focusAssembly?.(active)
          detail.setAttribute('aria-pressed', String(active))
          detail.querySelector('span')!.textContent = active ? '返回全景' : '泵组特写'
        })
      }
      scope.onDispose(useQuality.subscribe(({ mode }) => line.setQuality(mode)))
      line.setTheme?.(getEngineTheme())
      subscribeEngineTheme((mode) => {
        line.setTheme?.(mode)
        line.draw()
      }, scope.signal)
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
        grouped ? '部件分组' : '机构部件拆解',
      )
      scope.onDispose(() => closeSplit?.())
      scope.listen(tools.querySelector('.resetView')!, 'click', () => line.frame())
      scope.listen(play, 'click', () => {
        playback.running = !playback.running
        transport()
      })
      scope.listen(slider, 'input', () => {
        playback.scrub(slider.valueAsNumber / 1000)
        transport()
        paint(line)
      })
      sheet.disabled = false
      scope.listen(sheet, 'click', () => {
        const canvas = host.querySelector('canvas')
        if (!canvas) return
        line.draw()
        const current = line.cells[index]
        const station = current.focusTitle ? { ...ports.station, title: current.focusTitle } : ports.station
        const html = stationSheet(
          station, current, canvas.toDataURL('image/webp', 0.9),
          ports.references, slider.disabled, line.markers(),
        )
        const link = document.createElement('a')
        link.download = key + '-' + (current.focusTitle ?? title) + '-工位讲解单.html'
        link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 30000)
      })
      scope.listen(save, 'click', async () => {
        const label = save.querySelector('span')!
        save.disabled = true
        label.textContent = '生成中…'
        try {
          const current = line.cells[index]
          await ports.exportGLB(current, key, current.focusTitle ?? title)
          label.textContent = '导出 GLB'
          save.title = '再次导出 GLB'
        } catch (error) {
          console.error(error)
          save.title = '导出失败，点此重试'
          label.textContent = '重试导出'
        } finally {
          save.disabled = false
        }
      })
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
        scope.raf(frame)
      }
      scope.raf(frame)
    } catch (error) {
      ports.settle(host, '三维工位载入失败，请检查 WebGL 2 支持。')
      console.error(error)
    }
  }

  controls.forEach((el) => (el.disabled = true))
  scope.onDispose(() => engine?.disconnect())
  scope.raf(() => {
    scope.raf(start)
  })
  return () => scope.dispose()
}
