<div align="center">

<img src="assets/readme/assembly.gif" width="100%" alt="良夜工业 · 工业数字孪生库 · E-204"/>

### 沿着产线看工艺，拆开设备看原理

[![Three.js](https://img.shields.io/badge/Three.js-r180-183954?style=flat-square&logo=threedotjs)](src/three/package.json) [![WebGL 2](https://img.shields.io/badge/Browser-WebGL_2-14776F?style=flat-square)](docs/guide.md) [![Code MIT](https://img.shields.io/badge/Code-MIT-34639B?style=flat-square)](LICENSE) [![Assets CC BY](https://img.shields.io/badge/Models-CC_BY_4.0-996622?style=flat-square)](docs/assets.md)

<b>简体中文</b> · <a href="README.en.md">English</a> · <a href="docs/guide.md">开发指南</a> · <a href="docs/roadmap.md">路线图</a> · <a href="CONTRIBUTING.md">参与贡献</a>

</div>

一包废纸经过哪些设备才变成箱板纸卷？搅拌反应釜的电机怎样带动三层桨叶？在浏览器里跟随物料走过整条产线，或者停在一台设备前，旋转、拆解、逐件观察。

<table>
<tr>
<td width="50%" valign="top"><a href="assets/readme/paper.jpg"><img width="100%" src="assets/readme/paper.jpg" alt="再生箱板纸生产线"/></a><br/><br/>
<b>01　工艺漫游 · 再生箱板纸</b><br/>
从碎浆、筛选到压榨、卷取，逐站查看投入、产出与分流。</td>
<td width="50%" valign="top"><a href="assets/readme/reactor.jpg"><img width="100%" src="assets/readme/reactor.jpg" alt="R-201"/></a><br/><br/>
<b>02　部件拆解 · 搅拌反应釜</b><br/>
分离电机、机械密封和釜体，点击标签查看部件作用与装配位置。</td>
</tr>
</table>

## 本地体验

在仓库根目录运行以下命令。只需 Python 3.10+ 和支持 WebGL 2 的浏览器，网页已预构建。

```sh
python -m http.server 4727 --bind 127.0.0.1 --directory web
```

启动后，选择一个起点

| 打开本地页面 | 试一试 |
| --- | --- |
| [行业工艺](http://127.0.0.1:4727/) | 选择行业，按产品查找工艺路线。 |
| [造纸生产线](http://127.0.0.1:4727/library.html#22a/map/1) | 播放三维产线，对照工序台账追踪物料。 |
| [R-201 · 搅拌反应釜](http://127.0.0.1:4727/equipment.html#machine/r-201) | 点击「爆炸拆解」，选中机械密封，再试「独立观察」。 |
| [E-204 · 管壳式换热器](http://127.0.0.1:4727/exchanger/index.html) | 拖动分离滑块，复现顶部动图中的管束与封头拆解。 |

> 工位数量按工艺节点统计，部分工位共用机构模型。动画用于教学，不连接现场设备，不能作为工程设计或操作依据。

## 一起完善这座设备库

熟悉某道工序？欢迎带上工位编号、结构说明和可公开的参考资料，按[贡献指南](CONTRIBUTING.md)提交。

原创代码 [MIT](LICENSE) · 原创模型与预览图 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [第三方资产与署名](docs/assets.md)

---

<div align="center">

**[良夜数字孪生展馆](https://goodnighttt335.github.io/digital-twin-showcase/)**　·　[Digital Twin Pro Skill](https://github.com/goodnighttt335/digital-twin-pro-skill)

</div>
