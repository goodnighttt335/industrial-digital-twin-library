declare module '@engine/engine.js' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const logistics: {
    units: [string, string, string, string[][]][]
    steps: string[][]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sim: (...args: any[]) => any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    markers: any[]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    create: (...args: any[]) => any
  }
  export default logistics
}

declare module '@engine/v03/station.js' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const workshop: Record<string, any>
  export default workshop
}

declare module '@engine/process/line.js' {
  import type { StationCell, StationEngine } from './engine/types'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const plan: Record<string, any>
  export function prepareSurface(kind: string): void
  export function prepare(key: string): Promise<void>
  export function line(): StationEngine
  export function exportStation(cell: StationCell, key: string, title: string): Promise<void>
}

declare module '@engine/process/mobile-line.js' {
  export * from '@engine/process/line.js'
}

declare module '@engine/*' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mod: any
  export default mod
}
