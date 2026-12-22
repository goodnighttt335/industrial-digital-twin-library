import { Moon, Sun } from 'lucide-react'
import { openScene } from '../engine/scenes'
import { usePage } from '../usePage'
import { install as immersive } from '../controllers/immersive'
import { applyDomTheme, useTheme } from '../stores/theme'
export default function Exchanger() {
  const mode = useTheme((s) => s.mode)
  const toggleTheme = useTheme((s) => s.toggle)
  const isDark = mode === 'dark'
  usePage(async (scope) => {
    applyDomTheme(useTheme.getState().mode)
    const release = await openScene('Exchanger')
    immersive(scope)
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
          onClick={toggleTheme}
          aria-label={isDark ? '切换为日间模式' : '切换为夜间模式'}
          title={isDark ? '切换为日间模式' : '切换为夜间模式'}
          className="st-icon-toggle"
        >
          {isDark ? (
            <Sun size={16} strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <Moon size={16} strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>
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
