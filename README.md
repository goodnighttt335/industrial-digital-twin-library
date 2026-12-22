<div align="center">

<img src="assets/readme/day-night-demo.gif" width="100%" alt="良夜工业 · 工业数字孪生库 · 昼夜双主题与语义化拆解演示"/>

### 沿着产线看工艺，拆开设备看原理

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-183a6e?style=flat-square&logo=github)](https://goodnighttt335.github.io/industrial-digital-twin-library/) [![Three.js](https://img.shields.io/badge/Three.js-r180-183954?style=flat-square&logo=threedotjs)](src/three/package.json) [![WebGL 2](https://img.shields.io/badge/Browser-WebGL_2-14776F?style=flat-square)](docs/guide.md) [![Code MIT](https://img.shields.io/badge/Code-MIT-34639B?style=flat-square)](LICENSE) [![Assets CC BY](https://img.shields.io/badge/Models-CC_BY_4.0-996622?style=flat-square)](docs/assets.md)

**[▶ 在线体验（免安装）](https://goodnighttt335.github.io/industrial-digital-twin-library/)** · <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="docs/guide.md">开发指南</a> · <a href="docs/roadmap.md">路线图</a> · <a href="CONTRIBUTING.md">参与贡献</a>

</div>

一包废纸经过哪些设备才变成箱板纸卷？计量及标准化单元的碟片分离机内部如何分流？在浏览器里跟随物料走过整条产线，或者停在一台设备前，旋转、拆解、切换昼夜主题、逐件查看真实机构作用。

<table>
<tr>
<td width="50%" valign="top"><a href="assets/readme/theme-day.jpg"><img width="100%" src="assets/readme/theme-day.jpg" alt="日间主题 · 阿尔卑斯冷瓷"/></a><br/><br/>
<b>01　日间模式 · 阿尔卑斯冷瓷</b><br/>
冷瓷底色 × 普鲁士蓝描边高亮，爆炸拆解同步展开真实部件语义与观察要点。</td>
<td width="50%" valign="top"><a href="assets/readme/theme-night.jpg"><img width="100%" src="assets/readme/theme-night.jpg" alt="夜间主题 · 黑曜香槟金"/></a><br/><br/>
<b>02　夜间模式 · 黑曜香槟金</b><br/>
一键实时联动 3D 阴影、主光与香槟金轮廓描边，弱光环境下久看不刺眼。</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="assets/readme/paper.jpg"><img width="100%" src="assets/readme/paper.jpg" alt="再生箱板纸生产线"/></a><br/><br/>
<b>03　工艺漫游 · 再生箱板纸</b><br/>
从碎浆、筛选到压榨、卷取，逐站查看投入、产出与分流。</td>
<td width="50%" valign="top"><a href="assets/readme/reactor.jpg"><img width="100%" src="assets/readme/reactor.jpg" alt="R-201"/></a><br/><br/>
<b>04　部件拆解 · 搅拌反应釜</b><br/>
分离电机、机械密封和釜体，点击标签查看部件作用与装配位置。</td>
</tr>
</table>

## 快速体验

- **直接在线打开**：[https://goodnighttt335.github.io/industrial-digital-twin-library/](https://goodnighttt335.github.io/industrial-digital-twin-library/)（仓库公开并启用 GitHub Pages 后即可免安装访问）
- **本地运行**：需要 Node.js 24、Python 3.10+ 和支持 WebGL 2 的浏览器。

```sh
npm ci
npm run build:all
python -m http.server 4727 --bind 127.0.0.1 --directory web
```

启动后，选择一个起点

| 页面 | 试一试 |
| --- | --- |
| [行业工艺](http://127.0.0.1:4727/) | 选择行业，按产品查找工艺路线。 |
| [造纸生产线](http://127.0.0.1:4727/library.html#22a/map/1) | 播放三维产线，对照工序台账追踪物料。 |
| [14A-01 · 计量及标准化单元](http://127.0.0.1:4727/equipment.html#machine/14a-01) | 点击「爆炸拆解」，点击任意语义标签并切换昼夜主题。 |
| [R-201 · 搅拌反应釜](http://127.0.0.1:4727/equipment.html#machine/r-201) | 点击「爆炸拆解」，选中机械密封，再试「独立观察」。 |
| [E-204 · 管壳式换热器](http://127.0.0.1:4727/exchanger/index.html) | 拖动分离滑块，体验管束与封头拆解。 |

> 工位数量按工艺节点统计，部分工位共用机构模型。动画用于教学，不连接现场设备，不能作为工程设计或操作依据。

## 目录结构

| 目录 | 说明 |
| --- | --- |
| `src/` | 前端与三维引擎源码：`pages/`、`components/`、`controllers/`（全量 TS）、`domain/`、`engine/`、`stores/`、`three/` |
| `src/three/` | 原生 Three.js 程序化建模与仿真源码（`twin/`、`chem/`、`exchanger/`、`refinery/`、`stack/`、`shared/`） |
| `web/` | 零后端预构建静态站点（含共享 `env/` 环境贴图，保留既有 URL 与深链） |
| `assets/` | 源资产：`readme/`（展示配图与动图） |
| `tools/` | 开发预览服务器、图鉴索引与提交校验脚本 |
| `tests/` | Vitest 单元测试与 Playwright 端到端回归 |
| `docs/` | [开发指南](docs/guide.md)、[前端架构](docs/architecture.md)、[资产署名](docs/assets.md) 与 [路线图](docs/roadmap.md) |

## 一起完善这座设备库

熟悉某道工序？欢迎带上工位编号、结构说明和可公开的参考资料，按[贡献指南](CONTRIBUTING.md)提交。

原创代码 [MIT](LICENSE) · 原创模型与预览图 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [第三方资产与署名](docs/assets.md)

---

<div align="center">

**[良夜数字孪生展馆](https://goodnighttt335.github.io/digital-twin-showcase/)**　·　[Digital Twin Pro Skill](https://github.com/goodnighttt335/digital-twin-pro-skill)

</div>
