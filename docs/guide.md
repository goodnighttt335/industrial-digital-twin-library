# 运行与开发 / Development

只发布 web 目录。直接打开 HTML 可能导致模块或模型加载失败。只需体验时按 README 启动 HTTP 服务。端口占用时改用 8080 并同步修改访问地址。

Serve only web over HTTP. The prebuilt site needs no backend. Use another port if 4727 is busy.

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
| src/stores | Zustand 收藏 / local bookmark state |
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

修改源码后重建并提交对应网页产物。用干净检出验证首页、工位、拆解复装和手机宽度。
Commit rebuilt bundles with source changes. Verify navigation and assembly interactions in a fresh checkout.

## 前端开发 / UI development

根目录执行 `npm run dev`，访问终端打印的地址，默认 5173。页面、组件、工艺数据或 TypeScript 源码变更后自动重建，刷新页面查看。模型源文件或专题脚本改变时执行 `npm run build:all`。直接使用预构建网页仍可按 README 操作。

Run `npm run dev` for UI watch builds and refresh the browser after changes. Run `npm run build:all` after changing the model sources. Only serve web/.

- `npm run check` 运行严格类型检查与 Vitest，覆盖工艺数据、机构映射、预览文件、链接、播放和拆解状态。
- `npm run test:browser` 启动临时本地服务并用 Chrome 验证交互。需要本机 Chrome 与 Python Playwright，可用 `python -m pip install playwright` 安装后者。
- [模块边界与扩展方法 / Architecture](architecture.md)

## 网站发布配置 / Site configuration

在 src/controllers/community.js 中配置公开仓库的 owner 与 repo，启用 Issues 后测试反馈草稿。repo 为空时只展示作者主页，反馈仅复制到剪贴板。公开域名确定后，将 web/index.html、library.html 和 equipment.html 的 og:image 换为 HTTPS 绝对地址，检查分享平台预览。

Set owner and repo in src/controllers/community.js after publication. Enable Issues and verify draft links. Use absolute HTTPS image URLs in Open Graph metadata once the deployment URL is known.

## 持续集成 / Continuous integration

提交前运行 npm ci、npm run build:all、npm test、node src/three/stack/test.js、python tools/index_v08.py 和 npm run test:browser。同步提交重建后的静态文件。CI 使用 Playwright 的 Chromium，本地默认使用 Chrome。

The check workflow rebuilds the site and preview index, checks tracked output for drift, and exercises navigation, traceability and WebGL on a temporary loopback server. It does not deploy the site.
