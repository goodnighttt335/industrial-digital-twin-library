declare module '@engine/engine.js' {
  const logistics: { units: [string, string, string, string[][]][] }
  export default logistics
}

declare module '@engine/v03/station.js' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const workshop: Record<string, any>
  export default workshop
}

declare module '@engine/process/line.js' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const plan: Record<string, any>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export function line(): any
}

declare module '@engine/*' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mod: any
  export default mod
}
