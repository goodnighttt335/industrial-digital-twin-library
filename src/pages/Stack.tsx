import { openScene } from '../engine/scenes'
import { usePage } from '../usePage'
import { install as theme } from '../controllers/studio-ux'
import { install as immersive } from '../controllers/immersive'
export default function Stack() {
  usePage(async (scope) => {
    const release = await openScene('Stack')
    theme(scope)
    immersive(scope)
    return release
  })
  return (
    <>
      <header className="unified">
        <a id="brand" href="../library.html#all">
          <img src={'../favicon.svg'} width="30" height="30" alt="" />
          良夜工业
        </a>
        <nav>
          <a href="../library.html#38a/map/2">行业工艺</a>
          <a href="../equipment.html#equipment/38">三维设备</a>
          <a href="../equipment.html#training/38" className="current">
            PLC 实训
          </a>
        </nav>
      </header>
      <main id="bench">
        <div data-view-actions="" className="titlebar">
          <a id="back" hidden href="../equipment.html#equipment/38">
            ‹ 设备目录
          </a>
          <span>ST–04</span>
          <h1>双头锂电池叠片机</h1>
          <small>虚拟教学 · 四片简化批次</small>
        </div>
        <div id="tabs" />
        <div id="grid">
          <div className="left">
            <section id="stage">
              <div id="mount">
                <p id="loading">良夜工业　·　正在载入叠片机</p>
              </div>
              <div className="views">
                <button data-view="all">全景</button>
                <button data-view="machine">主机</button>
                <button data-view="cab">电柜</button>
                <button id="home">复位视角</button>
                <select id="angle" aria-label="标准视角">
                  <option value="">视角</option>
                  <option value="front">正视</option>
                  <option value="side">侧视</option>
                  <option value="iso">45°</option>
                </select>
                <button id="full">全屏</button>
              </div>
              <div id="flag" />
              <svg id="leaders" aria-hidden="true" />
              <div id="markers" />
              <div className="caption">
                <button id="isolate" hidden>
                  独立观察
                </button>
                <button id="unpick" hidden>
                  取消选择
                </button>
                <span id="caption" />
                <button id="glass">隐藏外罩</button>
                <button id="split">爆炸拆解</button>
              </div>
            </section>
            <section id="deck">
              <div id="explodeTools" hidden>
                <button id="hold">暂停拆解</button>
                <input
                  id="distance"
                  type="range"
                  min="0"
                  max="1000"
                  defaultValue="0"
                  aria-label="拆解进度"
                />
                <output id="percentage">0%</output>
                <button id="labels">隐藏标注</button>
              </div>
              <div id="explainer">拖动进度条查看装配关系 · 点编号定位组件 · 复装后可继续仿真</div>
              <div className="transport">
                <button id="play" className="primary">
                  ▶ 运行
                </button>
                <button id="step">下一步</button>
                <button id="scan">单扫描</button>
                <button id="reset">↺ 新批次</button>
                <button id="speed">1×</button>
                <b id="timer" />
              </div>
              <div id="chain">
                <button id="sense" />
                <i>→</i>
                <button id="network" />
                <i>→</i>
                <button id="output" />
              </div>
              <div id="track" />
              <div className="strip">
                <b id="turn" />
                <div id="sheets" />
                <span id="status" />
              </div>
            </section>
          </div>
          <section id="right">
            <div id="panel" />
          </section>
        </div>
        <div id="footnote">
          {' '}
          仅本地模拟 · 符号触点与教学时钟 · 无真实 PLC 连接　
          <a href="../v03/index.html?panel">基础版工作台 ↗</a>
        </div>
      </main>
    </>
  )
}
