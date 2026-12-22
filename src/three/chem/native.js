import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import hdr from '../../../assets/env/empty_warehouse_01_1k.hdr'
import {assembly,codes} from './source/assembly'
import {overview,guides} from './source/partsGuide'
import {operation} from './source/operation'
import {reflux,secondary} from './source/balance'
import {callouts} from '../twin/callouts'
export {codes}
export function mountUnit(boxRoot,id){
const host=boxRoot.querySelector('.machineStage')
const $=key=>boxRoot.querySelector('[data-ui="'+key+'"]')||boxRoot.querySelector('#'+key)
const V=(...a)=>new T.Vector3(...a)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.04,3000),r=new T.WebGLRenderer({antialias:true,alpha:true})
r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1
host.append(r.domElement)
const controls=new OrbitControls(cam,r.domElement)
controls.enableDamping=true;controls.dampingFactor=.13;controls.autoRotateSpeed=1.2
const data=new HDRLoader().parse(hdr.buffer),env=new T.DataTexture(data.data,data.width,data.height,T.RGBAFormat,data.type)
env.mapping=T.EquirectangularReflectionMapping;env.flipY=true;env.colorSpace=T.LinearSRGBColorSpace;env.needsUpdate=true
scene.environment=env;scene.environmentIntensity=.93;scene.environmentRotation.y=.64
const light=new T.DirectionalLight(0xffeed8,2.25),rim=new T.DirectionalLight(0x9ccfff,2.6)
light.position.set(6,9,7);rim.position.set(-5,4,-6)
scene.add(light,rim,new T.HemisphereLight(0xe8f4ff,0xaabcd3,1.05))
const a=assembly(id),groups=a.parts.map((p,i)=>{p.g.userData.idx=i;return p.g})
// Offsets follow the actual subassemblies in the two system scenes.
const paths={3:[[-1,0,0],[0,1.7,0],[1.8,.55,0],[1.8,-.65,0],[0,-1.35,0],[-2.25,0,0]],4:[[-1.8,0,0],[1.8,0,0],[1.8,2.3,0],[0,0,1.6]]}
if(paths[id])a.parts.forEach(({d},i)=>d.set(...paths[id][i]))
let labels
const box=new T.Box3(),center=V(),size=V(),ray=new T.Raycaster()
let selected=-1,solo=false,q=0,target=0,drag=false,t=0,ratio=1.5,returned=50,playing=true,rate=1,raf
scene.add(a.root)
const demo=id<3?operation(id,a,scene,$('legend'),$('transport')):null
if(demo)$('transport').firstChild.classList.add('motion')
else{
 const play=document.createElement('button'),speed=document.createElement('button')
 play.className='motion';play.textContent='Ⅱ 暂停';speed.textContent='1×'
 play.onclick=()=>{play.textContent=(playing=!playing)?'Ⅱ 暂停':'▶ 播放'}
 speed.onclick=()=>{speed.textContent=(rate=rate===1?.5:rate===.5?2:1)+'×'}
 $('transport').append(play,speed)
}
function bounds(){
 box.setFromObject(solo?a.parts[selected].g:a.root)
 box.getCenter(center);box.getSize(size)
}
const inset=()=>parseFloat(host.closest('.floatView')?.style.getPropertyValue('--inset'))||0
function shift(){
 const w=host.clientWidth,h=host.clientHeight
 if(w&&h)cam.setViewOffset(w,h,inset()/2,0,w,h)
}
host.addEventListener('viewportchange',shift)
function frame(reset=false){
 if(!a)return

 bounds()
 const dir=cam.position.clone().sub(controls.target).normalize()
 if(reset){
  const v={front:[0,0,1],side:[1,0,0],top:[0,1,.001],diag:[1,.5,1],iso:[[.54,.24,1],[.47,.24,1],[-.55,.35,1],[.37,.29,1],[.7,.8,1],[.85,.7,1]][id]}
  dir.set(...v[$('angle').value]).normalize()
 }
 const side=$('angle').value==='side',top=$('angle').value==='top',iso=['iso','diag'].includes($('angle').value)
 const w=side?size.z:size.x+(iso?size.z*.31:0),h=top?size.z:size.y+(iso?size.z*(id>=4?.54:.16):0)
 const aspect=(host.clientWidth-inset())/host.clientHeight
 const d=Math.max(w/aspect,h,.1)*(aspect<.9?3.04:2.43)+(top?size.y:side?size.x:size.z)*.4
 controls.target.copy(center);cam.position.copy(center).addScaledVector(dir,d)
 controls.minDistance=d*.1;controls.maxDistance=d*4;cam.far=Math.max(3000,d*6);cam.updateProjectionMatrix();controls.update()
}
function resize(){
 const w=host.clientWidth,h=host.clientHeight
 if(w&&h){r.setSize(w,h);shift();frame()}
}
const observer=new ResizeObserver(resize);observer.observe(host)
function showNote(){
 const p=a.parts[selected]
 $('clear').hidden=!p;$('solo').hidden=!p;$('solo').textContent=solo?'返回总成':'独立观察'
 $('detail').textContent='工作原理'
 $('copy').textContent=overview[id]
 for(const b of $('parts').children)b.classList.toggle('on',+b.dataset.k===selected)
 for(const o of a.root.children)o.visible=!solo||o===p?.g
 $('legend').hidden=solo; $('range').disabled=solo
 const flow=scene.getObjectByName('教学流向');if(flow)flow.visible=!solo
}
function choose(k){
 const old=solo;solo=false;selected=k;labels?.select(k);showNote();if(old)frame()
}
function balance(){
 $('balance').innerHTML=''
 if(id!==3&&id!==4)return
 const dist=id===3
 $('balance').innerHTML='<label for="ratio">'+(dist?'回流比 · 流量单位 kmol/h':'回流水量 · m³/h')+'<b id="amount"></b></label><input id="ratio" type="range"><div id="values"></div>'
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
a.parts.forEach(({name},i)=>{
 const b=document.createElement('button')
 b.dataset.k=i;b.textContent=name
 b.onclick=()=>choose(selected===i?-1:i)
 $('parts').append(b)
})
$('clear').onclick=()=>choose(-1)
$('solo').onclick=()=>{solo=!solo;showNote();frame()}
boxRoot.querySelector('.resetView').onclick=()=>{$('angle').value='iso';frame(true)}
$('angle').onchange=()=>{controls.autoRotate=false;$('auto').setAttribute('aria-pressed','false');frame(true)}
$('auto').onclick=()=>$('auto').setAttribute('aria-pressed',String(controls.autoRotate=!controls.autoRotate))
boxRoot.querySelector('.exportGLB').onclick=async e=>{
 const btn=e.currentTarget;btn.disabled=true
 try{
  const bin=await new GLTFExporter().parseAsync(a.root.clone(),{binary:true,onlyVisible:true})
  const aLink=document.createElement('a')
  aLink.download=codes[id]+'.glb';aLink.href=URL.createObjectURL(new Blob([bin],{type:'model/gltf-binary'}));aLink.click()
  setTimeout(()=>URL.revokeObjectURL(aLink.href),3000)
 }catch(error){btn.textContent='重试导出';console.error(error)}finally{btn.disabled=false}
}
$('expand').onclick=()=>{if(solo)choose(-1);target=target?0:1}
$('range').oninput=e=>{if(solo)choose(-1);target=q=+e.target.value/1000;drag=true}
labels=callouts(host,r,cam,a.parts.map(({g,name,desc})=>{
 const items=[];g.traverse(o=>{if(o.isMesh)items.push({o})})
 return {name,desc:guides[name]?.[0]||desc,look:guides[name]?.[1],items}
}),()=>{},i=>{if(!solo||i<0)choose(i)})
balance();showNote();a.update(0,0,ratio,returned);resize();frame(true)
let last=performance.now()
function loop(now){
 const dt=Math.min(.12,(now-last)/1000);last=now
 if(playing)t+=dt*rate
 const old=q
 q+=Math.sign(target-q)*Math.min(Math.abs(target-q),dt*.49)
 const u=q*q*(3-2*q)
 a.update(t,u,ratio,returned)
 if(id>=3&&!solo)for(const child of a.root.children)if(!groups.includes(child))child.visible=q<.01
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
 $('range').value=Math.round(q*1000)
 const open=target>0||q>0
 const btn=$('expand'),range=$('range')
 if(btn.getAttribute('aria-pressed')!==String(open)){
  btn.setAttribute('aria-pressed',String(open))
  btn.querySelector('span').textContent=open?'复装':'爆炸拆解'
  range.parentElement.hidden=!open
 }
 range.nextElementSibling.textContent=Math.round(q*100)+'%'
 controls.update(dt);r.render(scene,cam)
 labels?.draw(q)
 raf=requestAnimationFrame(loop)
}
loop(last)
return ()=>{
 host.removeEventListener('viewportchange',shift)
 cancelAnimationFrame(raf);observer.disconnect();controls.dispose();demo?.dispose()
 a.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 labels?.dispose();env.dispose();r.dispose();r.forceContextLoss()
}
}
