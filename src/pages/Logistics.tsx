import { usePage } from '../usePage'
import { start } from '../controllers/logistics'
export default function Logistics() {
  usePage(async (scope) => {
    const release = start(scope)
    return release
  })
  return (
    <>
      <div id="app" />
    </>
  )
}
