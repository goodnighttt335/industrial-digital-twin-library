import type { Related } from '../domain/registry'
type Props = Related
export default function RelatedLinks(props: Props) {
  const { station, tools, groups } = props
  return (
    <>
      <section className="uses">
        <strong>
          {station.family}　/　{station.key}
        </strong>
        {station.id === '25a' ? (
          <a href={'refinery/index.html#unit/' + (station.i + 1)} className="hxLink">
            部件与剖视 ↗
          </a>
        ) : null}
        {station.key === '25a-04' ? (
          <a href="exchanger/index.html" className="hxLink">
            E-204 换热器详解 ↗
          </a>
        ) : null}
        {tools.map((tool) => (
          <a key={tool.href} href={tool.href}>
            {tool.label} ↗
          </a>
        ))}
        {groups.map((group) => (
          <details key={group.label}>
            <summary>{group.label}</summary>
            {group.items.map((item) => (
              <a key={item.key} href={item.href}>
                <b>{item.route}</b>　{item.step} ↗
              </a>
            ))}
          </details>
        ))}
      </section>
    </>
  )
}
