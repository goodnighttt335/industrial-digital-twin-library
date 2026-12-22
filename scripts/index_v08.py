from pathlib import Path
from html import escape
import json
p=Path(__file__).resolve().parents[1]
d=p/'model_previews/V08'
data=json.loads((p/'web/process/routes.js').read_text('utf8').split('processBook=')[1])
catalog=[]
for key,route in data['routes'].items():
 for i,row in enumerate(route['steps']):
  plate=f'{key}-{i+1:02d}.webp'
  assert (d/plate).exists()
  catalog.append([key,i+1,route['title'],row[0],row[1],row[2],plate,route['refs']])
page="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>良夜工业 · 三维工位图鉴</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.55 'Microsoft YaHei',sans-serif;background:#edf4fb;color:#172f4c}main{margin:auto;width:min(1460px,96vw)}header,footer{display:flex;gap:12px;align-items:center;padding:20px 0;flex-wrap:wrap}header b{font-size:22px}input,select,a,button{font:inherit;background:white;color:#164467;border:1px solid #cedde9;border-radius:9px;padding:9px 14px;max-width:100%;text-decoration:none}input{flex:1}select{max-width:min(570px,100%)}button,a{cursor:pointer}a:hover,button:hover{color:blue}img{width:100%;border-radius:15px;box-shadow:0 7px 28px #17356518}strong{margin-right:auto}#watch{background:#105ddd;color:white}small{color:#415b74}#refs{display:flex;gap:9px;flex-wrap:wrap;font-size:14px}#refs a{padding:6px 9px}
</style><main><header><b>工位三视图</b><input type="search" placeholder="查工艺、设备或交付物…" id="q"><select id="list"></select></header>
<div id="card"><img id="pic" alt="工位三视图"><footer><button id="back">← 上一台</button><button id="next">下一台 →</button><strong id="num"></strong><a id="watch">进入三维工位 ▶</a></footer><p><small>按键盘左右键切换。工位展示代表性机构，工业资料用于核对路线与用途。模型比例和运转时间为教学设计。</small></p><div id="refs"></div></div><p hidden id="empty">没有匹配项，试试“烘缸”“水力碎浆机”或“白车身”。</p></main>
<script>
const rows=DATA,refs=REFS,$=id=>document.getElementById(id)
let subset=[]
function show(index){
 if(!subset.length)return
 const n=(index+subset.length)%subset.length
 const [key,i,title,stage,machine,out,file,sources]=subset[n]
 $('list').selectedIndex=n;$('pic').src=file;$('num').textContent=(n+1)+' / '+subset.length
 $('watch').href='../../web/library.html#'+key+'/watch/'+i
 $('refs').innerHTML=sources.map(id=>'<a target="_blank" rel="noopener noreferrer" href="'+refs[id][1]+'">'+refs[id][0]+' ↗</a>').join('')
 history.replaceState(null,'','#'+file.slice(0,-5))
}
function filter(){
 subset=rows.filter(row=>row.slice(0,6).join(' ').toLowerCase().includes($('q').value.toLowerCase().trim()))
 $('card').hidden=!subset.length;$('empty').hidden=!!subset.length
 $('list').replaceChildren(...subset.map(row=>new Option(row.slice(0,5).join('　'))))
 show(Math.max(0,subset.findIndex(row=>row[6]===location.hash.slice(1)+'.webp')))
}
$('q').oninput=filter;$('list').onchange=e=>show(e.target.selectedIndex)
$('next').onclick=()=>show($('list').selectedIndex+1);$('back').onclick=()=>show($('list').selectedIndex-1)
document.onkeydown=e=>{if(e.target.matches('input,select'))return;if(e.key==='ArrowRight')$('next').click();if(e.key==='ArrowLeft')$('back').click()}
filter()
</script></html>""".replace('DATA',json.dumps(catalog,ensure_ascii=False)).replace('REFS',json.dumps(data['refs'],ensure_ascii=False))
(d/'index.html').write_bytes(page.replace('“烘缸”','“压榨”').encode())
print(len(catalog),'plates')

