import {create,verify,modes,faults,defaults,terminals,names,closed} from './core.js'
import {stacker} from '../stacker.js'
import {parts,phases} from '../station-sim.js'
import {inspection} from './inspection.js'
import {markers} from './markers.js'
import {enhance} from './finish.js'
export function mount({track}){
 let animationHandle=0
 const lifetime=new AbortController()

const $=id=>document.getElementById(id),$$=q=>[...document.querySelectorAll(q)],num=i=>String(i).padStart(2,'0')
const plc=create(),{s}=plc
const tabs=['工艺原理','机械结构','电气设计','PLC 编程','三维仿真','故障诊断']
const urls=['process','parts','electric','plc','motion','fault']
let tab=0,part=-1,bit=2,clear=false,focus='all',open=0,spread=0,split=false,speed=1,lesson='',feedback='',answer='',draft=defaults.slice()
const viewer=stacker($('mount'),selectPart,enhance,inspection)
const annotate=markers(viewer,parts)
let held=false,only=false,labels=true
function focusChannel(index){
 const dots=viewer.parts3[11].children.filter(o=>o.material?.isMeshBasicMaterial&&!o.material.map)
 dots.forEach((m,i)=>m.scale.setScalar(i===index?1.85:1))
 const mod=viewer.parts3[11].children.filter(o=>o.material?.isMeshStandardMaterial)
 mod.forEach((m,i)=>m.scale.x=(i>>1)===(index>>2)?1.035:1)
 viewer.controls.dispatchEvent({type:'change'})
}
$('loading').remove()
$('tabs').innerHTML=tabs.map((x,i)=>`<button data-tab="${i}"><span>${num(i+1)}</span>${x}</button>`).join('')
$('track').innerHTML=modes.map(x=>`<div><i></i>${x}</div>`).join('')
$('sheets').innerHTML='<i></i>'.repeat(4)
const btn=(op,t,cl='')=>`<button class="${cl}" data-op="${op}">${t}</button>`
const line=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`
const title=(label,tag)=>`<div class="head"><h2>${label}</h2><small>${tag}</small></div>`
const modelName=k=>parts[k][0]
const inputFor=p=>[p.d<0?0:1,2,3,4,5][p.phase]
const node=(index,p)=>terminals[index][0]+' '+terminals[index][1]+' · '+Number(p.code[index])
function signalChain(p){
 const input=inputFor(p),out=16+p.phase
 $('sense').textContent=node(input,p)
 $('sense').className=p.code[input]?'enabled':''
 $('network').textContent='NW '+num(p.phase+1)+' · '+(p.done?'结束':s.alarm?'冻结':p.shots[p.phase]?'导通':'断开')
 $('network').className=s.alarm?'bad':p.shots[p.phase]?'enabled':''
 $('output').textContent=node(out,p)
 $('output').className=p.code[out]?'enabled':''
}
function electricalMap(p){
 const i=inputFor(p),o=16+p.phase
 const sig=p.code[i],cmd=p.code[o]
 return `<svg viewBox="0 0 440 132" class="diagram" role="img" aria-label="当前工序反馈与执行路径">
 <g fill="none" stroke="currentColor" stroke-width="1.4">
 <path d="M120 33H178M262 33H313M262 100H313M120 100H178" opacity=".35"/>
 <path class="${sig?'current':''}" d="M120 33H178m-7 -5 7 5-7 5 M262 33H313m-7 -5 7 5-7 5"/>
 <path class="${cmd?'current':''}" d="M313 100H262m7 -5-7 5 7 5 M178 100H120m7 -5-7 5 7 5"/>
 <rect x="8" y="10" width="112" height="46" rx="6"/><rect x="8" y="77" width="112" height="46" rx="6"/>
 <rect x="178" y="10" width="84" height="46" rx="6"/><rect x="178" y="77" width="84" height="46" rx="6"/>
 <rect x="313" y="10" width="118" height="113" rx="6"/></g>
 <g text-anchor="middle" fill="currentColor" font-size="13">
 <text x="64" y="29">${terminals[i][1]}</text><text x="64" y="46">${terminals[i][0]} = ${+sig}</text>
 <text x="220" y="38">DI · ${num((i>>2)+1)}</text>
 <text x="372" y="47">逻辑单元</text><text x="372" y="70">NW ${num(p.phase+1)}</text>
 <text x="372" y="93">请求 ${+p.shots[p.phase]}</text>
 <text x="220" y="105">DO · ${num((p.phase>>2)+1)}</text>
 <text x="64" y="96">${modes[p.phase]}</text><text x="64" y="114">${terminals[o][0]} = ${+cmd}</text></g></svg>`
}
function selectPart(k){
 if(k<0){part=-1;only=false;render();return}
 
 if(tab!==1&&tab!==2)show(1)
 part=k
 if(k>=8){focus='cab';open=1}
 else if(focus==='cab')focus='machine'
 if(tab===2&&k<8&&k!==terminals[bit][2]&&!(k===3&&(bit===2||bit===17))){
  const idx=terminals.findIndex(t=>t[2]===k)
  if(idx>=0)bit=idx
  focusChannel(bit)
 }
 render()
}
function show(t){
 $('bench').classList.toggle('structure',t===1)
 const training=t===3||t===5
 $$('.unified nav a').forEach((a,i)=>a.classList.toggle('current',i===(training?2:1)))
 $('back').href='../equipment.html#'+(training?'training':'equipment')+'/38'
 $('back').textContent=training?'‹ 实训目录':'‹ 设备目录'
 tab=t;part=-1;only=held=false;split=false;spread=0;clear=t===4;focus=t===2?'cab':t===0?'all':'machine'
 open=t===2?1:0
 if(t===2)part=11
 focusChannel(t===2?bit:-1)
 track('#'+urls[t])
 $$('#tabs button').forEach((b,i)=>b.classList.toggle('on',i===t))
 $('right').scrollTop=0;render()
}
function currentProgram(){return s.program.map(r=>r.map(b=>b.join(' & ')).join(' | '))}
function render(){
 let html=''
 if(tab===0)html=title('Z 字叠片','电芯装配 · 教学片组')+`
 <p>两侧吸头交替取放负极片与正极片。叠台左右移动，让同一条隔膜折返铺在极片之间。</p>
 <div class="lead" id="guideStep"></div>
 <h3>物料去向　<small>自下而上累积</small></h3>
 <div id="layers"></div>
 <p class="sub">蓝色代表负极，橙色代表正极。教学层组只演示交替堆叠，不含尾卷、封装与检测。</p>
 <div class="row">${btn('processPlay','▶ 跟随工艺','primary')}${btn('part4','查看隔膜导向')}<a href="../library.html#38a/map/2">整条工艺 ↗</a></div>
 <h3>同一停位，两种原因</h3><div class="row">${btn('trylogic','① 程序找错')}${btn('tryfault','② 反馈丢失')}</div>
 <p class="sub">对照横移前的 I03 和 Q02。练习会重开批次，替换当前草稿。</p>`
 if(tab===1)html=title('装配与分离','13 组可选部件')+`
 <div class="lead">${part<0?'点选模型或目录中的部件，观察它在当前工序中的作用。':`<b>${modelName(part)}</b><br>${parts[part][1]}`}</div>
 <div class="row">${btn('spread',split?'复装':'爆炸拆解','primary')}${btn('natural','取消高亮')}${btn('relate','关联信号 →')}</div>
 <h3>设备本体</h3><div class="parts">${parts.map(([t],j)=>(j===8?'</div><h3>独立电柜</h3><div class="parts">':'')+`<button class="${part===j?'on':''}" data-part="${j}">${num(j+1)}　${t}</button>`).join('')}</div>
 <p class="sub">分离方向仅为辨识部件。电柜展示功能分组，型号与尺寸均为示意。</p>`
 if(tab===2)html=title('信号路径','E–01 · 功能图')+`
 <div class="row" style="margin-top:10px">${btn('part9','电源模块')}${btn('part10','逻辑单元')}${btn('part11','I/O')}${btn('part12','端子排')}</div>
 <div id="diagram"></div><div id="path"></div>
 <div class="row">${btn('cab','定位模块')}${btn('field','定位现场部件')}${btn('program','查看程序 →')}</div>
 <h3>虚拟输入　<small>DI 01–04 · 每组四点</small></h3>
 <div class="bits">${terminals.map(([tag,t],i)=>(i===16?'</div><h3>虚拟输出　<small>DO 01–04 · 每组四点</small></h3><div class="bits">':'')+`<button data-bit="${i}" class="bit"><code>${tag}</code>${t}<b></b></button>`).join('')}</div>
 <p class="sub">每列自上而下与柜内指示灯对应。功能点包含派生状态，非物理地址或端子接线表。</p>`
 if(tab===3)html=title('梯形图 · 在线观察','教学 LD　v'+s.version)+`
 <div class="lead" id="logicStatus"></div>
 <div class="row">${btn('apply','应用程序','primary')}${btn('verify','验证草稿')}${btn('bug','载入找错题')}${btn('restore','恢复示例')}</div>
 <div id="message" role="status" class="sub"></div><div id="checks"></div>
 <div class="sub" style="margin-top:9px">每步独立使能　&amp; 串联　| 并联　! 取反</div>
 ${modes.map((t,i)=>`<div class="network"><div class="head"><b>NW ${num(i+1)}　${t}</b><small id="r${i}"></small></div><div id="ld${i}" class="ladder"></div><input aria-label="网络 ${i+1}" data-net="${i}" maxlength="100" spellcheck="false"></div>`).join('')}
 <h3>触点字典</h3><div id="dictionary"></div><p class="sub">仅解释符号布尔式。图中线圈为程序请求，虚拟机构还要满足固定反馈约束。时间为教学扫描时钟。</p>`
 if(tab===4)html=title('运动与信号轨迹','最近 8 秒 · 40 次/秒')+`
 <div id="axes"></div><h3>扫描记录</h3><canvas id="plot" width="820" height="420"></canvas>
 <div class="row">${btn('csv','导出记录 CSV')}${btn('electric','信号对照表')}</div>
 <h3>事件记录</h3><div id="log"></div>`
 if(tab===5)html=title('单故障演练','六种场景')+`<p>选择演练会恢复示例程序并重开批次。等待条件连续 20 次扫描未满足时，冻结机构并记录首发状态。</p>
 <div class="faults">${faults.map(([t,c],i)=>`<button data-fault="${i}"><code>${c}</code>　${t}</button>`).join('')}</div>
 <div class="row" style="margin:12px 0">${btn('challenge','随机盲测','primary')}${btn('recover','清除故障')}${btn('motion','查看轨迹')}</div>
 <div id="diagnosis"></div><div id="quiz"></div><div id="result" role="status"></div>`
 $('panel').innerHTML=html
 if(tab===3){
  $$('[data-net]').forEach((el,i)=>{
   el.value=draft[i];el.onfocus=()=>plc.pause()
   el.oninput=()=>{draft[i]=el.value;$('checks').textContent='';feedback='草稿尚未应用，梯形图仍显示当前程序。';$('message').textContent=feedback}
  })
  $('message').textContent=feedback
 }
 update()
}
function circuit(p){
 const signature=[p.phase,p.d,p.code[inputFor(p)],p.shots[p.phase],p.code[16+p.phase]].join('/')
 if($('diagram').dataset.key!==signature){$('diagram').innerHTML=electricalMap(p);$('diagram').dataset.key=signature}
 const [id,t,k]=terminals[bit],out=bit>=16
 const axis=bit===2||bit===17?(p.d<0?2:3):k
 const path=[[axis,modelName(axis),'现场'],[12,'XT','端子'],[11,(out?'DO ':'DI ')+num(Math.floor((bit%16)/4)+1)+' · '+(bit%4+1),'模块'],[10,'教学 PLC','逻辑']]
 if(out)path.reverse()
 const key=[bit,axis,p.code[bit],part].join('/')
 if($('path').dataset.key!==key){
  $('path').dataset.key=key
  $('path').innerHTML='<div class="ioPath">'+path.map(([n,label,sub])=>`<button data-part="${n}" class="${n===part?'on':''}"><small>${sub}</small>${label}</button>`).join('→')+'</div><div class="lead"><b>'+id+'　'+t+'　'+Number(p.code[bit])+'</b>　'+(p.code[bit]?'有效':'未置位')+'<br>'+(part>=0?parts[part][1]:'点击路径查看对应部件')+'</div>'
 }
 $$('.bit').forEach((el,i)=>{
  el.className='bit'+(i>=16?' out':'')+(p.code[i]?' lit':'')+(bit===i?' sel':'')
  el.lastElementChild.textContent=Number(p.code[i])
 })
}
function ladder(p){
 $('logicStatus').textContent=`扫描 ${s.scan}　·　${p.done?'完成':modes[p.phase]}　·　${s.alarm?'冻结 '+s.alarm.code:s.wait?'等待反馈':p.moving?'执行中':'暂停'}`+(s.alarm?' · 首发时 RUN='+Number(s.alarm.x.RUN):'')
 s.program.forEach((r,i)=>{
  $('r'+i).textContent='输出 '+Number(p.code[16+i])
  const el=$('ld'+i)
  el.parentNode.classList.toggle('active',!p.done&&i===p.phase)
  el.innerHTML='<div class="parallel">'+r.map(row=>'<div class="branch">'+row.map(t=>`<span class="${closed(t,p.contacts)?'hot ':''}${t[0]==='!'?'inv':''}">${t.replace('!','')}</span>`).join('')+'</div>').join('')+'</div><b class="coil '+(p.shots[i]?'hot':'')+'">─(Q0'+i+')─</b>'
 })
 $('dictionary').innerHTML=Object.entries(names).map(([key,label])=>line(key+' · '+label,Number(p.contacts[key]))).join('')
}
function motion(p){
 const range=x=>Math.round(x*100)+'%'
 $('axes').innerHTML=line('叠台 · 左端 → 右端',range((p.table+.41)/.82))+line('负极取片头 · 水平行程',range(p.d<0?(1.14+p.x)/.73:0))+line('正极取片头 · 水平行程',range(p.d>0?(1.14-p.x)/.73:0))+line('虚拟扫描',s.scan+'　/　25 ms')
 const ctx=$('plot').getContext('2d')
 ctx.clearRect(0,0,820,420);ctx.font='22px Consolas, sans-serif'
 ;[2,3,4,5,17,18,19,29].forEach((idx,row)=>{
  const y=46+row*50
  ctx.fillStyle=getComputedStyle($('bench')).color
  ctx.fillText(terminals[idx].join(' ').split(' ').slice(0,2).join(' '),14,y-9)
  ctx.strokeStyle=getComputedStyle($('bench')).getPropertyValue(idx<16?'--blue':'--orange')
  ctx.lineWidth=3;ctx.beginPath()
  s.trace.forEach(({bits},j)=>{const x=194+j*1.92;if(j)ctx.lineTo(x,y-Number(s.trace[j-1].bits[idx])*28);ctx.lineTo(x,y-Number(bits[idx])*28)})
  ctx.stroke()
 })
 $('log').innerHTML=s.log.slice(0,18).map(([n,t,label])=>line('#'+n+'　'+(t/40).toFixed(2)+' s',label)).join('')
}
function diagnostic(p){
 const a=s.alarm
 $$('[data-fault]').forEach((b,i)=>b.classList.toggle('on',s.fault===i&&lesson!=='blind'))
 $('diagnosis').innerHTML=a?`<div class="lead"><b>冻结 · NW ${num(a.k+1)}　扫描 #${a.scan}</b><br>${modes[a.k]}　${lesson==='blind'?'请根据反馈定位':a.code}</div>`+['FEED','VAC','UP','AT','LAND'].map(x=>line(x+' · '+names[x],Number(a.x[x]))).join(''):`<div class="lead">${s.fault<0?'可选指定故障或随机盲测。':lesson==='blind'?'盲测进行中，请观察停在哪一步。':faults[s.fault][3]+' · '+faults[s.fault][0]}　${s.wait?('等待 '+s.wait+'/20'):''}</div>`
 if(a&&$('quiz').childElementCount===0){
  $('quiz').innerHTML=a.code.startsWith('L')?btn('program','程序请求未成立 · 检查梯形图'):`<h3>哪个条件最先阻止了动作？</h3><div class="row"><select id="cause" aria-label="判断原因">${faults.map(([t],i)=>`<option value="${i}">${t}</option>`).join('')}</select>${btn('judge','核对判断')}</div>`
 }
 if(!a&&$('quiz').childElementCount)$('quiz').innerHTML=''
 $('result').textContent=answer
}
function update(){
 const p=plc.read()
 signalChain(p)
 const label=s.alarm?'故障冻结':p.done?'批次完成':s.wait?'等待反馈':s.run?'运行中':'已暂停'
 $('flag').textContent=label;$('flag').className=s.alarm?'bad':''
 $('play').textContent=p.done?'↻ 重播':s.run?'Ⅱ 暂停':'▶ 运行'
 $('play').disabled=!!s.alarm
 $('step').disabled=$('scan').disabled=!!s.alarm||p.done
 $('timer').textContent=(s.tick/40).toFixed(2)+' / 24 s'
 $('turn').textContent='第 '+(p.i+1)+' 轮 · '+(p.d<0?'负极':'正极')+'　'+p.count+'/4'
 $('status').textContent=s.alarm?(lesson==='blind'?'盲测 · 查看诊断':s.alarm.code+' · '+(s.alarm.code.startsWith('L')?'检查程序':'查看故障诊断')):p.done?'四片交接完成':modes[p.phase]+'　'+(p.contacts.VAC?'持片确认':p.hold?'无反馈':'空头')
 $('caption').textContent=part<0?'拖动旋转 · 滚轮缩放 · 点选部件':modelName(part)
 $('glass').textContent=clear?'显示外罩':'隐藏外罩';$('glass').hidden=focus==='cab'
 $('split').textContent=split?'复装':'爆炸拆解'
 $('unpick').hidden=$('isolate').hidden=part<0
 $('isolate').textContent=only?'返回总成':'独立观察'
 $('explodeTools').hidden=!split&&spread===0
 $('labels').textContent=labels?'隐藏标注':'显示标注'
 $('hold').textContent=held?'继续':split?'暂停拆解':'暂停复装'
 $('hold').disabled=only||split&&spread===1
 document.querySelector('[data-view="all"]').disabled=split||spread>0
 $('bench').classList.toggle('unfolded',split||spread>0)
 $('glass').hidden=focus==='cab'||split||spread>0
 $('caption').hidden=part>=0||split||spread>0
 $('scan').disabled=$('scan').disabled||spread>0
 if(only)$('flag').textContent='独立观察'
 else if(spread>0||split)$('flag').textContent=held?'已暂停':split?(spread===1?'已展开':'拆解中'):'复装中'
 $$('#track div').forEach((el,i)=>{el.className=i===p.phase&&!p.done?'here':'';el.firstChild.style.width=(i<p.phase?100:i===p.phase?p.progress*100:0)+'%'})
 $$('#sheets i').forEach((el,i)=>el.classList.toggle('hit',i<p.count))
 $$('[data-view]').forEach(b=>b.classList.toggle('on',focus===b.dataset.view))
 if(tab===0){
  $('guideStep').textContent=p.done?'本批结束。四片已交接，可切换到机械结构查看各部件。':(p.phase===0?'叠台换位铺膜。本轮吸头下降，对侧等待。':phases[p.phase][1])
  $('layers').innerHTML=p.sheets.slice().reverse().map(({j,host})=>`<div class="layer ${j<p.count?'done':''}"><code>${num(j+1)}</code><b>${j%2?'正极片 B':'负极片 A'}</b><span>${host==='feed'?'料仓':host==='head'?(p.contacts.VAC?'吸头持片':'反馈未知'):j<p.count?'已叠放':'等待确认'}</span></div>`).join('')
 }else if(tab===2)circuit(p)
 else if(tab===3)ladder(p)
 else if(tab===4)motion(p)
 else if(tab===5)diagnostic(p)
}
function reset(){only=held=false;plc.reset();lesson=answer='';split=false;part=-1}
function begin(){only=held=split=false;plc.start()}
function setFault(i,blind){
 reset();plc.apply(defaults);draft=defaults.slice();feedback='';lesson=blind?'blind':'case'
 plc.inject(i);focus='machine';clear=true;begin();render()
}
function program(op){
 try{
  if(op==='bug'){reset();draft=defaults.slice();draft[2]='RUN & VAC & !UP'}
  if(op==='restore')draft=defaults.slice()
  plc.apply(draft)
  draft=currentProgram()
  feedback=op==='bug'?'找错题 · 观察 NW 03 的 UP 触点。修正后应用，再点运行。':'程序 v'+s.version+' 已应用。点运行验证。'
  if(op==='bug')begin()
  render()
 }catch(e){feedback=e.message+'。原程序保留。';$('message').textContent=feedback}
}
function csv(){
 const a=document.createElement('a'),str=['scan,tick,phase,count,'+terminals.map(r=>r[0]).join(','),...s.trace.map(r=>[r.scan,r.tick,r.phase+1,r.count,...r.bits].join(','))].join('\n')
 a.href=URL.createObjectURL(new Blob([str],{type:'text/csv'}));a.download='ST04-signals.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||!$('bench').contains(b))return
 const {tab:t,view,part:k,bit:j,fault,op}=b.dataset
 if(t!=null){show(+t);return}
 if(view){focus=view;open=view==='cab'?1:0;part=-1;only=false;if(tab===1)render()}
 if(k!=null)selectPart(+k)
 if(j!=null){bit=+j;focusChannel(bit);part=11;focus='cab';open=1}
 if(fault!=null){setFault(+fault,false);return}
 switch(op||b.id){
  case 'play':case 'processPlay':if(s.run&&b.id==='play')plc.pause();else{if(s.tick>=960)reset();begin()}break
  case 'step':only=held=split=false;plc.start(true);break
  case 'scan':split=false;plc.start();plc.cycle();plc.pause(true);break
  case 'sense':case 'output':bit=b.id==='sense'?inputFor(plc.read()):16+plc.read().phase;show(2);break
  case 'network':show(3);$('right').scrollTop=Math.max(0,$$('.network')[plc.read().phase].offsetTop-320);break
  case 'reset':reset();render();break
  case 'speed':speed=({1:2,2:4,4:.5,.5:1})[speed];b.textContent=speed+'×';break
  case 'home':viewer.home(focus==='cab'?-.26:.41,focus==='cab'?.135:.29);break
  case 'full':if(document.fullscreenElement)document.exitFullscreen();else $('stage').requestFullscreen();break
  case 'glass':clear=!clear;break
  case 'spread':case 'split':
   plc.pause();held=only=false
   if(tab!==1&&tab!==2&&!split){const prior=focus;show(1);focus=prior;open=focus==='cab'?1:0}
   split=!split
   if(split&&focus==='all')focus='machine'
   render();break
  case 'hold':held=!held;break
  case 'labels':labels=!labels;break
  case 'isolate':plc.pause();only=!only;break
  case 'natural':case 'unpick':only=false;part=-1;render();break
  case 'relate':bit=Math.max(0,terminals.findIndex(t=>t[2]===part));show(2);break
  case 'part4':selectPart(4);break
  case 'part9':case 'part10':case 'part11':case 'part12':selectPart(+op.slice(4));break
  case 'cab':part=11;focus='cab';open=1;break
  case 'field':part=bit===2||bit===17?(plc.read().d<0?2:3):terminals[bit][2];focus='machine';clear=true;break
  case 'verify':{
   plc.pause()
   try{
    const results=verify(draft)
    $('checks').innerHTML='<details open><summary>独立回放 · '+results.filter(r=>r.pass).length+' / 7 通过</summary>'+results.map(r=>line(r.name,'<span class="'+(r.pass?'hot':'bad')+'">'+r.reason+'</span>')).join('')+'<small>逐次对比虚拟动作请求。故障应在指定阶段冻结。结果仅覆盖七个样例。</small></details>'
   }catch(e){$('checks').textContent=e.message}
   break
  }
  case 'apply':case 'bug':case 'restore':program(op);break
  case 'motion':show(4);break
  case 'program':show(3);break
  case 'electric':show(2);break
  case 'csv':csv();break
  case 'trylogic':show(3);program('bug');break
  case 'tryfault':show(5);setFault(3,false);break
  case 'challenge':setFault(Math.floor(Math.random()*faults.length),true);break
  case 'recover':if(s.alarm?.code.startsWith('L')){show(3);break}plc.recover();answer='故障已清除。点运行，从当前教学阶段继续。';lesson='';break
  case 'judge':answer=+$('cause').value===s.alarm.f?'判断正确。'+faults[s.alarm.f][4]:'再看看本轮极性和这一阶段需要的反馈。';break
 }
 update()
},{signal:lifetime.signal})
$('distance').oninput=e=>{plc.pause();only=false;held=true;spread=+e.target.value/1000;if(spread===1){split=true;held=false;render()}else if(!spread){split=true;render()}update()}
$('angle').onchange=e=>{
 const view={front:[0,0],side:[Math.PI/2,0],iso:[Math.PI/4,.28]}[e.target.value]
 if(view)viewer.home(...view)
 e.target.value=''
}
if(!document.fullscreenEnabled)$('full').hidden=true
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'退出全屏':'全屏',{signal:lifetime.signal})
function route(){
 const hash=location.hash.slice(1)
 if(hash==='explode'||hash==='cabinet'||/^part\/([0-9]|1[0-2])$/.test(hash)){
  plc.pause();show(1)
  split=!hash.startsWith('part/')
  selectPart(split?(hash==='cabinet'?11:2):Number(hash.slice(5)))
  track('#'+hash)
 }else if(urls.includes(hash))show(urls.indexOf(hash))
 else if(hash==='challenge'){show(5);setFault(3,false)}
 else if(hash==='edit'){show(3);program('bug')}
 else {show(0);if(hash==='run')begin()}
}

route()
let last=performance.now(),acc=0,ui=0
function loop(now){
 const delta=Math.min(160,now-last);last=now
 if(!held&&!only)spread=Math.min(1,Math.max(0,spread+(split?1:-1)*delta/2100))
 $('distance').value=Math.round(spread*1000)
 $('percentage').textContent=Math.round(spread*100)+'%'
 if(s.run&&spread===0){
  acc+=delta*speed
  while(acc>=25&&s.run){plc.cycle();acc-=25}
 }else acc=0
 const p=plc.read()
 viewer.draw(p,{focus,open,k:part,clear,e:spread,only:only&&part>=0,now})
 annotate(focus,part,spread,only,labels)
 if(now-ui>=85){
  update();ui=now

 }
 animationHandle=requestAnimationFrame(loop)
}
animationHandle=requestAnimationFrame(loop)

 return {refresh:route,dispose(){
  cancelAnimationFrame(animationHandle)
  lifetime.abort()
  viewer.dispose()
 }}
}
