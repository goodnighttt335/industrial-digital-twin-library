import IssueChecks from './IssueChecks'
import SourceList from './SourceList'
import type { Article, SourceLink } from '../domain/library'
type Props = { r: Article; links: string[][]; sources: SourceLink[]; mode: string }
export default function RouteSheet(props: Props) {
  const { r, links, sources, mode } = props
  return (
    <>
      <div id="processHeader" style={{ display: 'contents' }} />
      <section id="view">
        {mode === 'sources' ? (
          <article className="materials">
            <h2>{r.title} · 资料依据</h2>
            <SourceList sources={sources} />
          </article>
        ) : null}
      </section>
      <div id="bridges" />
      <div className="after">
        <article>
          <small>现场常见问题　 /　 解析</small>
          <h3>{r.q}</h3>
          <p>{r.answer}</p>
          <IssueChecks v={r} />
        </article>
        <article>
          <small>批次主线</small>
          <h3>{r.trace}</h3>
          {links.map(([id, title]) => (
            <a key={id} href={'#' + id} className="link">
              {title} ↗
            </a>
          ))}
        </article>
      </div>
      <details className="sources">
        <summary>查看这一条路线的资料与适用范围</summary>
        <SourceList sources={sources} />
      </details>
      <footer>工艺与追溯教学示例 · 不连接生产设备</footer>
    </>
  )
}
