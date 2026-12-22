import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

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

/**
 * 为多个独立的 Three.js 场景共享同一份外部 HDR 环境光照贴图。
 * HTTP 下载与 HDR 解析全站只执行一次（走浏览器缓存，零 Base64 膨胀）；
 * 每个独立 WebGLRenderer 获配独立 DataTexture 实例，避免跨上下文释放问题。
 */
export function applySharedEnv(scene, intensity, rotationY, onReady) {
  scene.environmentIntensity = intensity
  scene.environmentRotation.y = rotationY
  return loadEnvData()
    .then((data) => {
      const env = new T.DataTexture(data.data, data.width, data.height, T.RGBAFormat, data.type)
      env.mapping = T.EquirectangularReflectionMapping
      env.flipY = true
      env.colorSpace = T.LinearSRGBColorSpace
      env.needsUpdate = true
      scene.environment = env
      onReady?.(env)
      return env
    })
    .catch((err) => {
      console.warn('HDR environment load skipped:', err)
    })
}
