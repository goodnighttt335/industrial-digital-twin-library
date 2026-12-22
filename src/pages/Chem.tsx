import { openScene } from '../engine/scenes'
import { usePage } from '../usePage'
import { install as immersive } from '../controllers/immersive'
export default function Chem() {
  usePage(async (scope) => {
    const release = await openScene('Chem')
    immersive(scope)
    return release
  })
  return (
    <>
      <a id="back" hidden href="../equipment.html#equipment/26">
        化工设备
      </a>
      <main>
        <section id="stage">
          <div id="mount" />
          <div id="identity">
            <small>良夜工业　 /　 化工专题</small>
            <h1 id="name" />
          </div>
          <div className="tools">
            <button id="home">复位视角</button>
            <select id="angle" aria-label="标准视角">
              <option value="iso">透视</option>
              <option value="diag">45°</option>
              <option value="front">正视</option>
              <option value="side">侧视</option>
              <option value="top">俯视</option>
            </select>
            <button id="full">全屏</button>
          </div>
          <div id="loading">载入三维总成…</div>
          <div id="label" hidden />
          <div id="legend" />
          <div id="bar">
            <div id="transport" />
            <button id="auto">环绕</button>
            <div id="split">
              <button id="expand">拆解</button>
              <input
                type="range"
                aria-label="拆解进度"
                min="0"
                max="1000"
                defaultValue="0"
                id="range"
              />
              <output id="pct" />
            </div>
          </div>
        </section>
        <aside>
          <div className="eyebrow">
            <b id="code" />
            <span id="category" />
          </div>
          <h2 id="topic" />
          <p id="summary" />
          <div id="balance" />
          <div className="heading">
            <b id="sectionTitle">部件索引</b>
            <button id="clear">取消选择</button>
          </div>
          <div id="parts" />
          <div id="note">
            <strong id="detail" />
            <p id="copy" />
            <button id="solo">独立观察</button>
          </div>
          <footer>
            {' '}
            教学模型 · 流向与分离位置为示意
            <br />
            <a href="LICENSE.txt" target="_blank" rel="noopener">
              智慧化工厂　/　MIT ↗
            </a>
          </footer>
        </aside>
      </main>
      <nav>
        <button id="tour">▶　自动巡览</button>
        <div id="list" />
      </nav>
    </>
  )
}
