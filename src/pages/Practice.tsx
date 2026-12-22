import { usePage } from '../usePage'
import { start } from '../controllers/practice'
import { install as theme } from '../controllers/studio-ux'
import { install as exitLink } from '../controllers/return'
import { install as immersive } from '../controllers/immersive'
export default function Practice() {
  usePage(async (scope) => {
    const release = start(scope)
    theme(scope)
    exitLink(scope)
    immersive(scope)
    return release
  })
  return (
    <>
      <header>
        <a href="../library.html" title="回到设备库" className="brand">
          <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
            <path
              d="M12 22L28 12L44 22V34L28 44"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <path
              d="M52 42L36 52L20 42V30L36 20"
              stroke="var(--st-gold,#3b5984)"
              strokeWidth="5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
          良夜工业
        </a>
        <a href="../library.html">‹ 案例库</a>
        <strong>锂电池叠片机</strong>
        <span className="code">ST–04</span>
        <div className="right">
          <button
            data-a="night"
            id="night"
            aria-label="切换为夜间模式"
            title="切换为夜间模式"
            className="st-icon-toggle"
          />
          <button data-a="archive">我的项目</button>
          <button data-a="save" className="accent">
            保存进度
          </button>
        </div>
      </header>
      <nav id="tabs" />
      <main>
        <section id="scene">
          <div id="mount" />
          <div id="labels" />
          <div id="observation" hidden />
          <div id="load">正在建立本机三维场景…</div>
          <div className="tools">
            <button data-a="cam">复位视角</button>
            <button data-a="front">正视</button>
            <button data-a="side">侧视</button>
            <button data-a="cover" id="cover">
              隐藏外罩
            </button>
            <button data-a="label" id="label">
              信号标注
            </button>
            <button data-a="exp" id="exp">
              拆解
            </button>
          </div>
          <div className="scenefoot">
            <span>拖动旋转　滚轮缩放　点击部件</span>
            <button data-a="solo" id="solo">
              单机
            </button>
            <button data-a="wide" id="wide">
              展开视图
            </button>
          </div>
        </section>
        <section id="workspace" hidden />
        <aside>
          <div id="summary" />
          <div id="detail" />
        </aside>
      </main>
      <section id="transport">
        <div className="transport">
          <button data-a="start" id="start" className="start">
            ▶ 启动
          </button>
          <button data-a="reset">↺ 复位</button>
          <button data-a="speed" id="speed">
            1×
          </button>
          <b id="clock" />
          <input type="range" min="0" max="24" step=".01" id="seek" aria-label="教学时间" />
          <span>24 s</span>
          <button data-a="panel" id="panel">
            ▤　操作面板
          </button>
        </div>
        <div id="steps" />
      </section>
      <section id="controls" hidden />
      <footer>
        <span>●　离线教学模拟　 /　 无现场连接</span>
        <span id="stateLine" />
      </footer>
      <dialog id="archive" />
      <div role="status" id="toast" />
    </>
  )
}
