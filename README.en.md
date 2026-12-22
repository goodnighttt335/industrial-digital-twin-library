<div align="center">

<img src="assets/readme/assembly.gif" width="100%" alt="Liangye Industrial · Digital Twin Library · E-204"/>

### Follow the material flow. Explore the machinery inside.

[![Three.js](https://img.shields.io/badge/Three.js-r180-183954?style=flat-square&logo=threedotjs)](src/three/package.json) [![WebGL 2](https://img.shields.io/badge/Browser-WebGL_2-14776F?style=flat-square)](docs/guide.md) [![Code MIT](https://img.shields.io/badge/Code-MIT-34639B?style=flat-square)](LICENSE) [![Assets CC BY](https://img.shields.io/badge/Models-CC_BY_4.0-996622?style=flat-square)](docs/assets.md)

<a href="README.md">简体中文</a> · <b>English</b> · <a href="docs/guide.md">Developer guide</a> · <a href="docs/roadmap.md">Roadmap</a> · <a href="CONTRIBUTING.md">Contribute</a>

</div>

How does a bale of recovered paper become a roll of linerboard? How does a reactor motor drive three impellers? Explore 66 routes across 31 manufacturing divisions and inspect 312 stations in a Chinese-language 3D workspace.

<table>
<tr>
<td width="50%" valign="top"><a href="assets/readme/paper.jpg"><img width="100%" src="assets/readme/paper.jpg" alt="Recycled linerboard line"/></a><br/><br/>
<b>01　Process tour · Recycled linerboard</b><br/>
Trace pulp, sheet and roll through five stations. Inspect inputs and side streams.</td>
<td width="50%" valign="top"><a href="assets/readme/reactor.jpg"><img width="100%" src="assets/readme/reactor.jpg" alt="R-201"/></a><br/><br/>
<b>02　Exploded view · Stirred reactor</b><br/>
Separate the motor, seal and vessel. Select a label to study the assembly.</td>
</tr>
</table>

## Run locally

Run from the repository root with Python 3.10+ and a WebGL 2 browser. The site is prebuilt.

```sh
python -m http.server 4727 --bind 127.0.0.1 --directory web
```

After starting the server, choose a starting point

| Local link | Try this |
| --- | --- |
| [Industry library](http://127.0.0.1:4727/) | Choose an industry and find a product. |
| [Paper line](http://127.0.0.1:4727/library.html#22a/map/1) | Play the line and compare the station records. |
| [R-201 · Stirred reactor](http://127.0.0.1:4727/equipment.html#machine/r-201) | Select 爆炸拆解, then 机械密封 and 独立观察. |
| [E-204 · Heat exchanger](http://127.0.0.1:4727/exchanger/index.html) | Drag the separation slider to reproduce the banner animation. |

> Station counts refer to process steps. Some share mechanisms. Educational animations are disconnected from plant equipment and must not guide design or operation.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/` | App and 3D source: `pages/`, `components/`, `controllers/` (100% TypeScript), `domain/`, `engine/`, `stores/`, `three/` |
| `src/three/` | Native Three.js procedural modeling and simulation (`twin/`, `chem/`, `exchanger/`, `refinery/`, `stack/`) |
| `web/` | Prebuilt static site root (preserves all historical deep links) |
| `assets/` | Source assets: `env/` (HDR environment map) and `readme/` (showcase media) |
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
