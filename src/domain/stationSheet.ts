import type { StationView } from './catalog'
import type { StationCell, PartMarkers } from '../engine/types'

export type StationReference = [string, string]

const escape = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')

// The SVG and WebGL capture share exactly the same view box, also in print.
function diagram(markers?: PartMarkers) {
  if (!markers?.pins.length) return ''
  const { width, height, pins } = markers
  const r = Math.min(width < 620 ? 16 : 20, height / 34)
  const items = pins.map(({ n, x, y, row, right }) => {
    if (![n,x,y,row].every(Number.isFinite)) return ''
    const edge = right ? width - r * 1.6 : r * 1.6
    return `<path d="M${edge} ${row} H${(edge+x)/2} L${x} ${y}" stroke="#345a80" stroke-width="2" fill="none"/>
<circle cx="${x}" cy="${y}" r="5" stroke="white"/>
<circle cx="${edge}" cy="${row}" r="${r}"/>
<text x="${edge}" y="${row+r*.35}" fill="white" text-anchor="middle" font-size="${r*1.1}" font-weight="bold">${n}</text>`
  })
  return `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" fill="#173d6b">${items.join('')}</svg>`
}

export function stationSheet(
  station: StationView,
  cell: StationCell,
  frame: string,
  references: StationReference[],
  expanded: boolean,
  markers?: PartMarkers,
) {
  const s = station
  const parts = cell.parts ?? []
  const site = 'https://goodnighttt335.github.io/industrial-digital-twin-library/'
  const repo = 'https://github.com/goodnighttt335/industrial-digital-twin-library'
  const rows = [
    ['上游', s.previousTitle || '原料接收'], ['投入', s.input], ['补充投入', s.extra],
    ['产出', s.output], ['分流与暂存', s.side], ['下游', s.nextTitle || '本路线终点'],
  ]
  const facts = rows.map(([name, value]) =>
    name && value ? '<dt>'+name+'</dt><dd>'+escape(value)+'</dd>' : '').join('')
  const sections = parts.map(({ name, desc, look }, index) => {
    // Process and handoff data have a single place on this sheet.
    const focus = look?.split('工序「')[0].trim()
    return '<article><h3>'+String(index+1).padStart(2,'0')+'　'+escape(name)+'</h3><p>'+
      escape(desc)+'</p>'+(focus && !focus.startsWith('在本工位执行') ?
        '<p class="look">'+escape(focus)+'</p>' : '')+'</article>'
  }).join('')
  const links = references.filter(([, url]) => /^https?:\/\//.test(url))
    .map(([name,url])=>'<a href="'+escape(url)+'">'+escape(name)+'</a>').join(' · ')
  const photo = /^data:image\/(webp|png);base64,[a-z0-9+/=]+$/i.test(frame)
    ? '<div class="photo"><img alt="当前工位三维视角" src="'+frame+'">'+diagram(markers)+'</div>' : ''
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(s.title)} · 工位讲解单</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#172c44;background:#eff3f7;font:15px/1.7 system-ui,"Microsoft YaHei",sans-serif}
main{max-width:940px;margin:24px auto;padding:4%;background:white;border-top:6px solid #173d6b}
header,footer,nav{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
header,small,footer{font-size:13px;color:#49627a}
h1{margin:18px 0 2px;line-height:1.3}h2,h3,p{margin:6px 0}h2{font-size:20px;margin-top:18px}
h3{font-size:16px}a{color:#185087}figure{margin:16px 0;display:grid;grid-template-columns:58% 1fr;align-items:center;gap:3%}
.photo{position:relative}.photo svg{position:absolute;inset:0;width:100%;height:100%}img{display:block;width:100%;height:295px;object-fit:contain;background:#edf2f7;border-radius:12px}
dt{color:#61798e}dd{margin:0;font-weight:600}dl{display:grid;grid-template-columns:5.5em 1fr;gap:8px}
aside{border-left:3px solid #158779;padding:10px 18px;background:#edf8f6}
section{columns:2;column-gap:26px}article{break-inside:avoid;padding:9px 0;border-top:1px solid #d8e1ea}
.look{color:#106c62}footer,nav{border-top:1px solid #cbd8e2;margin-top:16px;padding-top:12px}
@media screen and (max-width:620px){main{margin:0}section{columns:1}figure{display:block}}
@page{size:A4;margin:13mm}
@media print{main{padding:0;margin:0}body{font-size:10pt;background:white}header,footer,small{font-size:9pt}
img{height:58mm}h1{font-size:19pt}h2{break-after:avoid}h3{font-size:11pt}aside,footer{break-inside:avoid}}
</style><main>
<header><strong>良夜工业　 /　 工位讲解单</strong><span>${escape(s.key.toUpperCase())}　·　${cell.quality==='fine'?'精细':'流畅'}　·　${expanded?'拆解视图':'工作视图'}</span></header>
<h1>${escape(s.title)}</h1><div>${escape(s.route)}　/　${escape(s.step)}</div>
<figure>${photo}<dl>${facts}</dl></figure>
<aside><strong>观察与核对</strong><p>${escape(s.observation || '比较投入与产出的形态变化。')}</p>${cell.note?'<p>'+escape(cell.note)+'</p>':''}</aside>
${sections?'<h2>部件与作用</h2><section>'+sections+'</section>':''}
<nav><a href="${site}equipment.html#machine/${encodeURIComponent(s.key)}">打开三维工位</a><a href="${site}${escape(s.href)}">查看完整工艺</a></nav>
${links?'<p><small>工艺资料　'+links+'</small></p>':''}
<footer><span>教学示意，尺寸和动作不能作为设计、操作或检验依据。</span>
<span>原创模型与截图 © <a href="${repo}">良夜工业</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span></footer>
</main></html>`
}
