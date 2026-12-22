import type { Device } from '../domain/catalog'

interface Ports {
  splitShell: (root: HTMLElement, label: string, note: string) => HTMLElement
  settle: (host: HTMLElement, error?: string) => void
}
interface AssemblyModule {
  codes: readonly string[]
  mountUnit: (root: HTMLElement, index: number) => () => void
}

const modules: Record<Device['renderer'], string> = { chemical: 'chem/units.js?v=150' }

// Never derive an assembly ID from the display order of the catalogue.
export function assemblyIndex(codes: readonly string[], code: string) {
  const index = codes.indexOf(code)
  if (index < 0) throw new Error('No assembly registered for ' + code)
  return index
}

export function connectSpecialist(root: HTMLElement, device: Device, ports: Ports) {
  const host = root.querySelector<HTMLElement>('.machineStage')!
  const dock = ports.splitShell(root, '爆炸拆解', '部件分组')
  const expand = dock.querySelector('button')!
  const range = dock.querySelector('input')!
  expand.dataset.ui = 'expand'
  range.dataset.ui = 'range'
  range.max = '1000'
  expand.disabled = range.disabled = true
  let cancelled = false
  let dispose: (() => void) | undefined
  const url = new URL(modules[device.renderer], document.baseURI)
  import(/* @vite-ignore */ url.href)
    .then((assembly: AssemblyModule) => {
      if (cancelled || !host.isConnected) return
      dispose = assembly.mountUnit(root, assemblyIndex(assembly.codes, device.code))
      expand.disabled = range.disabled = false
      ports.settle(host)
    })
    .catch((error) => {
      if (cancelled) return
      ports.settle(host, '载入失败，请检查设备注册、模型文件与 WebGL 2 支持。')
      console.error(error)
    })
  return () => {
    if (cancelled) return
    cancelled = true
    dispose?.()
  }
}
