# 前端架构 / Frontend architecture

站点保留原有静态地址。11 个内容页都由 React 19 与 TypeScript 启动。index.html 和 fusion.html 仅转发到工艺库与设备库。浏览器通过 HTTP 加载 web/ 即可运行，无需服务端路由回退。

```mermaid
flowchart LR
  Entry[src/entry.ts] --> Pages[React page roots]
  Pages --> Scope[Page lifecycle]
  Pages --> Controllers[Interaction modules]
  Controllers --> Views[React views and Zustand]
  Controllers --> Domain[Routes and catalogue]
  Controllers --> Engine[Renderer adapters]
  Engine --> Three[Three.js modules]
```

## 分层和约束

- **页面**　HTML 只选择 data-page 与样式。src/entry.ts 按需加载对应 src/pages/*.tsx。页面使用 React 根节点。src/viewSlots.ts 为控制器管理的命名区域创建独立根节点，通过 flushSync 同步挂载。收藏通过 Zustand 共享。先停止播放、释放场景，再回收子区域和父区域。
- **路由**　src/router.ts 用 React Router 的 matchPath 匹配路径，用 History API 管理既有哈希、前进后退与播放进度。go 切换内容，track 替换步骤而不重建场景。跨页用相对链接，src/controllers/navigation.js 保存 via 和 resume 对应的返回位置。专题使用相同历史适配器。
- **交互**　src/controllers 中的 TypeScript 模块通过显式导入和参数共享能力。src/usePage.ts 在卸载时解绑监听、断开观察器并释放页面资源。部分物流、实训与资料视图仍使用局部 DOM 更新。严格类型检查覆盖 src 下全部 TypeScript 与 React 代码（src/three 为独立 Three.js 建模工作区）。
- **数据**　src/domain 管理工艺交接、设备检索、批次图、专题单机和路由参数。IndustryTree 共享目录与搜索，Ledger、BatchTrace 和 MassBalance 分别承载台账、追溯与对账。追溯分开计算祖先和后代，不能经共同原料横向扩散。
- **三维**　src/engine 下的 connectStation、connectSpecialist 连接工位与单机。模型与相机留在 Three.js 内部。工位标签信息来自传入的 StationView。Viewer 和 CameraMenu 管理面板、视角、全屏和倍速。布局变化触发 viewportchange。
- **注册**　化工单机在 src/domain/specialists.ts 登记，按稳定编码查找总成，模块导出 codes 和 mountUnit。独立专题在 src/engine/scenes.ts 登记，模块导出 mount，接收 track，返回 refresh 与 dispose。四个专题分别为化工、炼油、换热器与叠片机。
- **样式**　web/studio-theme.css 按顺序合并 web/styles 的变量、基础、导航、目录树、目录列表、工作台和修正规则。公共颜色与间距优先复用 tokens。专题专属样式随页面加载。
- **按需加载**　桌面目录在 load 后空闲时准备公共模块和三种表面纹理，不创建 WebGL 场景。省流量、慢网、隐藏页面和移动端跳过预热。进入工艺或普通工位时，桌面根据 process/dependencies.json 并行预加载专题依赖，触屏或窄屏沿用 mobile-line.js。先等待 prepare(路线编码)，再挂载场景。切页后忽略旧请求。独立化工设备和物流演示走各自入口。
- **专题分包**　新增独立模型时在 src/three/twin/line.js 的 loaders 注册动态导入，更新 src/engine/preload.ts 中的路线映射，并补充 tests/browser.py 的请求断言。通用工位共用 machines，叠片运动只随 38a 加载。构建时保留 line.js 与 twin-*.js 的相对位置，部署整个 web 目录。
- **构建**　Vite 生成 web/ui 下的入口、带内容哈希的模块与许可清单。src/three/package.json 的八个 esbuild 目标生成三维 ES 模块。不要编辑生成文件。工艺数据 web/process/routes.js 保持可导入，内容改变后必须重建。

## 增加工位

1. 在 web/process/routes.js 增加工序和公开参考，在 src/three/twin/routes.js 为对应序号指定机构和物料状态。在 src/domain/registry.ts 检查机构中文名、复用关系及相邻工位。
2. 新机构在 src/three/twin 下实现几何与运动，补充部件语义、拆解方向和复装测试。保留工位主键。调整顺序时同时检查已有深链。
3. 提供 web/process/stations 中的工位图与 model_previews/V08 中的图鉴，记录来源与许可。运行开发指南中的重建与回归命令。
4. 在行业工艺中进入该工位，确认回到原路线后工序正确。在设备目录按行业和机构检索同一工位，测试切站、暂停、复装与返回。

## Integration contract

Each content page loads one typed React root through a shared Vite entry. Keep Three.js objects outside reactive state. Use stable equipment codes, explicit module imports and scoped listeners. A standalone scene exports mount and returns refresh and dispose. Preserve existing bookmarks and test both the catalogue and the process journey. See the [development guide](guide.md) for rebuild and verification commands.

## 加载回归

先执行 npm run build:all。只运行 Vite 不会更新三维分包或清单。构建工具从 esbuild 的静态依赖边生成清单，Vite 将清单打进界面模块。部署时同时更新 web/ui 和 web/process。

- 运行 python tests/performance.py web 比较 5 组首次进入、重复访问、直达与首页时间。可追加其他版本的 web 路径。默认脚本请求增加 120 ms 延迟，目录停留 1200 ms。用 --dwell 0 测试立即点击。输出为本机模拟结果，P95 在 5 组样本中是最大值。
- 运行 python tests/resource_cycles.py 检查连续切换 30 次后存活的 WebGL 对象计数。计数不代表显存字节数。
- 桌面预热不下载专题模型、HDR 和导出器。切换页面由 PageScope 取消待执行的空闲任务。销毁专属场景时调用 applySharedEnv 返回的清理函数，避免迟到的贴图绑定已销毁的场景。共用产线渲染器短暂离开时允许 500 ms 内复用待加载的环境光。

## 工位模型精度

两种档次使用同一工位编号、物料链和时间轴。UI 只保存档次偏好。引擎在当前产线的同步建模阶段用 `src/three/twin/precision.js` 的 `buildAt` 选择结构和材质，结束后恢复之前的设置。异步导入须在进入该范围之前完成。不要在建模回调内等待资源。

- 复用同一渲染器，切档时重建当前产线，重新绑定选中部件和标注。材质缓存区分精度。流畅档沿用共享仓库环境图，精细档在浏览器内生成反射环境。
- 基础形状、承载关系和部件含义在两档间保持一致。紧固件、分段、倒角、表面加工细节可按档变化。保持功能部件名称稳定，避免切换后失去选择。
- `python tests/audit_stations.py` 检查两档工位、几何和复位。面数增长只用来识别未进入精细建模分支的工位。近景观感、碰撞与工艺合理性需要另外审查。
- `python tests/resource_cycles.py` 交替切换产线和档次，比较多次循环后的存活资源计数。

## 精细档的材质和光照

- 工位共用 `src/three/twin/industrial.js`。拉丝、铸造、喷涂和外护板的纹理按种类首次使用时生成并复用。颜色图采用 sRGB，切线空间法线和金属粗糙度图按线性数据读取。绿色通道存粗糙度，蓝色通道为白色，由材质的金属度系数控制金属响应。新增设备优先复用已有纹理，用独立材质参数控制颜色和光泽。
- `workshopLight.js` 在精细档生成 512 × 256 半浮点环境图，用亮窗、暗带和顶灯勾出曲面。流畅档异步获取的环境图单独保存，完成时按当前档次重新应用光照。切换前后需要检查亮色和深色主题。
- 单机近景收紧定向光阴影范围。`contact.js` 只为聚焦工位的固定结构生成接触阴影，复用同一渲染目标。物料对照和拆解时隐藏它，避免悬空的零件在原位留下投影。
- GLB 快照保留颜色、法线和金属粗糙度图，单张纹理最长边为 512 像素。环境与地面阴影由查看器提供。用 `npm run test:browser` 验证精细档工位直达、外部贴图请求及 GLB 回读，用 `python tests/audit_stations.py --render` 核验全库两档和精细材质通道。

## 工业部件

[部件注册、双档装配与接口](mechanical.md)以罐区泵组为例。计量管路以泵组返回的吸入、排出坐标为端点。特写复用工位网格、动画和渲染器，切换时只更新可见性、相机与标注范围。工位和泵组的 GLB 与离线讲解单遵循当前观察范围。
