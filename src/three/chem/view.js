import {riverSurface} from './river.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import hdr from '../../../assets/env/empty_warehouse_01_1k.hdr'
import {assembly,names,codes} from './source/assembly'
import {overview,guides} from './source/partsGuide'
import {operation} from './source/operation'
import {reflux,secondary} from './source/balance'
import {outline} from './outline'
export function mount({track}){
 let animationHandle=0
 const lifetime=new AbortController()

const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a)
const ids=['reactor','tower','heat','reflux','water','park']
names.push('智慧化工园区');codes.push('SITE')
overview.push('从园区尺度观察罐区、工艺装置与配套设施。下方展台可切换到单机剖面和独立回路。')
const titles=['动力如何传到桨叶','气液如何逐层接触','两股流体如何换热','冷凝液去了哪里','污泥为什么要回流','从园区到设备']
const categories=['反应 · 混合','分离 · 传质','换热 · 传热','分离 · 回路','公用工程 · 水处理','总览 · 厂区布局']
const hints=['点选三层桨叶，沿着轴向上找机械密封。','展开后对比塔盘的开口方向，观察下降液流。','拖动拆解进度，观察铜管和折流板一起离开壳体。','算例单位为 kmol/h。回流量不重复计入外部进料。','算例单位为 m³/h。回流量改变二沉池进水量，外部进出量保持平衡。','园区是布局快照，各展台独立演示原理，不代表同一条连续产线。']
const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.04,3000),r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1
$('mount').append(r.domElement)
const controls=new OrbitControls(cam,r.domElement)
controls.enableDamping=true;controls.dampingFactor=.13;controls.autoRotateSpeed=1.2
const data=new HDRLoader().parse(hdr.buffer),env=new T.DataTexture(data.data,data.width,data.height,T.RGBAFormat,data.type)
env.mapping=T.EquirectangularReflectionMapping;env.flipY=true;env.colorSpace=T.LinearSRGBColorSpace;env.needsUpdate=true
scene.environment=env;scene.environmentIntensity=.93;scene.environmentRotation.y=.64
const light=new T.DirectionalLight(0xffeed8,2.25),rim=new T.DirectionalLight(0x9ccfff,2.6)
light.position.set(6,9,7);rim.position.set(-5,4,-6)
scene.add(light,rim,new T.HemisphereLight(0xe8f4ff,0xaabcd3,1.05))
const zones=[
  ["酯化装置", 0, 0, 74, "两路进料 · 反应与分离", "R201"],
  ["原料罐区", -127, 7, 118, "立式储罐 · 供料管廊", "A01"],
  ["精制装置", 90, -93, 126, "塔群 · 换热平台", "B02"],
  ["公用工程", -118, -106, 130, "冷却塔 · 蒸汽供应", "U01"],
  ["水处理站", -133, 102, 102, "沉淀池 · 生化池", "W01"],
  ["仓储物流", 144, 18, 113, "库房 · 货车月台", "L01"],
  ["管理中心", -10, 99, 118, "中控楼 · 园区入口", "C01"],
  ["江运码头", 86, 178, 124, "岸桥 · 集装箱泊位", "D01"],
  ["跨江通道", 235, 262, 202, "斜拉桥 · 两岸公路", "S01"],]
let zone=-1,flight=null
const pins=zones.map(([name,x,z],j)=>{
 const btn=document.createElement('button')
 btn.textContent=name;btn.className='zonePin';btn.hidden=true
 btn.onclick=()=>{syncTour(false);parkView(j)}
 $('stage').append(btn);return btn
})
const zoneLink=document.createElement('button')
zoneLink.id='zoneLink';zoneLink.hidden=true;$('note').append(zoneLink)
const cache=[],groups=[],overlay=outline(scene,cam,r,groups)
let a,id=-1,demo,selected=-1,solo=false,q=0,target=0,drag=false,t=0,ratio=1.5,returned=50,playing=true,rate=1,tour=false,elapsed=0,stamp=0
const box=new T.Box3(),center=V(),size=V(),ray=new T.Raycaster()
function parkView(j,snap=false){
 zone=j
 const [,x,z,d]=zones[j]||['',0,12,520]
 const goal=V(x,[8,6,16,13,3,5,6,10,12][j]??6,z)
 const link=[0,-1,1,-1,4,-1,-1,-1,-1][j]??-1
 zoneLink.hidden=link<0
 zoneLink.textContent='查看'+names[link]+'原理 →'
 zoneLink.onclick=()=>{syncTour(false);open(link)}
 const radius=d*(j<0?1.18:1.58)*Math.max(1,1.22/cam.aspect)
 const dir=({diag:V(1,.85,1),iso:V(.43,.69,.78),front:V(0,.23,1),side:V(1,.23,0),top:V(0,1,.001)})[$('angle').value]
 const pos=dir.normalize().multiplyScalar(radius).add(goal)
 if(j===3||j===7||j===8)pos.set(...({3:[-225,111,-5],7:[28,92,341],8:[53,121,385]})[j])
 if(snap){controls.target.copy(goal);cam.position.copy(pos);flight=null}
 else flight={x:cam.position.clone(),y:controls.target.clone(),pos,goal,t:0}
 controls.minDistance=12;controls.maxDistance=1650;controls.maxPolarAngle=1.48;controls.update()
 $('detail').textContent=j<0?'观察提示':zones[j][0]
 $('copy').textContent=j<0?hints[5]:zones[j][4]+'。拖动环绕，滚轮缩放。'
 $('clear').hidden=j<0;$('clear').textContent='返回全园'
 for(const b of $('parts').children)b.classList.toggle('on',+b.dataset.k===j)
}
function bounds(){
 box.setFromObject(solo?a.parts[selected].g:a.root)
 box.getCenter(center);box.getSize(size)
}
function frame(reset=false){
 if(!a)return
 if(id===5)return parkView(zone,true)
 bounds()
 const dir=cam.position.clone().sub(controls.target).normalize()
 if(reset){
  const v={front:[0,0,1],side:[1,0,0],top:[0,1,.001],diag:[1,.5,1],iso:[[.54,.24,1],[.47,.24,1],[-.55,.35,1],[.37,.29,1],[.7,.8,1],[.85,.7,1]][id]}
  dir.set(...v[$('angle').value]).normalize()
 }
 const side=$('angle').value==='side',top=$('angle').value==='top',iso=['iso','diag'].includes($('angle').value)
 const w=side?size.z:size.x+(iso?size.z*.31:0),h=top?size.z:size.y+(iso?size.z*(id>=4?.54:.16):0)
 const d=Math.max(w/cam.aspect,h,.1)*(cam.aspect<.9?3.04:2.43)+(top?size.y:side?size.x:size.z)*.4
 controls.target.copy(center);cam.position.copy(center).addScaledVector(dir,d)
 controls.minDistance=d*.1;controls.maxDistance=d*4;cam.far=Math.max(3000,d*6);cam.updateProjectionMatrix();controls.update()
}
const sizeObserver=new ResizeObserver(()=>{
 const w=$('mount').clientWidth,h=$('mount').clientHeight
 r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();frame()
});sizeObserver.observe($('mount'))
function showNote(){
 const p=a.parts[selected]
 $('clear').hidden=!p;$('solo').hidden=!p;$('solo').textContent=solo?'返回总成':'独立观察'
 $('detail').textContent=p?p.name:'观察提示'
 $('copy').textContent=p?guides[p.name]?.join(' ')||p.desc:hints[id]
 for(const b of $('parts').children)b.classList.toggle('on',+b.dataset.k===selected)
 for(const o of a.root.children)o.visible=!solo||o===p?.g
 $('legend').hidden=solo; $('range').disabled=solo
 const flow=scene.getObjectByName('教学流向');if(flow)flow.visible=!solo
}
function choose(k){
 const old=solo;solo=false;selected=k;showNote();if(old)frame()
}
function balance(){
 $('balance').innerHTML=''
 if(id!==3&&id!==4)return
 const dist=id===3
 $('balance').innerHTML='<label for="ratio">'+(dist?'回流比':'回流水量')+'<b id="amount"></b></label><input id="ratio" type="range"><div id="values"></div>'
 const el=$('ratio')
 Object.assign(el,dist?{min:.1,max:4,step:.1,value:ratio}:{min:0,max:100,step:1,value:returned})
 el.oninput=()=>{
  if(dist){
   ratio=+el.value;const x=reflux(ratio)
   $('amount').textContent=ratio.toFixed(1)
   $('values').innerHTML='进料 100　→　塔顶 40　+　塔底 60<br>冷凝 '+Math.round(x.condensed)+'　/　回流 '+Math.round(x.returned)
  }else{
   returned=+el.value;const x=secondary(returned)
   $('amount').textContent=returned+' m³/h'
   $('values').innerHTML='进水 100　→　出水 98　+　排泥 2<br>二沉池进水 '+x.clarifier+'　/　回流 '+returned
  }
 };el.oninput()
}
function syncTour(on){
 tour=on;elapsed=0;$('tour').textContent=on?'Ⅱ　停止巡览':'▶　自动巡览'
 controls.autoRotate=on;$('auto').classList.toggle('on',on)
}
function build(i){
 const m=assembly(i)
 m.parts.forEach(({g},k)=>g.userData.idx=k)
 return m
}
async function open(i){
 const ticket=++stamp
 $('stage').classList.toggle('park',i===5)
 zoneLink.hidden=true;pins.forEach(p=>p.hidden=true)
 $('range').disabled=false
 document.querySelector('aside').scrollTop=0
 $('legend').hidden=false
 flight=null;zone=-1;controls.maxPolarAngle=Math.PI;controls.autoRotate=tour;$('auto').classList.toggle('on',tour);$('clear').textContent='取消选择';$('loading').hidden=false;
 demo?.dispose();demo=null
 if(a)scene.remove(a.root)
 a=null;id=i;elapsed=q=target=t=0;selected=-1;solo=drag=false;playing=true;rate=1
 $('loading').hidden=false;$('loading').textContent='载入三维总成…'
 $('angle').value='iso';$('name').textContent=names[i];$('code').textContent=codes[i]
 document.title=names[i]+' · 化工专题';$('category').textContent=categories[i];$('topic').textContent=titles[i];$('summary').textContent=overview[i]
 $('split').hidden=i>=3;$('parts').replaceChildren();$('transport').replaceChildren();$('legend').replaceChildren()
 $('label').hidden=$('note').hidden=true;$('clear').hidden=true
 $('sectionTitle').textContent=i===5?'园区漫游':'部件索引'
 balance()
 for(const [j,b] of [...$('list').children].entries()){
  b.classList.toggle('on',j===i)
  if(j===i)$('list').scrollLeft=b.offsetLeft-$('list').firstChild.offsetLeft-10
 }
 track('#'+ids[i])
 $('mount').dataset.ready='';scene.environmentIntensity=i===5?.35:.93;r.toneMappingExposure=i===5?.71:1.05;light.intensity=i===5?2.65:2.25;rim.intensity=i===5?.24:2.6
 if(i===5&&!cache[i]){
  try{
   const g=await new GLTFLoader().loadAsync('plant.glb')
   g.scene.traverse(m=>{
    if(!m.isMesh)return
    // Exclude the nine exported zone overlays and grid plane without glTF materials.
    const meshIndex=g.parser.associations.get(m)?.meshes
    if(meshIndex>=201&&meshIndex<=228&&g.parser.json.meshes[meshIndex].primitives.every(p=>p.material==null)){m.visible=false;return}
    m.castShadow=m.name!=='江面';m.receiveShadow=true
   })
   const water=riverSurface(g.scene.getObjectByName('江面'))
   cache[i]={root:g.scene,parts:[],update:water||(()=>{})}
  }catch{if(ticket===stamp)$('loading').textContent='园区载入失败，请从本地服务打开';return}
 }
 if(ticket!==stamp)return
 a=cache[i]??=build(i);scene.add(a.root)
 const park=i===5;cam.near=park?1:.04;cam.updateProjectionMatrix()
 r.shadowMap.enabled=park;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=park
 light.position.set(...(park?[250,440,170]:[6,9,7]))
 light.castShadow=park
 if(park){
  r.shadowMap.type=T.PCFSoftShadowMap
  light.shadow.mapSize.set(2048,2048)
  light.shadow.bias=-.00023;light.shadow.normalBias=.22
  Object.assign(light.shadow.camera,{left:-345,right:345,bottom:-345,top:345,near:10,far:1100})
  light.shadow.camera.updateProjectionMatrix()
 }
 $('mount').dataset.ready=ids[i]
 groups.splice(0,groups.length,...a.parts.map(p=>p.g))
 if(i<3)demo=operation(i,a,scene,$('legend'),$('transport'))
 else if(i<5){
  $('transport').innerHTML='<button id="play">Ⅱ 暂停演示</button><button id="speed">1×</button>'
  $('play').onclick=()=>{$('play').textContent=(playing=!playing)?'Ⅱ 暂停演示':'▶ 运行动画'}
  $('speed').onclick=()=>{$('speed').textContent=(rate=rate===1?.5:rate===.5?2:1)+'×'}
  $('legend').textContent=i===3?'塔顶冷凝　 /　 回流与采出':'曝气　 /　 沉降与污泥回流'
 }
 const rows=i===5?zones.map(([name,x,z,d,desc,code])=>({name,desc:code})):a.parts
 rows.forEach(({name,desc},j)=>{
  const b=document.createElement('button');b.dataset.k=j;b.innerHTML='<i>0'+(j+1)+'</i>'+name+'<span>'+desc+'</span>'
  b.onclick=()=>i===5?parkView(j):choose(selected===j?-1:j)
  $('parts').append(b)
 })
 $('note').hidden=false;showNote();a.update(0,0,ratio,returned);frame(true)
 $('loading').hidden=true
}
ids.forEach((slug,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img alt="" src="'+slug+'.webp"><div><small>'+codes[i]+'</small>'+names[i]+'</div>'
 b.onclick=()=>{syncTour(false);open(i);window.scrollTo(0,0)}
 $('list').append(b)
})
$('clear').onclick=()=>id===5?parkView(-1):choose(-1)
$('solo').onclick=()=>{solo=!solo;showNote();frame()}
$('home').onclick=()=>{$('angle').value='iso';zone=-1;frame(true)}
$('angle').onchange=()=>{controls.autoRotate=false;$('auto').classList.remove('on');frame(true)}
$('auto').onclick=()=>{$('auto').classList.toggle('on',controls.autoRotate=!controls.autoRotate)}
$('tour').onclick=()=>{syncTour(!tour);if(tour)open(id)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen()
$('full').hidden=!document.fullscreenEnabled
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'退出全屏':'全屏',{signal:lifetime.signal})
$('expand').onclick=()=>{if(solo)choose(-1);target=target?0:1}
$('range').oninput=e=>{if(solo)choose(-1);target=q=+e.target.value/1000;drag=true}
for(const el of [$('bar'),$('stage').querySelector('.tools'),$('parts'),$('balance'),$('note'),r.domElement])el.addEventListener('pointerdown',()=>{if(tour)syncTour(false);flight=null})
let start
r.domElement.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
r.domElement.addEventListener('pointerup',e=>{
 if(!start||!a||id===5||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
 const rect=r.domElement.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-rect.x)/rect.width-1,y:1-2*(e.clientY-rect.y)/rect.height},cam)
 const hit=ray.intersectObjects(groups.filter(g=>g.visible),true)[0]
 let g=hit?.object;while(g&&g.userData.idx===undefined)g=g.parent
 if(!solo)choose(g?.userData.idx??-1)
})
const route=()=>{syncTour(location.hash==='#tour');open(Math.max(0,ids.indexOf(location.hash.slice(1))))}
route()
let last=performance.now()
function loop(now){
 animationHandle=requestAnimationFrame(loop)
 const dt=Math.min(.12,(now-last)/1000);last=now
 if(!a)return
 if(tour){
  elapsed+=dt
  if(id<3)target=elapsed>2.1&&elapsed<7?1:0
  if(id===5&&elapsed>3&&zone<0)parkView(0)
  if(elapsed>10){open((id+1)%6);return}
 }
 if(playing)t+=dt*rate
 const old=q
 q+=Math.sign(target-q)*Math.min(Math.abs(target-q),dt*.49)
 const u=q*q*(3-2*q)
 a.update(t,u,ratio,returned)
 // Travel in functional groups. Tube bundle and baffle plates share one displacement.
 if(id<3){
  const order=[[0,.12,.23,.36,.29,.1],[0,.14,.3,.3,.3,.04],[0,.03,0,.28,.28]][id]
  a.parts.forEach(({g,d},k)=>{
   const v=T.MathUtils.smoothstep(q,order[k],Math.min(1,.72+order[k]))
   g.position.addScaledVector(d,v-u)
  })
 }
 demo?.update(dt,u)
 if(solo)for(const o of a.root.children)o.visible=o===groups[selected]
 if(old!==q||drag){frame();drag=false}
 $('range').value=Math.round(q*1000);$('pct').value=Math.round(q*100)+'%'
 $('expand').textContent=target?'复装':'拆解'
 if(flight){
  const f=flight
  f.t=Math.min(1,f.t+dt*.68)
  const u=f.t*f.t*(3-2*f.t)
  cam.position.lerpVectors(f.x,f.pos,u);controls.target.lerpVectors(f.y,f.goal,u)
  if(f.t===1)flight=null
 }
 controls.update(dt);r.render(scene,cam)
 if(id===5){
  const w=$('mount').clientWidth,h=$('mount').clientHeight,placed=[]
  pins.forEach((btn,j)=>{
   btn.hidden=true
   if(zone>=0||flight||w<570&&![0,2,4].includes(j))return
   const [,x,z]=zones[j],v=V(x,[19,16,32,24,4,8,10,21,20][j],z).project(cam)
   const u=(1+v.x)*w/2,y=(1-v.y)*h/2
   if(v.z>1||u<52||u>w-52||y<130||y>h-86||placed.some(([a,b])=>Math.abs(a-u)<101&&Math.abs(b-y)<44))return
   placed.push([u,y]);btn.style.left=u+'px';btn.style.top=y+'px';btn.hidden=false
  })
 }
 const tag=$('label');tag.hidden=solo||selected<0
 if(!tag.hidden){
  overlay(selected)
  const p=a.parts[selected],v=(id<3?p.p.clone().add(p.g.position):p.p.clone()).project(cam)
  tag.textContent=p.name;tag.style.left=Math.max(60,Math.min($('mount').clientWidth-60,(1+v.x)*.5*$('mount').clientWidth))+'px'
  tag.style.top=Math.max(110,Math.min($('mount').clientHeight-95,(1-v.y)*.5*$('mount').clientHeight-15))+'px'
 }
}
animationHandle=requestAnimationFrame(loop)

 return {refresh:route,dispose(){
  cancelAnimationFrame(animationHandle)
  lifetime.abort()
  sizeObserver.disconnect();controls.dispose();r.dispose();r.domElement.remove()
 }}
}
