import ModelQuality from './ModelQuality'
import SceneLoader from './SceneLoader'
import type { Route } from '../domain/catalog'
type Props = { r: Route }
export default function ProcessStage(props: Props) {
  const { r } = props
  const z = (n: number) => String(n).padStart(2, '0')
  return (
    <>
      <section id="theater">
        <div className="stage">
          <div id="world" aria-label="三维设备区，拖动旋转，滚轮缩放" aria-busy="true">
            <SceneLoader label="正在载入三维产线" />
          </div>
          <div className="stageTop">
            <div>
              <b>{r.title}</b>
              <small>
                {r.id === '25a'
                  ? '精模专题'
                  : r.id === '22a'
                    ? '连续产线'
                    : r.id === '16a'
                      ? '跟批演示'
                      : r.id === '36a'
                        ? '随车演示'
                        : '工位联展'}
                　·　原理示意
              </small>
              <ModelQuality />
              <span className="inout">
                {r.raw}　→　{r.steps.at(-1)?.[2]}
              </span>
            </div>
            <div className="tools">
              <button data-line="overview">整线</button>
              <button data-line="follow">单机跟随</button>
              <button data-line="compare">物料对照</button>
              <button data-line="home" aria-label="复位视角" title="复位视角">
                ⟲
              </button>
              <button title="展开或收起" aria-label="展开或收起" data-line="expand">
                ⛶
              </button>
            </div>
          </div>
          <div id="specimens" hidden />
          <div id="stationName" />
          <div id="phase" />
          <div className="gesture">拖动旋转　滚轮缩放　点设备看单机</div>
        </div>
        <div className="track">
          <button data-line="back" aria-label="上一步">
            ❮
          </button>
          <button data-play="">▶ 播放</button>
          <button data-line="next" aria-label="下一步">
            ❯
          </button>
          <input
            type="range"
            id="progress"
            min="0"
            max={r.steps.length * 500}
            step="1"
            aria-label="播放位置"
          />
          <output id="seconds" />
          <button data-line="speed">1×</button>
          <button data-line="reset" title="从头重播" aria-label="从头重播">
            ↺
          </button>
        </div>
        <div className="scroller">
          <div style={{ '--len': r.steps.length } as React.CSSProperties} className="film">
            {r.steps.map(([stage, device, out], i) => (
              <button key={i} title={device} data-step={i} className="node">
                <img src={'process/stations/' + r.id + '-' + z(i + 1) + '.webp'} alt="" />
                <span>{z(i + 1)}</span>
                <strong>{stage}</strong>
                <small>{out}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="insight">
          <b id="flowstate" />
          <span id="machineNote" />
        </div>
      </section>
      <article id="inspect" />
    </>
  )
}
