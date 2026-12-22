import type { Route } from './catalog'
type Kind = '配套' | '合批' | '分批' | '分出' | '单件'
export interface TraceRoute extends Route {
  lots?: [Kind, string[], string]
}
export type Lot = [string, string, string[]?]
function tobaccoLots(): Lot[][] {
  return [
    [
      ['Y01', '原烟 A'],
      ['Y02', '原烟 B'],
      ['D01', '丝束包'],
      ['P01', '小盒包材'],
      ['P02', '小盒包材'],
    ],
    [
      ['F01', '片烟箱', ['Y01']],
      ['F02', '片烟箱', ['Y02']],
      ['G01', '分离梗料', ['Y01']],
      ['L01', '滤棒盘', ['D01']],
      ['L02', '滤棒盘', ['D01']],
    ],
    [
      ['S01', '制丝批', ['F01']],
      ['Z01', '薄片批', ['G01']],
      ['S02', '制丝批', ['F02', 'Z01']],
    ],
    [
      ['J01', '卷接批', ['S01', 'L01']],
      ['J02', '卷接批', ['S02', 'L01']],
      ['J03', '卷接批', ['S02', 'L02']],
    ],
    [
      ['X01', '件烟', ['J01', 'P01']],
      ['X02', '件烟', ['J02', 'P01']],
      ['X03', '件烟', ['J03', 'P02']],
    ],
  ]
}
type Lots = NonNullable<TraceRoute['lots']>
function basicLots(lots: Lots): Lot[][] {
  const [kind, [a, b, c, d, e, f]] = lots
  const pair = (letter: string, tag: string, parent: string): Lot[] =>
    [1, 2].map((i) => [letter + '0' + i, tag, [parent.length === 1 ? parent + '0' + i : parent]])
  const one = (id: string, name: string, ...parents: string[]): Lot[] => [[id, name, parents]]
  const start = one('A01', a),
    second = one('B01', b, 'A01'),
    third = one('C01', c, 'B01')
  const twins: Lot[] = [...start, ['A02', b]],
    merge = one('B01', c, 'A01', 'A02')
  switch (kind) {
    case '分批':
      return [
        start,
        second,
        pair('C', c, 'B01'),
        pair('D', d, 'C'),
        pair('T', e, 'D'),
        pair('X', f, 'T'),
      ]
    case '分出':
      return [
        start,
        second,
        third,
        one('T01', d, 'C01'),
        [
          ['X01', e, ['T01']],
          ['X02', f, ['T01']],
        ],
      ]
    case '合批':
      return [twins, merge, one('C01', d, 'B01'), one('T01', e, 'C01'), pair('X', f, 'T01')]
    case '单件':
      return [
        twins,
        merge,
        [
          ['C01', c + '交接', ['B01']],
          ['P01', d],
        ],
        one('T01', e, 'C01', 'P01'),
        pair('X', f, 'T01'),
      ]
    case '配套':
      return [
        start,
        second,
        [['P01', d], ...third, ['P02', d]],
        [
          ['T01', e, ['C01', 'P01']],
          ['T02', e, ['C01', 'P02']],
        ],
        pair('X', f, 'T'),
      ]
  }
}
function lotLabels(kind: Kind) {
  return {
    配套: ['来源', '前段', '主料与配套', '汇合', '交付'],
    合批: ['来源', '汇合', '过程', '交接', '去向'],
    分批: ['来源', '前段', '分开记录', '过程', '交接', '去向'],
    分出: ['来源', '前段', '过程', '分流点', '两路输出'],
    单件: ['来源与记录', '归集', '交接与配套', '对象', '两项记录'],
  }[kind]
}

export function traceGraph(route: TraceRoute) {
  const defaults: Record<string, string> = {
    '16a': 'F01',
    '16b': 'S02',
    '16c': 'X02',
    '16d': 'L01',
    '16e': 'Z01',
  }
  function layout() {
    if (route.id.startsWith('16'))
      return {
        tobacco: true,
        columns: tobaccoLots(),
        labels: ['输入', '分流与配套', '中间批', '卷接', '成品件'],
        initial: defaults[route.id] ?? 'F01',
      }
    if (!route.lots) throw new Error('Missing batch data for ' + route.id)
    const kind = route.lots[0]
    return {
      tobacco: false,
      columns: basicLots(route.lots),
      labels: lotLabels(kind),
      initial: { 配套: 'P01', 分出: 'T01', 单件: 'T01', 分批: 'C01', 合批: 'B01' }[kind],
    }
  }
  const { tobacco, columns, labels, initial } = layout()
  const nodes = columns.flat()
  const edges = nodes.flatMap(([child, , parents = []]) =>
    parents.map((parent) => ({ parent, child })),
  )
  function reach(start: string, reverse: boolean) {
    const found = new Set<string>(),
      todo = [start]
    while (todo.length) {
      const current = todo.pop()
      for (const { parent, child } of edges) {
        const [from, to] = reverse ? [child, parent] : [parent, child]
        if (from === current && to !== start && !found.has(to)) {
          found.add(to)
          todo.push(to)
        }
      }
    }
    return found
  }
  return { tobacco, columns, labels, initial, nodes, edges, reach }
}
