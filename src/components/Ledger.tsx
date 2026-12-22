import type { Route } from '../domain/catalog'
type Props = { route: Route }
export default function Ledger(props: Props) {
  const { route } = props
  return (
    <>
      <div className="tablecard">
        <div className="row">
          <h2>工序交接清单</h2>
          <button data-print="">打印</button>
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>工序与设备</th>
                <th>上游投入</th>
                <th>主线输出</th>
                <th>分流与暂存</th>
                <th>建议观察</th>
              </tr>
            </thead>
            <tbody>
              {route.steps.map(([name, device, output, note, extra, side], i) => (
                <tr key={i}>
                  <td>
                    <button data-step={i}>
                      {String(i + 1).padStart(2, '0')} {name} ↗
                    </button>
                    <small>{device}</small>
                  </td>
                  <td>
                    {i ? route.steps[i - 1][2] : route.raw}
                    {extra ? <small>＋ {extra}</small> : null}
                  </td>
                  <td>{output}</td>
                  <td>{side || '未单列'}</td>
                  <td>{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="explain">
          {' '}
          表内按主线交接排序，同一工段中可以有并行支路。暂存、回流、伴生物与剔除品分列在同一栏，不能直接加总为废料。{' '}
        </p>
      </div>
    </>
  )
}
