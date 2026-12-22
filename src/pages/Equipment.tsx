import { scheduleLine } from '../engine/preload'
import { usePage } from '../usePage'
import { start } from '../controllers/equipment'
import { install as theme } from '../controllers/studio-ux'
import { install as community } from '../controllers/community'
export default function Equipment() {
  usePage(async (scope) => {
    const release = start(scope)
    theme(scope)
    community(scope)
    scheduleLine(scope.signal)
    return release
  })
  return (
    <>
      <div id="app" />
    </>
  )
}
