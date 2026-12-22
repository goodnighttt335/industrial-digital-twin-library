export const workbench = 'v03/index.html?',
  classroom = 'v03/course.html?id='
export const more = [
  [
    'ST–04',
    '双头锂电池叠片机',
    'hero',
    '13 组部件 · 分层拆解与仿真',
    'stack/index.html#explode',
    '电池 机架 防护 横移模组 左取片头 右取片头 吸头 隔膜导向 往复叠台 左右料仓 塔灯 真空 极片 电柜 缺片 三维',
  ],
  [
    'LF–01',
    '往复式升降台',
    '0cover',
    '垂直输送 · 到位判断',
    classroom + '0',
    '立柱导轨 升降平台 上下检测点 周转箱 上行 下行 物流',
  ],
  [
    'CT–02',
    '光电计数输送线',
    '1cover',
    '光束遮挡 · 边沿计数',
    classroom + '1',
    '带式输送机 检测支架 光电对射 料箱 物流',
  ],
  [
    'DV–03',
    '侧推式分拣站',
    '2cover',
    '推板移交 · 侧向分流',
    classroom + '2',
    '主输送台 推板 滑杆 侧向接收台 分拣箱 物流',
  ],
  [
    'E–01',
    '教学电柜',
    'cabinet',
    '模块拆解 · 独立观察',
    'stack/index.html#cabinet',
    'PLC 电气 控制柜 电源模块 逻辑单元 输入输出模块 端子排 导轨',
  ],
  [
    'FLOW–02',
    '极片交替叠放',
    'pair',
    '5 步 × 4 轮 · 24 秒动画',
    workbench + 'play&panel',
    '叠片机 锂电池 隔膜 取片 下放 叠台 极片',
  ],
  ['FLOW–03', '料箱垂直往返', '0angle', '4 阶段 · 10 秒动画', classroom + '0&play', '升降台 物流'],
  [
    'FLOW–04',
    '逐箱遮挡计数',
    '1angle',
    '3 只料箱 · 10 秒动画',
    classroom + '1&play',
    '光电计数输送线 物流',
  ],
  [
    'FLOW–05',
    '主线转向侧台',
    '2angle',
    '4 阶段 · 10 秒动画',
    classroom + '2&play',
    '侧推式分拣站 物流',
  ],
]
export const extraCells = [
  [
    'LT–05',
    '数控车床',
    '回转观察',
    '卡盘 主轴 圆柱工件 刀架滑台 车削 CNC 机床',
    '卡盘旋转与轴向观察',
  ],
  [
    'VM–06',
    '立式加工中心',
    '三轴相对运动',
    '数控铣床 主轴 十字工作台 机床 CNC',
    '工件坐标下的投影轨迹',
  ],
  [
    'SC–07',
    'SCARA 装配站',
    '水平关节机器人',
    '串联 摆臂 竖直滑轴 机器人 装配 工作站',
    '串联摆臂取放与转向',
  ],
  [
    'DL–08',
    '并联机器人分拣站',
    'Delta 机器人',
    '并联 机械臂 连杆 平台 分拣 工作站',
    '并联机器人分拣',
  ],
]
for (const [j, [code, title, desc, words, path]] of extraCells.entries()) {
  const id = j + 3
  more.push([code, title, id + 'cover', desc + ' · 4 组部件', classroom + id, words])
}
for (const [j, [code, title, desc, words, path]] of extraCells.entries()) {
  const id = j + 3
  more.push([
    'FLOW–0' + (j + 6),
    path,
    id + 'angle',
    '4 阶段 · 10 秒动画',
    classroom + id + '&play',
    words + ' ' + title,
  ])
}
export const actions: [string, string, string, string][] = [
  ['随动验算', '编辑观察灯规则，逐步核对 20 个阶段。', 'pair', workbench + 'probe&t=2.75'],
  ['缺片排查', '等第二轮暂停，找出阻塞条件。', 'assembly', workbench + 'challenge'],
  ['追踪持片信号', '沿条件找到影响结果的输入。', 'hero', workbench + 'page=1&t=2.7&tag=13'],
  ['观察模块', '打开柜门，选择输入输出模块。', 'cabinet', workbench + 'part=11'],
  ['看懂梯形图', '从已点亮的条件读出当前结果。', 'pair', workbench + 'page=3&t=8'],
  ['找出右侧吸头', '从变量回到三维部件。', 'machineangle', workbench + 'page=4&t=8.4&tag=14'],
  ['跟踪一个周期', '在监控表勾选变量，启动动画。', 'machinefront', workbench + 'page=5'],
  ['升降台到位', '判断平台是否正在移动。', '0cover', classroom + '0&q=0&s=1'],
  ['数一数料箱', '抓住光束被挡住的瞬间。', '1cover', classroom + '1&q=0&s=5'],
  ['侧推移交', '观察箱子与推板何时分开。', '2cover', classroom + '2&q=2&s=6'],
]
for (const [j, entry] of extraCells.entries())
  actions.push([
    entry[1],
    entry[2] + ' · 定格判断',
    3 + j + 'cover',
    classroom + (j + 3) + '&q=1&s=3',
  ])
export const lessonNames = [
  '串联条件',
  '并联条件',
  '取反',
  '条件排除',
  '单侧触发',
  '状态一致',
  '延时观察',
  '边沿计数',
]
export const order = [3, 14, 12, 15, 13, 4, 5, 6, 0, 1, 7, 8, 16, 17, 18, 19, 2, 9, 10, 11],
  flowIds = [8, 2, 9, 10, 11, 16, 17, 18, 19]
