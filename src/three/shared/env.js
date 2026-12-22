import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

let cachedData = null
let pending = null

function loadEnvData() {
  if (cachedData) return Promise.resolve(cachedData)
  if (pending) return pending
  const url = new URL('../env/empty_warehouse_01_1k.hdr', import.meta.url).href
  pending = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HDR load failed: ${res.status}`)
      return res.arrayBuffer()
    })
    .then((buffer) => {
      cachedData = new HDRLoader().parse(buffer)
      return cachedData
    })
    .catch((err) => {
      pending = null
      throw err
    })
  return pending
}

function createImmediateFallback(renderer) {
  if (!renderer) return null
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0.03)
  room.dispose()
  pmrem.dispose()
  return target
}

/**
 * 为多个独立的 Three.js 场景共享同一份外部 HDR 环境光照贴图。
 * - 第 0 帧若传入 renderer，则同步生成轻量 RoomEnvironment 兜底，消除金属模型“从黑闪亮”；
 * - HDR 全站只下载并解析一次（走浏览器缓存，零 Base64 膨胀）；
 * - 就绪后无缝替换为高精 HDR DataTexture 并释放临时兜底纹理。
 */
export function applySharedEnv(scene, intensity, rotationY, onReady, renderer) {
  scene.environmentIntensity = intensity
  scene.environmentRotation.y = rotationY

  const fallback = !cachedData ? createImmediateFallback(renderer) : null
  if (fallback) {
    scene.environment = fallback.texture
  }

  return loadEnvData()
    .then((data) => {
      const env = new T.DataTexture(data.data, data.width, data.height, T.RGBAFormat, data.type)
      env.mapping = T.EquirectangularReflectionMapping
      env.flipY = true
      env.colorSpace = T.LinearSRGBColorSpace
      env.needsUpdate = true
      scene.environment = env
      fallback?.dispose()
      onReady?.(env)
      return env
    })
    .catch((err) => {
      console.warn('HDR environment load skipped:', err)
    })
}
