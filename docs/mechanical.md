# 工业部件复用

以 `25A-01` 罐区计量系统为例。[工位装配](../src/three/refinery/plant.js)负责定位、注册拆解组和推进时钟。[泵组](../src/three/refinery/pumpTrain.js)提供安装基准与管口，[计量管路](../src/three/refinery/metering.js)从管口接到储罐和总管。尺寸、运动与仪表读数仅作教学示意。

## 接入另一个工位

在工位的同步建模函数内，沿用已有的 `part(名称, 说明, 拆解位移)`。每次调用都应返回挂在同一工位下的独立 `THREE.Group`。

```js
const train = pumpTrain(part, 1.905, .992, {
  fine: precise, tag: 'P-101', motorTag: 'M-101'
})
dynamics.push(train.tick)
detail = { title: 'P-101 卧式离心泵组', origin: train.origin, groups: train.groups }
```

- `origin` 为底座中心在地面上的投影。局部 Y 向上，轴沿 X，轴心高 0.61。吸入口 `intake` 朝 −X，管外半径 0.083。排出口 `outlet` 朝 +Y，管外半径 0.08。两端坐标已包含泵组平移。换工位时用这两个点接管，按新现场重定弯头、支架和总管位置。计量段的具体坐标和特写按钮属于 25A-01，其他工位需要按本身的布局注册。
- [精度控制](../src/three/twin/precision.js)通过 `buildAt('smooth' | 'fine', 回调)` 设置 `precise`。工位引擎已经包好这层，部件显式传入 `fine: precise`。两档保持组名、顺序、轴线和接口一致。异步加载应在回调前完成。
- `tick(u)` 接收当前工序进度（0 到 1）。转动网格标记 `userData.moving = true`。用 [consolidate](../src/three/refinery/hardware.js) 在各拆解组内分别合批，保留组间独立拾取和运动。

## 可单独调用的部件

| 模块与函数 | 安装约定 |
| --- | --- |
| [centrifugal](../src/three/refinery/centrifugal.js) `(casing, rotor, bearing, {fine})` | 蜗壳、叶轮及泵轴、轴承架与轴封共用底座坐标。返回转动函数。 |
| [motor](../src/three/refinery/motor.js) `(body, fan, boxGroup, {fine, tag})` | 第二组是可拆风罩，风扇随轴转动。返回转动函数。 |
| [管件](../src/three/refinery/fittings.js) `joint(p,x,y,z,r,axis='y',n=8)`、`gate(p,x,y,z,r=.08)`、`pressure(p,x,y,z)` | 法兰以垫片面为中心，闸阀沿 X 通流，表盘朝 +Z。流畅档可分别用 `flange`、`valve`、`dial`。 |
| `portFlange(p,x,y,z,r,axis,sign,machine,fine)` | 可分离的半法兰。设备侧传 `machine=true`，配管侧传 `false`，两侧同心、`sign` 相反，垫片和螺柱归配管侧。 |
| [reducer](../src/three/refinery/reducer.js) `(body,cap,x,y,z,{fine})` | 以阀杆底端为原点，输出轴沿 Y，手轮朝 +Z。上盖单独拆出。 |
| [platform](../src/three/refinery/platform.js) `(parent,x,z,{fine})`、[cabinet](../src/three/refinery/electrical.js) `(parent,x,z,{fine,tag,ductEnd})` | 平台和仪表柜落在 Y=0，踏步朝 +X，柜门朝 +Z。 |

## 验证

在仓库根目录运行 [`node tests/pump-train.mjs`](../tests/pump-train.mjs)。脚本用两档、两个安装位置检查管口、壳内通道、支撑面、同轴传动、合批、拆解间距和复装。修改后运行 `npm run build:all`，按[运行指南](guide.md)打开 `equipment.html#machine/25a-01`，切换「泵组特写」核对引线与接口，确认特写导出的 GLB 只含泵组。

结构参考来自 [KSB 端吸泵](https://www.ksb.com/en-in/lc/products/pump/dry-installed-pump/etanorm-etanorm-myflow-etanorm-pro/e04b)、[ABB 电机装配图](https://library.e.abb.com/public/5b6a9a6942b248669d2ea09e16b134ac/9AKK105944%20ABB%20Low%20voltage%20Process%20performance%20motors_10-2025.pdf#page=115)、[Velan 闸阀](https://velan.com/products/bolted-bonnet-forged-flexible-wedge-gate-valves/)和 [Rotork 蜗轮机构](https://media.rotork.com/api/public/content/pub029-001-000213-pdf-rtkimportasset7ed9cc.pdf)。项目自行生成几何，未复制厂商模型或图纸。
