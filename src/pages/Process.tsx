import { scheduleLine } from '../engine/preload'
import { usePage } from '../usePage'
import { start } from '../controllers/process'
import { install as theme } from '../controllers/studio-ux'
import { install as community } from '../controllers/community'
export default function Process() {
  usePage(async (scope) => {
    const release = start(scope)
    theme(scope)
    community(scope)
    scheduleLine(scope.signal)
    return release
  })
  return (
    <>
      <header className="unified" />
      <div className="shell">
        <aside>
          <div className="railTitle">
            <b>行业目录</b>
            <small>31 大类</small>
            <button id="close" aria-label="关闭目录">
              ×
            </button>
          </div>
          <input id="filter" type="search" aria-label="筛选行业" placeholder="行业、代码或路线" />
          <div id="tree" />
        </aside>
        <div className="shade" />
        <main>
          <div className="toolbar">
            <button id="menu">☰ 行业</button>
            <div id="crumb" />
            <div className="find">
              <input
                id="search"
                type="search"
                placeholder="查原料、工序、设备、产品或质量问题…"
                aria-label="全库检索"
              />
              <kbd>/</kbd>
              <div id="hits" hidden />
            </div>
          </div>
          <div id="page" />
        </main>
      </div>
      <dialog id="sheet" />
    </>
  )
}
