import type { Index } from '../domain/catalog'
import { Fragment } from 'react'
type Props = {
  mode: string
  rows: Index
  words: string[][]
  active: number
  query: string
  target: string
  aliases: Record<number, string>
  total: number
  folds?: Map<string, boolean>
}
export default function IndustryTree(props: Props) {
  const { active, target, total } = props
  const library = props.mode === 'library'
  const training = props.mode === 'training'
  const clean = (s: string) => s.toLowerCase().replace(/[\s、，/–—-]/g, '')
  const q = clean(props.query)
  const bio = [
    ['29c', '生物基材料 · PLA', 31],
    ['14a', '发酵与乳品', 1],
    ['15a', '酿酒与茶饮', 2],
    ['27a', '生物医药', 14],
  ] as const
  const showBio = !q || clean('生物工程' + bio.flat().join('')).includes(q)
  const sectors = props.words.slice(0, 31).map(([code, title, alias], i) => {
    const id = Number(code)
    const selected = props.active === i
    const stations = Object.values(props.rows.rows).filter((s) => s.id.startsWith(code))
    const units =
      props.mode === 'equipment' ? props.rows.equipment.filter((d) => d.industry === id) : []
    const match = clean('C' + code + title + alias + (props.aliases[id] || '')).includes(q)
    const routes = [...new Set(stations.map((s) => s.id))]
    const groups = [...new Set(units.map((d) => d.category))].map((category) => {
      const devices = units.filter((d) => d.category === category)
      const key = 'native-' + devices[0].slug
      const hit = devices.some((d) => clean(d.search).includes(q))
      return {
        key,
        label: category,
        hit,
        expanded: q
          ? hit
          : devices.some((d) => d.key === props.target) ||
            (props.folds?.get(key) ?? category === '化工单机'),
        suffix: category === '化工单机' ? '台' : '套',
        entries: devices.map((d) => ({ key: d.key, code: d.code, title: d.title, tip: d.code })),
      }
    })
    const lines = routes.map((key, n) => {
      const list = stations.filter((s) => s.id === key)
      const hit = list.some((s) =>
        clean([s.key, s.route, s.step, s.title, ...s.parts].join('')).includes(q),
      )
      const current = props.target.split('-')[0]
      return {
        key,
        label: list[0].route,
        hit,
        expanded: q
          ? hit || match
          : routes.includes(current)
            ? current === key
            : (props.folds?.get(key) ?? n === 0),
        suffix: '个工位',
        entries: list.map((s) => ({
          key: s.key,
          code: s.key.slice(-2),
          title: s.title,
          tip: s.step,
        })),
      }
    })
    return {
      id,
      i,
      title,
      selected,
      lines,
      groups: [...groups, ...lines],
      count: stations.length + units.length,
      hit: match || [...groups, ...lines].some((g) => g.hit),
    }
  })
  const groups = ['农食与轻工', '能源与化工材料', '冶金与金属制品', '装备制造与综合']
    .map((label, i) => {
      const items = sectors.filter(
        (s) => s.hit && s.id >= [13, 25, 31, 34][i] && s.id <= [24, 30, 33, 43][i],
      )
      return {
        label,
        items,
        open: !!q || items.some((s) => s.selected) || (props.active < 0 && i === 0),
      }
    })
    .filter((g) => g.items.length)
  function remember(key: string, e: React.MouseEvent) {
    const el = (e.currentTarget as HTMLElement).closest('details')
    if (!q && el) props.folds?.set(key, !el.open)
  }
  const SectorButton = library ? 'a' : 'button'
  return (
    <>
      {library ? (
        <a href="#all" className={!target || target === 'all' ? 'everything chosen' : 'everything'}>
          ▦　全行业总览 <i>{total}</i>
        </a>
      ) : !q ? (
        <button data-atlas="sector:-1" className={active < 0 ? 'allSectors chosen' : 'allSectors'}>
          {' '}
          全部行业{' '}
        </button>
      ) : null}
      <div
        style={library ? undefined : { display: 'contents' }}
        className={library ? 'treeGroups' : undefined}
      >
        {groups.map((group) => (
          <details key={group.label} open={group.open} className="treeGroup">
            <summary>
              <span className="treeCaret">›</span>
              <b>{group.label}</b>
              <i>{group.items.length} 类</i>
            </summary>
            <div className="treeSub">
              {group.items.map((s) => (
                <Fragment key={s.id}>
                  {training ? (
                    <button
                      data-atlas={'sector:' + s.i}
                      className={
                        s.selected
                          ? 'treeSectorBtn lessonSector chosen'
                          : 'treeSectorBtn lessonSector'
                      }
                    >
                      <small>{s.id}</small>
                      <span>{s.title}</span>
                    </button>
                  ) : (
                    <details open={!!q || s.selected} className="treeSector">
                      <summary>
                        <span className="treeCaret">›</span>
                        <SectorButton
                          href={library ? '#sector/' + s.id : undefined}
                          data-atlas={library ? undefined : 'sector:' + s.i}
                          title={s.title}
                          className={
                            (library ? 'treeSectorLink' : 'treeSectorBtn') +
                            (s.selected ? ' chosen' : '')
                          }
                        >
                          <small>{s.id}</small>
                          <span>{s.title}</span>
                          <i>{library ? s.lines.length : s.count}</i>
                        </SectorButton>
                      </summary>
                      <div className="treeRoutes">
                        {library ? (
                          <>
                            {s.lines.map((r) => (
                              <a
                                key={r.key}
                                href={'#' + r.key}
                                className={target === r.key ? 'chosen' : undefined}
                              >
                                {r.label}
                              </a>
                            ))}
                          </>
                        ) : (
                          s.groups.map((g) => (
                            <details
                              key={g.key}
                              data-route={g.key}
                              open={g.expanded}
                              className="equipmentRoute"
                            >
                              <summary onClick={(e) => remember(g.key, e)} className="lineLabel">
                                <span aria-hidden="true" className="treeCaret" />
                                <span>{g.label}</span>
                                <i>
                                  {g.entries.length} {g.suffix}
                                </i>
                              </summary>
                              {g.entries.map((e) => (
                                <button
                                  key={e.key}
                                  data-machine={e.key}
                                  title={e.tip + ' · ' + e.title}
                                  aria-current={target === e.key ? 'page' : undefined}
                                  className="treeSubEquip"
                                >
                                  <small>{e.code}</small>
                                  <span>{e.title}</span>
                                </button>
                              ))}
                            </details>
                          ))
                        )}
                      </div>
                    </details>
                  )}
                </Fragment>
              ))}
            </div>
          </details>
        ))}
        {!groups.length && !showBio ? <p className="treeEmpty">没有匹配的行业。</p> : null}
      </div>
      {library ? (
        <>
          <a
            href="#cases"
            className={target === 'cases' ? 'everything treeCases chosen' : 'everything treeCases'}
          >
            ◎　现场问题库 <i>{total}</i>
          </a>
          <h5>延伸分类</h5>
        </>
      ) : null}
      {showBio ? (
        <details
          open={!!q || active === 31 || (library && bio.some((b) => b[0] === target))}
          className="treeGroup"
        >
          <summary>
            <span className="treeCaret">›</span>
            <b>生物工程</b>
            <i>4 方向</i>
          </summary>
          <div className="treeSub">
            {bio.map(([route, label, i]) => (
              <Fragment key={route}>
                {library ? (
                  <a href={'#' + route} className={route === target ? 'chosen' : undefined}>
                    <span>{label}</span>
                  </a>
                ) : (
                  <button
                    data-atlas={'sector:' + i}
                    className={i === active ? 'chosen' : undefined}
                  >
                    {label}
                  </button>
                )}
              </Fragment>
            ))}
          </div>
        </details>
      ) : null}
      {library ? <a href="equipment.html#flow">厂内物流 · AGV ↗</a> : null}
    </>
  )
}
