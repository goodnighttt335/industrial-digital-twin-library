import DirectoryCover from './DirectoryCover'
import type { Index, Query } from '../domain/catalog'
import { filterCatalog } from '../domain/catalog'
import Bookmark from './Bookmark'
import { Fragment } from 'react'
type Props = {
  index: Index
  query: Query
  names: string[]
  clean: (s: string) => string
  examples: {
    i: number
    code: string
    title: string
    text: string
    saved: boolean
    image: string
    href?: string
    operation?: string
    piece?: string
  }[]
}
export default function EquipmentCatalog(props: Props) {
  const { index, query, examples } = props
  const { counts, stations, devices } = filterCatalog(
    props.index,
    props.query,
    props.names,
    props.clean,
  )
  const categories = [...new Set(devices.map((d) => d.category))]
  return (
    <>
      <div className="families">
        <label>
          <span>按机构查找</span>
          <select id="mechanism" defaultValue={query.family}>
            <option value="">全部 {counts.size} 类</option>
            {Array.from(counts).map(([type, count]) => (
              <option key={type} value={type}>
                {index.labels[type]} · {count}
              </option>
            ))}
          </select>
        </label>
        <span>
          {stations.length} 个工位{devices.length ? ' · ' + devices.length + ' 项设备与系统' : ''}
        </span>
      </div>
      {examples.length ? (
        <>
          <div className="sectionline">
            <h2>拆装与实训设备</h2>
            {query.word ? <button data-atlas="clear">清除搜索 ×</button> : null}
            <span>{examples.length} 台</span>
          </div>
          <div className="samples">
            {examples.map((e) => {
              const ExampleLink = e.href ? 'a' : 'button'
              return (
                <article key={e.i} className="sample">
                  <ExampleLink
                    href={e.href}
                    data-do={e.operation}
                    data-atlas={e.piece}
                    className="inspect"
                  >
                    <div className="render">
                      <DirectoryCover variant="cards" src={e.image} alt="" className={!e.href ? 'art' : undefined} />
                      <span>3D 设备</span>
                    </div>
                    <div className="meta">
                      <span className="mono">{e.code}</span>
                      <h3>
                        {e.title}
                        <i>↗</i>
                      </h3>
                      <small>{e.text}</small>
                    </div>
                  </ExampleLink>
                  <button
                    data-atlas={'pin:' + e.i}
                    aria-label={(e.saved ? '取消收藏' : '收藏') + e.title}
                    className={e.saved ? 'bookmark saved' : 'bookmark'}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M6 3h12v18l-6-4-6 4z" />
                    </svg>
                  </button>
                </article>
              )
            })}
          </div>
        </>
      ) : null}
      {categories.map((category, i) => (
        <Fragment key={category}>
          <div className="sectionline">
            <h2>{category}</h2>
            {!i && query.word ? <button data-atlas="clear">清除搜索 ×</button> : null}
            <span>
              {devices.filter((d) => d.category === category).length}
              {category === '化工单机' ? ' 台' : ' 套'} · 可拆解
            </span>
          </div>
          <div className="samples unitCards">
            {devices
              .filter((item) => item.category === category)
              .map((d) => (
                <article key={d.key} className="sample">
                  <button data-machine={d.key} className="inspect">
                    <div className="render">
                      <img src={'chem/' + d.slug + '.webp'} alt="" />
                      <span>
                        {index.labels[d.type]} · {d.code}
                      </span>
                    </div>
                    <div className="meta">
                      <span className="mono">{d.category}</span>
                      <h3>
                        {d.title}
                        <i>↗</i>
                      </h3>
                      <small>{d.desc}</small>
                    </div>
                  </button>
                  <Bookmark id={d.key} />
                </article>
              ))}
          </div>
        </Fragment>
      ))}
      {stations.length ? (
        <>
          <div className="sectionline">
            <h2>行业工位</h2>
            {query.word && !examples.length && !devices.length ? (
              <button data-atlas="clear"> 清除搜索 ×</button>
            ) : null}
            <span>{stations.length} 个工位 · 点击查看三维动作</span>
          </div>
          <div className="samples">
            {stations.map((s) => (
              <article key={s.key} className="sample">
                <button data-machine={s.key} className="inspect">
                  <div className="render">
                    <DirectoryCover variant="cards" src={'process/stations/' + s.key + '.webp'} />
                    <span>
                      {s.family} · {s.id === '25a' ? '专题精模' : '工位演示'}
                    </span>
                  </div>
                  <div className="meta">
                    <span className="mono">{s.route}</span>
                    <h3>
                      {s.title}
                      <i>↗</i>
                    </h3>
                    <small>
                      {s.step}　→　{s.out}
                    </small>
                  </div>
                </button>
                <Bookmark id={s.key} />
              </article>
            ))}
          </div>
        </>
      ) : !examples.length && !devices.length ? (
        <div className="nothing">
          {' '}
          没有匹配的设备。<button data-atlas="clear">清除筛选</button>
        </div>
      ) : null}
      {query.industry !== 26 ? (
        <div className="libraryFoot">
          <a href="#flow">教学流程示例 →</a>　<a href="v03/atlas.html">拆装图鉴 ↗</a>
        </div>
      ) : null}
    </>
  )
}
