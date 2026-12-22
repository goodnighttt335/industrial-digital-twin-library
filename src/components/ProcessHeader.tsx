import type { Route } from '../domain/catalog'
type Props = {
  route: Route
  industry: string
  position: number
  saved: boolean
  mode: string
}
export default function ProcessHeader(props: Props) {
  const { route, industry, position, saved, mode } = props
  const tabs = [
    ['map', '三维产线'],
    ['table', '工序台账'],
    ['batch', '批次追溯'],
    ['sources', '资料依据 ' + (props.route.refs.length + 2)],
  ]
  return (
    <>
      <section className="mast">
        <div className="eyeline">
          <span>行业工艺库　 /　 {industry}</span>
        </div>
        <div className="title">
          <h1>{route.title}</h1>
          {route.id === '25a' ? (
            <a href={'refinery/index.html#watch/' + position} className="openTour">
              ▶ 从本站看精模
            </a>
          ) : null}
          <button data-fav="">{saved ? '★ 已收藏' : '☆ 收藏路线'}</button>
          <button data-ly="feedback" className="lyFeedback">
            纠错与建议 ↗
          </button>
        </div>
      </section>
      <section className="through">
        <div>
          <small>主要投入</small>
          <strong>{route.raw}</strong>
        </div>
        <b>→</b>
        <div>
          <small>厂内加工　 /　 {route.steps.length} 个节点</small>
          <strong>{route.title}</strong>
        </div>
        <b>→</b>
        <div>
          <small>主线交付</small>
          <strong>{route.steps.at(-1)?.[2]}</strong>
        </div>
      </section>
      <div className="switch">
        {tabs.map(([id, text]) => (
          <button key={id} data-mode={id} className={mode === id ? 'here' : undefined}>
            {text}
          </button>
        ))}
        <button data-export="" className="export" aria-label="导出表格">
          <span className="exportFull">↓ 导出表格</span>
          <span className="exportShort" aria-hidden="true">
            导出
          </span>
        </button>
      </div>
    </>
  )
}
