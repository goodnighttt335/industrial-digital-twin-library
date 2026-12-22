import { createNavigation } from '../router'

interface SceneHandle {
  refresh: () => void
  dispose: () => void
}
interface SceneModule {
  mount: (ports: { track: (hash: string) => void }) => SceneHandle
}
export const scenes = {
  Chem: 'chem/show.js',
  Refinery: 'refinery/plant.js',
  Exchanger: 'exchanger/viewer.js',
  Stack: 'stack/app.js',
} as const
export async function openScene(name: keyof typeof scenes) {
  const url = new URL('../' + scenes[name], document.baseURI)
  const scene: SceneModule = await import(/* @vite-ignore */ url.href)
  let instance: SceneHandle | undefined
  const router = createNavigation(() => instance?.refresh())
  try {
    await router.ready
    instance = scene.mount({ track: router.track })
  } catch (error) {
    router.dispose()
    throw error
  }
  return () => {
    router.dispose()
    instance?.dispose()
  }
}
