import { specialistDevices } from './specialists'
import type { Route, Station } from './catalog'

export type Plan = Record<string, { machine: string; code?: string }[]>

export function createRegistry(routes: Record<string, Route>, stationPlan: Plan) {
  const names =
    '筛分 研磨 分选 装袋 料仓 储液 搅拌混合 切料 压合 料架 辊压 烘箱 包装 输送台 转筒 干燥 过滤 膜分离 灌装 称量 打叶 检测扫描 缓存 切片 供料 成棒 接合 筒子架 牵伸 成形网 涂布 开松 梳理 纺丝 卷绕 织造 验布 裁切 缝纫 整烫 针织 鞋楦 装配 车削 破碎 锯切 封边 铣钻 定位工装 印刷 折叠 捆扎 叠放 装订 填充 罐区 蒸馏塔 塔器 成品罐 焦化 冷却 泡罩 计数 喷丝 密炼 轮胎成型 模压 挤出 槽体 回转窑 熔炉 高炉 转炉 钢包 铸造 电弧炉 电解 压机 冲压 抛磨 量测 试验 焊接 喷涂 起重 合装 岸线 船坞 充放电 模板印刷 取放 植毛 磁选 检修 碎浆 压力筛 纸页成形 压榨干燥 卷纸复卷'.split(
      ' ',
    )
  const types =
    'screen mill sorter bag silo tank vat cutter press rack roller oven pack table drum dryer filter membrane fill scale thresher scan bin slicer feed rod join creel draw wire coat opener card spin wind loom inspect cut sew iron knit last assemble lathe shred saw edge millhead jig print fold strap stack bind stuff store column tower farm coke cooler blister count spinner mixer builder mold extrude bath kiln furnace blast converter ladle cast arc electro ram stamp polish probe test weld spray crane lift quay dock cycle stencil place tuft magnet bench pulper pressure former pressDry reeler'.split(
      ' ',
    )
  const labels = Object.fromEntries(types.map((t, i) => [t, names[i]]))
  Object.assign(labels, { heatTransfer: '换热', reflux: '精馏回流', clarify: '曝气与沉降' })
  const equipment = specialistDevices(labels)
  if (new Set(equipment.map((o) => o.key)).size !== equipment.length)
    throw new Error('Duplicate device key')
  const deviceByKey = Object.fromEntries(equipment.map((o) => [o.key, o]))
  const parts: Record<string, string> = {
    'TK-101': '25a-01',
    原油储罐: '25a-01',
    输送泵组: '25a-01',
    'C-201': '25a-02',
    常压塔: '25a-02',
    减压塔: '25a-02',
    'R-301': '25a-03',
    催化裂化: '25a-03',
    再生器: '25a-03',
    'E-204': '25a-04',
    换热器: '25a-04',
    精制反应器: '25a-04',
    'MX-501': '25a-05',
    调合管汇: '25a-05',
    成品储罐: '25a-05',
    数控车床: '34a-01 34b-01 35b-01',
    加工中心: '34b-01 35a-03 35b-01',
    双头叠片机: '38a-02',
    灌装机: '15b-03 26a-05 26b-04',
    过滤器: '15b-01 26a-05 26b-02',
    装箱工位: '15b-04 16c-07 18a-05 27a-05',
    压力筛: '22a-02',
    除渣器: '22a-02',
    纸机网部: '22a-03',
    压榨部: '22a-04',
    烘缸: '22a-04',
    复卷机: '22a-05',
    卷取机: '22a-05',
    裁床: '18a-02 24b-01',
    装配台: '34b-02 34b-03 35b-02 35b-03 43a-04',
  }
  const deep: Record<string, string> = {
    数控车床: 'v03/course.html?id=3',
    加工中心: 'v03/course.html?id=4',
    双头叠片机: 'stack/index.html#run',
  }
  const rows: Record<string, Station> = {}
  const families: Record<string, string[]> = {}
  for (const [id, r] of Object.entries(routes))
    r.steps.forEach(([step, title, out], i) => {
      const key = id + '-' + String(i + 1).padStart(2, '0'),
        type = stationPlan[id]?.[i]?.machine
      if (!type || !labels[type]) throw new Error('Missing mechanism for ' + key)
      const keys = (obj: Record<string, string>) =>
        Object.keys(obj).filter((k) => obj[k].split(' ').includes(key))
      rows[key] = {
        key,
        id,
        i,
        step,
        title,
        out,
        route: r.title,
        type,
        family: labels[type],
        parts: keys(parts),
        href: 'library.html#' + id + '/map/' + (i + 1),
      }
      ;(families[type] ??= []).push(key)
    })
  return { rows, families, equipment, deviceByKey, parts, deep, labels }
}
export type Registry = ReturnType<typeof createRegistry>
export function linksFor(reg: Registry, key: string) {
  const station = reg.rows[key]
  const connections = station.parts.flatMap((name) => reg.parts[name].split(' '))
  const matches = [...new Set(connections)].filter((code) => code !== key)
  const similar = reg.families[station.type].filter(
    (code) => code !== key && !matches.includes(code),
  )
  const shared = station.parts.filter((name) => reg.parts[name].includes(' ')).join(' / ')
  const groups = [
    { label: '关联设备 · ' + shared, items: matches.map((code) => reg.rows[code]) },
    {
      label: '相同机构原理的其他工位 · ' + similar.length,
      items: similar.map((code) => reg.rows[code]),
    },
  ].filter((group) => group.items.length)
  const tools = station.parts
    .filter((name) => reg.deep[name])
    .map((name) => ({
      href: reg.deep[name],
      label: name + (name === '双头叠片机' ? ' · 六层联动案例' : ' · 拆装实训'),
    }))
  return { station, groups, tools }
}
export interface Related {
  station: Station
  groups: { label: string; items: Station[] }[]
  tools: { label: string; href: string }[]
}
