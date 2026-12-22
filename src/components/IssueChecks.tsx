import { z, type Article } from '../domain/library'
type Props = { v: Article }
export default function IssueChecks(props: Props) {
  const { v } = props
  return (
    <>
      <div className="checks">
        {v.points.map((i) => (
          <a key={i} href={'#' + v.id + '/map/' + i}>
            <b>
              {z(i)}　{v.steps[i - 1][0]} ↗
            </b>
            　{v.steps[i - 1][2]}
            <span>{v.steps[i - 1][3]}</span>
          </a>
        ))}
      </div>
    </>
  )
}
