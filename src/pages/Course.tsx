import { usePage } from '../usePage'
import { start } from '../controllers/course'
import { install as theme } from '../controllers/studio-ux'
import { install as exitLink } from '../controllers/return'
import { install as immersive } from '../controllers/immersive'
export default function Course() {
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
        <a href="../library.html" className="brand">
          <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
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
        <strong>动作实验室</strong>
        <div className="right">
          <button
            id="night"
            aria-label="切换为夜间模式"
            title="切换为夜间模式"
            className="st-icon-toggle"
          />
          <a id="compare" href="index.html?lesson=0" hidden>
            逻辑练习 ↗
          </a>
        </div>
      </header>
      <nav id="tabs" />
      <main>
        <section id="scene">
          <div id="mount" />
          <div className="tools">
            <button id="home">复位视角</button>
            <button id="front">正视</button>
            <button id="side">侧视</button>
            <button id="exp">拆解</button>
          </div>
          <div className="scenefoot">
            <span>拖动旋转　滚轮缩放　点击部件</span>
            <b id="now" />
          </div>
        </section>
        <aside>
          <div id="detail" />
        </aside>
      </main>
      <section id="transport">
        <div className="transport">
          <button id="start" className="start">
            ▶ 启动
          </button>
          <button id="reset">↺ 复位</button>
          <button id="step">+ 0.1 秒</button>
          <b id="clock" />
          <input type="range" min="0" max="10" step=".01" id="seek" aria-label="教学时间" />
          <span>10 s</span>
          <button id="speed">1×</button>
        </div>
        <div id="steps" />
      </section>
      <section id="quiz" />
      <footer>
        <span>●　本地教学　 /　 理想化运动</span>
        <a href="atlas.html">查看三视图 ↗</a>
      </footer>
    </>
  )
}
