import MassBalance from './MassBalance'
import { traceGraph, type TraceRoute } from '../domain/trace'
import { useLayoutEffect, useState, useRef, Fragment } from 'react'
type Props = { route: TraceRoute }
export default function BatchTrace(props: Props) {
  const { route } = props
  const { columns, nodes, labels, edges, reach, initial, tobacco } = traceGraph(props.route)
  const [current, setCurrent] = useState(initial)
  const up = reach(current, true),
    down = reach(current, false)
  const selected = nodes.find(([id]) => id === current)
  const box = useRef<HTMLDivElement>(null)
  const [paths, setPaths] = useState<{ d: string; state: string }[]>([])
  const centered = useRef(true)
  function state(id: string) {
    return id === current ? 'focus' : up.has(id) ? 'up' : down.has(id) ? 'down' : ''
  }
  function draw(center = false) {
    const root = box.current
    if (!root) return
    const area = root.getBoundingClientRect()
    const rects = new Map(
      [...root.querySelectorAll<HTMLElement>('[data-lot]')].map((el) => [
        el.dataset.lot!,
        el.getBoundingClientRect(),
      ]),
    )
    const focus = rects.get(current)
    if (center && focus && root.parentElement)
      root.parentElement.scrollLeft =
        focus.left - area.left + (focus.width - root.parentElement.clientWidth) / 2
    setPaths(
      edges
        .map(({ parent, child }) => {
          const a = rects.get(parent)!,
            b = rects.get(child)!
          const x = a.right - area.left,
            y = a.top - area.top + a.height / 2,
            l = b.left - area.left,
            h = b.top - area.top + b.height / 2
          const active =
            up.has(parent) && (child === current || up.has(child))
              ? 'up'
              : down.has(child) && (parent === current || down.has(parent))
                ? 'down'
                : ''
          let d =
            l > x
              ? 'M' +
                x +
                ' ' +
                y +
                ' C' +
                (x + 24) +
                ' ' +
                y +
                ' ' +
                (l - 24) +
                ' ' +
                h +
                ' ' +
                l +
                ' ' +
                h
              : 'M' +
                x +
                ' ' +
                y +
                ' C' +
                (x + 24) +
                ' ' +
                y +
                ' ' +
                (x + 24) +
                ' ' +
                h +
                ' ' +
                x +
                ' ' +
                h
          if (l - x > 55) {
            const lane = Math.max(0, ['L01', 'L02', 'P01', 'P02'].indexOf(parent))
            const base = area.height - 36 + lane * 9,
              pad = 10 + (lane % 2) * 10
            d =
              'M' +
              x +
              ' ' +
              y +
              ' H' +
              (x + pad) +
              ' V' +
              base +
              ' H' +
              (l - pad) +
              ' V' +
              h +
              ' H' +
              l
          }
          return { d, state: active }
        })
        .sort((a, b) => Number(!!a.state) - Number(!!b.state)),
    )
  }

  function pick(id: string, center = false) {
    centered.current = center
    setCurrent(id)
  }
  useLayoutEffect(() => {
    const resize = new ResizeObserver(() => draw())
    resize.observe(box.current!)
    draw(centered.current)
    return () => resize.disconnect()
  }, [current])

  return (
    <>
      <article className="trace">
        <div className="row">
          <h2>{tobacco ? '跨车间追溯' : route.title + ' · ' + route.lots?.[0] + '追溯'}</h2>
          <small>虚构批号　/　教学练习</small>
        </div>
        <p>
          {tobacco
            ? '例中 L01 滤棒盘供给两组卷接批；G01 梗料经再造烟叶支线参与 S02。图按关联层级排列，省略中间加工，连线表示批次关系。'
            : route.lots?.[2] + ' 图中只画部分记录，批号与工单均为虚构。'}
        </p>
        <div className="lotwrap">
          <div
            id="lots"
            ref={box}
            style={
              {
                '--count': columns.length,
                minWidth: columns.length * 156 + 'px',
              } as React.CSSProperties
            }
          >
            <svg id="wires" aria-hidden="true">
              {paths.map((p, i) => (
                <path key={i} d={p.d} className={p.state} />
              ))}
            </svg>
            {columns.map((column, i) => (
              <div key={i} className="column">
                <small>{labels[i]}</small>
                {column.map(([id, text]) => (
                  <button
                    key={id}
                    data-lot={id}
                    aria-pressed={current === id}
                    onClick={(e) => {
                      e.stopPropagation()
                      pick(id)
                    }}
                    className={state(id)}
                  >
                    <b>{id}</b>
                    {text}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <section id="lotresult" aria-live="polite">
          {[up, down].map((set, i) => (
            <Fragment key={i}>
              {i ? (
                <div>
                  <small>当前记录</small>
                  <h3>
                    {current} · {selected?.[1]}
                  </h3>
                </div>
              ) : null}
              <div>
                <small>
                  {i ? '下游关联' : '上游来源'}　{set.size}
                </small>
                <p>
                  {!set.size ? <>当前边界无记录</> : null}
                  {nodes
                    .filter((n) => set.has(n[0]))
                    .map(([id, text]) => (
                      <button
                        key={id}
                        data-follow={id}
                        onClick={(e) => {
                          e.stopPropagation()
                          pick(id, true)
                        }}
                      >
                        {id} {text}
                      </button>
                    ))}
                </p>
              </div>
            </Fragment>
          ))}
        </section>
        <p className="explain">
          {' '}
          点任一批号双向追溯。深蓝是当前记录，浅蓝是上游，绿色是下游。共同使用同一原料不等于产品之间互为上下游。结果表示记录关联，不判定质量责任。{' '}
        </p>
      </article>
      {route.id === '16a' ? <MassBalance /> : null}
    </>
  )
}
