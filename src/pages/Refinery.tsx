import { openScene } from '../engine/scenes'
import { usePage } from '../usePage'
import { install as theme } from '../controllers/studio-ux'
import { install as immersive } from '../controllers/immersive'
export default function Refinery() {
  usePage(async (scope) => {
    const release = await openScene('Refinery')
    theme(scope)
    immersive(scope)
    return release
  })
  return (
    <>
      <header className="unified">
        <a id="brand" href="../library.html#all">
          <img width="30" src={'../favicon.svg'} /> 良夜工业
        </a>
        <nav>
          <a id="route" href="../library.html#25a" className="current">
            行业工艺
          </a>
          <a href="../equipment.html#equipment/25">三维设备</a>
          <a href="../equipment.html#training/25">PLC 实训</a>
        </nav>
      </header>
      <div id="heading" data-view-actions="">
        <a id="return" href="../library.html#25a">
          ‹　工艺详情
        </a>
        <em>/</em>
        <b>炼油与油品调合</b>
        <small>25A　·　精细模型</small>
        <button id="glb">导出 GLB</button>
        <button id="save">保存视图</button>
        <button id="full">全屏</button>
      </div>
      <div className="layout">
        <section id="display">
          <div id="mount" />
          <div id="cap">
            <small id="code" />
            <h1 id="name" />
          </div>
          <div className="tools">
            <button id="wide">整线</button>
            <button id="one">单站</button>
            <button id="cut">剖视</button>
            <button id="reset">⟲ 复位</button>
          </div>
          <div id="foot">
            <span>● 主线</span>
            <span>● 其他流股</span>
            <span id="cat">● 催化剂</span>
            <small>拖动旋转　滚轮缩放　右键平移</small>
          </div>
          <div id="tag" hidden />
        </section>
        <section id="details">
          <div id="io" />
          <p id="lesson" />
          <a href="../exchanger/index.html" id="hx">
            换热器 · 9 组部件精查 ↗
          </a>
          <div className="row">
            <b>部件目录</b>
            <button id="clear">全部显示</button>
          </div>
          <div id="parts" />
          <div id="actions">
            <button id="focus">放大</button>
            <button id="solo">单独显示</button>
            <button id="natural">查看原色</button>
          </div>
          <div className="row">
            <label htmlFor="sep">结构分离</label>
            <input type="range" id="sep" min="0" max="100" defaultValue="0" />
            <output id="pct">0%</output>
          </div>
          <p id="desc" />
        </section>
        <section id="timeline">
          <div className="player">
            <button id="play">▶ 播放</button>
            <input
              type="range"
              min="0"
              max="3000"
              step="1"
              defaultValue="0"
              id="seek"
              aria-label="工艺进度"
            />
            <output id="time" />
            <button id="speed">1×</button>
          </div>
          <div id="steps" />
        </section>
      </div>
    </>
  )
}
