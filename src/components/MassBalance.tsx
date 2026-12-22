import { useState } from 'react'
export default function MassBalance() {
  const labels = ['初烤烟叶', '片烟', '烟梗', '碎片及收集物']
  const [mass, setMass] = useState([1000, 710, 210, 50])
  const [moisture, setMoisture] = useState([15, 12, 12, 20])
  function reset() {
    setMass([1000, 710, 210, 50])
    setMoisture([15, 12, 12, 20])
  }
  function update(set: React.Dispatch<React.SetStateAction<number[]>>, i: number, value: number) {
    set((items) => items.map((x, j) => (i === j ? value : x)))
  }
  const delta = (() => {
    let wet = 0,
      dry = 0
    for (const [i, value] of mass.entries()) {
      const water = moisture[i]
      if (
        !Number.isFinite(value) ||
        value < 0 ||
        !Number.isFinite(water) ||
        water < 0 ||
        water >= 100
      )
        return '输入非负净重与 0 至不足 100 的含水率。'
      const signed = i ? -value : value
      wet += signed
      dry += signed * (1 - water / 100)
    }
    return '湿重差　' + wet.toFixed(2) + ' kg　　 干物质差　' + dry.toFixed(2) + ' kg'
  })()
  return (
    <>
      <article className="balance">
        <div className="row">
          <h2>复烤批 · 干物质对账</h2>
          <button
            id="defaultMass"
            onClick={(e) => {
              e.stopPropagation()
              reset()
            }}
          >
            还原例数
          </button>
        </div>
        <p>
          {' '}
          虚构数据。试改片烟净重，观察湿重差和干物质差。统一按湿基含水率，假定没有其他干物质投入，期初期末在制相等，回流只计一次。{' '}
        </p>
        <div className="weights">
          {labels.map((label, i) => (
            <label key={label}>
              {label}
              <span>
                净重 kg
                <input
                  type="number"
                  value={Number.isFinite(mass[i]) ? mass[i] : ''}
                  onChange={(e) => update(setMass, i, e.target.valueAsNumber)}
                  aria-label={label + '净重'}
                  min="0"
                />
              </span>
              <span>
                水分 %
                <input
                  type="number"
                  value={Number.isFinite(moisture[i]) ? moisture[i] : ''}
                  onChange={(e) => update(setMoisture, i, e.target.valueAsNumber)}
                  aria-label={label + '水分'}
                  min="0"
                  max="99.99"
                  step="0.01"
                />
              </span>
            </label>
          ))}
        </div>
        <p id="delta" aria-live="polite">
          {delta}
        </p>
        <small>
          干物质 = 净重 × (1 − 湿基含水率)。差额 = 投入 −
          已列输出。正差应先查未列流股、取样、称量和库存，不能直接认定为损耗。数据不代表工艺指标。
        </small>
      </article>
    </>
  )
}
