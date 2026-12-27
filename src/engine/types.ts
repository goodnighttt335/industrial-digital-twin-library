import type { StationView } from '../domain/catalog'

export type ModelQuality = 'smooth' | 'fine'
export type EngineTheme = 'light' | 'dark'

export interface EngineThemePalette {
  mode: EngineTheme
  /** 轮廓描边外沿主色（RGB 0-1，与 callouts shader 一致） */
  outlineA: readonly [number, number, number]
  /** 轮廓描边高光色（RGB 0-1，与 callouts shader 一致） */
  outlineB: readonly [number, number, number]
  /** 投影地面阴影色 */
  shadowColor: number
  /** 投影地面阴影不透明度 */
  shadowOpacity: number
  /** 主光源强度比例 */
  sunScale: number
  /** 环境贴图强度 */
  envIntensity: number
}

export interface PartMarkers {
  width: number
  height: number
  pins: { n: number; x: number; y: number; row: number; right: number }[]
}

export interface StationCell {
  focusTitle?: string
  quality: ModelQuality
  parts?: { name: string; desc: string; look?: string }[]
  f: { children: { userData: { guide?: unknown } }[] }
  p?: unknown
  m?: unknown
  note?: string
}

export interface StationEngine {
  attach(
    host: HTMLElement,
    id: string,
    index: number,
    select: (index: number) => void,
    isolated: boolean,
    station?: StationView,
    quality?: ModelQuality,
  ): void
  setQuality(quality: ModelQuality): void
  markers(): PartMarkers | undefined
  disconnect(): void
  draw(): void
  frame(): void
  seek(position: number): void
  separate(value: number): void
  focusAssembly?(active: boolean): void
  setTheme?(mode: EngineTheme): void
  show?(index: number, isolated: boolean): void
  compare?(enabled: boolean): void
  cells: StationCell[]
  readonly dirty: boolean
}

export interface SceneHandle {
  refresh: () => void
  dispose: () => void
}

export interface SceneModule {
  mount: (ports: { track: (hash: string) => void }) => SceneHandle
}

export interface Disposable {
  dispose(): void
}
