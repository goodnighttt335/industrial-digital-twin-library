<div align="center">

<img src="assets/readme/day-night-demo.gif" width="100%" alt="Liangye Industrial · Digital Twin Library · Day/Night themes and semantic exploded view"/>

### Follow the material flow. Explore the machinery inside.

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-183a6e?style=flat-square&logo=github)](https://goodnighttt335.github.io/industrial-digital-twin-library/) [![Three.js](https://img.shields.io/badge/Three.js-r180-183954?style=flat-square&logo=threedotjs)](src/three/package.json) [![WebGL 2](https://img.shields.io/badge/Browser-WebGL_2-14776F?style=flat-square)](docs/guide.md) [![Code MIT](https://img.shields.io/badge/Code-MIT-34639B?style=flat-square)](LICENSE) [![Assets CC BY](https://img.shields.io/badge/Models-CC_BY_4.0-996622?style=flat-square)](docs/assets.md)

**[▶ Live Demo](https://goodnighttt335.github.io/industrial-digital-twin-library/)** · <a href="README.md">简体中文</a> · <b>English</b> · <a href="docs/guide.md">Developer guide</a> · <a href="docs/roadmap.md">Roadmap</a> · <a href="CONTRIBUTING.md">Contribute</a>

</div>

How does a bale of recovered paper become a roll of linerboard? How does a milk standardization unit split cream from skim milk? Explore 66 routes across 31 manufacturing divisions and inspect 312 stations in a Chinese-language 3D workspace with real-time day/night lighting and semantic exploded views.

<table>
<tr>
<td width="50%" valign="top"><a href="assets/readme/theme-day.jpg"><img width="100%" src="assets/readme/theme-day.jpg" alt="Day mode · Alpine Porcelain"/></a><br/><br/>
<b>01　Day mode · Alpine Porcelain</b><br/>
Crisp porcelain surface with Prussian blue silhouette highlights and semantic component notes.</td>
<td width="50%" valign="top"><a href="assets/readme/theme-night.jpg"><img width="100%" src="assets/readme/theme-night.jpg" alt="Night mode · Obsidian Champagne Gold"/></a><br/><br/>
<b>02　Night mode · Obsidian Champagne Gold</b><br/>
Live-synced 3D shadows, key light intensity and champagne-gold callout outlines.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="assets/readme/paper.jpg"><img width="100%" src="assets/readme/paper.jpg" alt="Recycled linerboard line"/></a><br/><br/>
<b>03　Process tour · Recycled linerboard</b><br/>
Trace pulp, sheet and roll through five stations. Inspect inputs and side streams.</td>
<td width="50%" valign="top"><a href="assets/readme/reactor.jpg"><img width="100%" src="assets/readme/reactor.jpg" alt="R-201"/></a><br/><br/>
<b>04　Exploded view · Stirred reactor</b><br/>
Separate the motor, seal and vessel. Select a label to study the assembly.</td>
</tr>
</table>

## Try it

- **Online demo**: [https://goodnighttt335.github.io/industrial-digital-twin-library/](https://goodnighttt335.github.io/industrial-digital-twin-library/) (live after making the repo public and enabling GitHub Pages)
- **Run locally**: Requires Node.js 24, Python 3.10+ and a WebGL 2 browser.

```sh
npm ci
npm run build:all
python -m http.server 4727 --bind 127.0.0.1 --directory web
```

| Local link | Try this |
| --- | --- |
| [Industry library](http://127.0.0.1:4727/) | Choose an industry and find a product. |
| [Paper line](http://127.0.0.1:4727/library.html#22a/map/1) | Play the line and compare the station records. |
| [14A-01 · Standardization unit](http://127.0.0.1:4727/equipment.html#machine/14a-01) | Click 爆炸拆解, pick a semantic callout, and toggle day/night mode. |
| [R-201 · Stirred reactor](http://127.0.0.1:4727/equipment.html#machine/r-201) | Select 爆炸拆解, then 机械密封 and 独立观察. |
| [E-204 · Heat exchanger](http://127.0.0.1:4727/exchanger/index.html) | Drag the separation slider to inspect the tube bundle and heads. |

> Station counts refer to process steps. Some share mechanisms. Educational animations are disconnected from plant equipment and must not guide design or operation.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/` | App and 3D source: `pages/`, `components/`, `controllers/` (100% TypeScript), `domain/`, `engine/`, `stores/`, `three/` |
| `src/three/` | Native Three.js procedural modeling and simulation (`twin/`, `chem/`, `exchanger/`, `refinery/`, `stack/`, `shared/`) |
| `web/` | Prebuilt static site root (includes shared `env/` HDR map, preserves deep links) |
| `assets/` | Source assets: `readme/` (showcase media) |
| `tools/` | Dev server, preview atlas indexer, and commit-message validator |
| `tests/` | Vitest unit tests and Playwright end-to-end checks |
| `docs/` | [Development guide](docs/guide.md), [architecture](docs/architecture.md), [asset terms](docs/assets.md), and [roadmap](docs/roadmap.md) |

## Contribute

Know a process well? Include the station ID, a description and public references in your [contribution](CONTRIBUTING.md).

Original code [MIT](LICENSE) · Original models and images [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Third-party notices](docs/assets.md)

---

<div align="center">

**[Digital Twin Showcase](https://goodnighttt335.github.io/digital-twin-showcase/)**　·　[Digital Twin Pro Skill](https://github.com/goodnighttt335/digital-twin-pro-skill)

</div>
