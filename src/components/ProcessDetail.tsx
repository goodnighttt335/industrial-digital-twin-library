import type { Related } from '../domain/registry'
import type { StationView } from '../domain/catalog'
import RelatedLinks from './RelatedLinks'
type Props = { item: StationView; from: string; to: string; related: Related }
export default function ProcessDetail(props: Props) {
  const { item, from, to, related } = props
  return (
    <>
      <div className="row">
        <h2>
          <em>{item.number}</em>
          {item.step}
        </h2>
        <a href={'equipment.html#machine/' + item.key} title="在三维设备中打开" className="unit">
          {item.title} ↗
        </a>
      </div>
      <div className="details">
        <div>
          <small>上游　/　{from}</small>
          <strong>{item.input}</strong>
          {item.extra ? <p>配套　{item.extra}</p> : null}
        </div>
        <div>
          <small>交给　/　{to}</small>
          <strong>{item.output}</strong>
          {item.side ? <p className="split">分流　{item.side}</p> : null}
        </div>
        <div>
          <small>现场核对建议</small>
          <strong>{item.observation}</strong>
        </div>
      </div>
      <RelatedLinks {...related} />
    </>
  )
}
