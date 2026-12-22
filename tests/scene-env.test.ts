import { readFileSync } from 'node:fs'
import { expect, test, vi } from 'vitest'
import { applySharedEnv } from '../src/three/shared/env.js'

test('a shared HDR can finish after one of its two scenes has been released', async () => {
  const data = readFileSync('web/env/empty_warehouse_01_1k.hdr')
  const fetchHDR = vi.fn(async () => new Response(new Uint8Array(data)))
  vi.stubGlobal('fetch', fetchHDR)
  try {
    const scene = () => ({ environment: null, environmentRotation: { y: 0 } })
    const stale = scene()
    const live = scene()
    const late = vi.fn()
    const ready = vi.fn()
    const stop = applySharedEnv(stale, 1, 0, late, null)
    const finish = applySharedEnv(live, 1, 0, ready, null)
    stop()
    await vi.waitFor(() => expect(ready).toHaveBeenCalledOnce())
    expect(fetchHDR).toHaveBeenCalledOnce()
    expect(stale.environment).toBeNull()
    expect(late).not.toHaveBeenCalled()
    const dispose = vi.spyOn(ready.mock.calls[0][0], 'dispose')
    finish()
    finish()
    expect(dispose).toHaveBeenCalledOnce()
    expect(live.environment).toBeNull()
  } finally {
    vi.unstubAllGlobals()
  }
})
