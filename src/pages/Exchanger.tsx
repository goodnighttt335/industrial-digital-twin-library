import { openScene } from '../engine/scenes'
import { usePage } from '../usePage'
import { install as immersive } from '../controllers/immersive'
export default function Exchanger() {
  usePage(async (scope) => {
    const release = await openScene('Exchanger')
    immersive(scope)
    ;(() => {
      const KEY = 'ly27.studio.theme'
      const SUN =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
      const MOON =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      const btn = document.getElementById('hxTheme')
      function apply(mode: string) {
        const dark = mode === 'dark'
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
        document.body.classList.toggle('night', dark)
        localStorage.setItem(KEY, dark ? 'dark' : 'light')
        if (btn) {
          btn.innerHTML = dark ? SUN : MOON
          btn.title = dark ? '切换为日间模式' : '切换为夜间模式'
          btn.setAttribute('aria-label', btn.title)
        }
      }
      apply(localStorage.getItem(KEY) || 'light')
      btn?.addEventListener('click', () =>
        apply(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'),
      )
    })()

    return release
  })
  return (
    <>
      <header>
        <a href="../equipment.html#equipment/25">‹　设备库</a>
        <i />
        <b>良夜工业</b>
        <small>精细建模审查　 /　 01</small>
        <a href="../library.html#25a/map/4" className="push">
          关联工艺 ↗
        </a>
        <button id="glb" title="按当前可见部件和姿态导出静态模型">
          导出 GLB
        </button>
        <button id="shot">保存视图</button>
        <button
          id="hxTheme"
          type="button"
          aria-label="切换为夜间模式"
          title="切换为夜间模式"
          className="st-icon-toggle"
        />
        <button id="full">全屏</button>
      </header>
      <main>
        <section className="stage">
          <div id="view">正在载入模型与环境光…</div>
          <div className="head">
            <div className="kicker">E–204　 /　 HEAT EXCHANGER</div>
            <h1>管壳式换热器</h1>
            <span>固定管板　·　单管程　·　卧式</span>
          </div>
          <div className="switch">
            <button id="closed">完整外观</button>
            <button id="cut" className="on">
              局部剖视
            </button>
          </div>
          <div id="tag" hidden />
          <div className="controls">
            <button id="reset">⟲ 复位</button>
            <button id="front">正视</button>
            <button id="end">端视</button>
            <button id="spin">环绕</button>
            <label htmlFor="spread">分离</label>
            <input id="spread" type="range" min="0" max="100" defaultValue="0" />
            <output id="percent">0%</output>
            <button id="auto">▷ 分解</button>
          </div>
          <div className="legend">拖动旋转　·　滚轮缩放　·　右键平移　·　点选部件高亮</div>
        </section>
        <aside>
          <div className="row">
            <h2>部件目录</h2>
            <small>09 组</small>
            <button id="clear" className="push">
              全部显示
            </button>
          </div>
          <div id="list" />
          <div id="detail">
            <strong id="title" />
            <small id="kind" />
            <p id="note" />
            <div className="row">
              <button id="focus">放大查看</button>
              <button id="alone">单独显示</button>
              <button id="natural">查看原色</button>
            </div>
          </div>
          <footer>
            {' '}
            结构示意 · 分离仅用于观察
            <br />
            非工程图纸或现场拆卸顺序<a href="../equipment.html#equipment/25">返回设备库 ↗</a>
          </footer>
        </aside>
      </main>
    </>
  )
}
