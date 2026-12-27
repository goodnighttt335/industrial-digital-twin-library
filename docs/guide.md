# 运行与开发 / Development

只发布 web 目录。直接打开 HTML 可能导致模块或模型加载失败。只需体验时按 README 启动 HTTP 服务。端口占用时改用 8080 并同步修改访问地址。

Serve only web over HTTP. The prebuilt site needs no backend. Use another port if 4727 is busy.

## 切换模型与保存讲解单 / Model detail and handouts

在行业工艺的三维产线或三维设备的工位页选择「流畅」或「精细」。首次使用默认为流畅，浏览器会在同一站点记住选择。精细档适合放大观察机械连接，整线播放卡顿时切回流畅。独立专题查看器和实训页面有自己的渲染方式。

在工位页暂停并调整角度，展开设备、显示标签后，从信息面板选择「下载工位讲解单」。保存的 HTML 包含当前画面、可见的编号引线、投入产出、部件与资料链接。断网可以阅读和打印，访问外部资料或交互场景需要联网。GLB 导出保存当前工位快照。精细档会把程序化材质贴图写入 GLB。用其他查看器打开时，环境反射和阴影会随查看器的灯光设置变化。

Choose 流畅 (default) or 精细 (extra detail) in a process line or its station viewer. The preference is local to this site. For an offline handout, pause a station, frame the parts and enable the labels. Select 下载工位讲解单 in the information panel. The HTML file is printable. Its external links require connectivity. A station GLB exported in 精细 mode includes the generated material textures. Reflections and shadows depend on the lighting in the destination viewer.

## 重建 / Rebuild

使用 Node.js 24 和 npm，在仓库根目录执行。首次安装需要访问 npm。

Use Node.js 24 with npm. Run from the root with network access for installation.

```sh
npm ci
npm run build:all
npm test
node src/three/stack/test.js
python tools/index_v08.py
```

| 位置 / Path | 用途 / Purpose |
|---|---|
| src/three/twin | 工位模型、拆解与标注 / station geometry and callouts |
| src/three/chem, refinery, exchanger, stack | 专题源码 / specialist viewers |
| src/components | React 目录、工艺信息、关联工位、设备查看器与收藏 / shared views |
| src/domain | 工位注册、筛选、路由和物料交接 / domain and URL mapping |
| src/engine | 三维播放、拆解状态与释放 / renderer adapter and playback |
| src/stores | Zustand 收藏与精度偏好 / bookmarks and model detail |
| vite.config.ts | React 组件构建到 web/ui / UI bundle and license notices |
| src/three/package.json | 三维与专题独立构建 / eight existing esbuild targets |
| web/process/routes.js | 工艺数据 / process catalog |
| src/pages、src/entry.ts | 按页面加载的 React 入口 / typed page roots |
| src/controllers | 页面交互、历史与数据适配 / interaction modules |
| src/controllers/registry.ts | 数据与三维计划的接入点 / assembly adapter |
| web/env | 共享环境反射 HDR / shared environment map |
| tools | 开发服务器与图鉴索引脚本 / dev server and atlas tools |
| model_previews/V08 | 三视图及索引 / offline atlas |

图鉴脚本从已有图片重建索引，不能渲染新图片。图鉴可在本地打开 model_previews/V08/index.html。新增工位需同时提供预览图。
The atlas script indexes existing images. Supply preview images for new stations. Open model_previews/V08/index.html locally.

修改源码后执行完整构建。提交源码和需要跟踪的静态图，忽略清单中的生成脚本由 CI 重建。用干净检出验证首页、工位、拆解复装和手机宽度。
Commit source changes and tracked images. CI rebuilds ignored bundles. Verify navigation and assembly interactions in a fresh checkout.

## 前端开发 / UI development

根目录执行 `npm run dev`，访问终端打印的地址，默认 5173。页面、组件、工艺数据或 TypeScript 源码变更后自动重建，刷新页面查看。模型源文件或专题脚本改变时执行 `npm run build:all`。新检出的仓库需要先完整构建，再按 README 启动本地服务。

Run `npm run dev` for UI watch builds and refresh the browser after changes. Run `npm run build:all` after changing the model sources. Only serve web/.

- `npm run check` 运行严格类型检查与 Vitest，覆盖工艺数据、机构映射、预览文件、链接、播放和拆解状态。
- `npm run test:browser` 启动临时本地服务并用 Chrome 验证交互。需要本机 Chrome 与 Python Playwright，可用 `python -m pip install playwright` 安装后者。
- [模块边界与扩展方法 / Architecture](architecture.md)

## 工位回归 / Station audit

运行 `npm run build:all` 后，用本机 Chrome 和 Python Playwright 检查构建结果。

```sh
python tests/audit_stations.py
python tests/audit_stations.py --quality fine --render --plates
```

第一条检查两档的工位映射、主物料衔接、网格有效性、动画采样变化、部件绑定以及拆解和复位。第二条生成精细档单视图与三视图。输出在 `intermediate/quality/<quality>/`。用 `--only 14a 40a` 可缩小范围，每次运行会覆盖所选档次的 report.json。人工复查后，将三视图从 plates 目录复制到 model_previews/V08，再运行 `python tools/index_v08.py`。自动检查无法判断机构原理和工艺路线是否适用于具体工厂。

After building, run the first command for both quality levels. The second generates fine previews and three-view plates for manual review. Inspect the generated files before promoting them to the atlas. Automated pose checks cannot validate real-world engineering accuracy.

## 网站发布配置 / Site configuration

在 src/controllers/community.ts 中配置公开仓库的 owner 与 repo，启用 Issues 后测试反馈草稿。repo 为空时只展示作者主页，反馈仅复制到剪贴板。公开域名确定后，将 web/index.html、library.html 和 equipment.html 的 og:image 换为 HTTPS 绝对地址，检查分享平台预览。

Set owner and repo in src/controllers/community.ts after publication. Enable Issues and verify draft links. Use absolute HTTPS image URLs in Open Graph metadata once the deployment URL is known.

## 持续集成 / Continuous integration

提交前运行 npm ci、npm run build:all、npm test、node src/three/stack/test.js、python tools/index_v08.py 和 npm run test:browser。同步提交有变化的预览图与索引。CI 使用 Playwright 的 Chromium，本地默认使用 Chrome。

The check workflow rebuilds the site and preview index, checks tracked output for drift, and exercises navigation, traceability and WebGL on a temporary loopback server. It does not deploy the site.
