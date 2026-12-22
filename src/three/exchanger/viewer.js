import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import hdr from '../../../assets/env/empty_warehouse_01_1k.hdr'
import {assembly,info,points} from './model.js'
export function mount({track}){
 let animationHandle=0
 const lifetime=new AbortController()

const $=k=>document.getElementById(k),host=$('view')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.025,150),R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
host.replaceChildren(R.domElement);R.setPixelRatio(Math.min(1.75,devicePixelRatio))
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.84
const data=new HDRLoader().parse(hdr.buffer)
const env=new T.DataTexture(data.data,data.width,data.height,T.RGBAFormat,data.type)
env.mapping=T.EquirectangularReflectionMapping;env.flipY=true;env.colorSpace=T.LinearSRGBColorSpace;env.needsUpdate=true
scene.environment=env;scene.environmentIntensity=1.02;scene.environmentRotation.y=.65
const lamp=(c,x,y,z,i)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);return l}
const sun=lamp(0xffe0b9,-4,9,4,2.07)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.003;sun.shadow.bias=-.00008
Object.assign(sun.shadow.camera,{left:-7,right:7,top:5,bottom:-5,near:.1,far:25});sun.shadow.camera.updateProjectionMatrix()
lamp(0xd1ebff,1,4,-3,2.94);lamp(0xd3e3fc,3,1,5,.73)
const ground=new T.Mesh(new T.PlaneGeometry(60,40),new T.ShadowMaterial({color:0x03080d,opacity:.42}))
ground.rotation.x=-Math.PI/2;ground.position.y=-1.633;ground.receiveShadow=true;scene.add(ground)
const shadow=document.createElement('canvas');shadow.width=shadow.height=256
const ctx=shadow.getContext('2d'),gradient=ctx.createRadialGradient(128,128,4,128,128,128)
gradient.addColorStop(0,'#020508f0');gradient.addColorStop(.38,'#03070b9a');gradient.addColorStop(1,'#03060800')
ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256)
const sm=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false})
const contacts=[]
for(const x of [-1.53,1.53,0]){
 const c=new T.Mesh(new T.PlaneGeometry(x?2.67:13,x?3.7:4.9),sm)
 c.rotation.x=-Math.PI/2;c.position.set(x,-1.63,0);scene.add(c);contacts.push(c)
}
const model=assembly(),{parts,root}=model;scene.add(root)
let natural=false,selected=-1,solo=false,cut=true,spread=0,anim=null,dirty=true,hidden=new Set()
const ctrl=new OrbitControls(cam,R.domElement)
ctrl.maxDistance=45;ctrl.minDistance=.4;ctrl.maxPolarAngle=Math.PI*.97
ctrl.addEventListener('change',()=>dirty=true)
const mask=new T.WebGLRenderTarget(1,1),on=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),off=new T.MeshBasicMaterial({color:0,side:T.DoubleSide})
const overlay=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const outline=new T.ShaderMaterial({uniforms:{mask:{value:mask.texture},stepUV:{value:new T.Vector2()}},transparent:true,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D mask;uniform vec2 stepUV;
 void main(){
 float m=texture2D(mask,v).r,lo=m,hi=m;
 for(int i=0;i<12;i++){float a=float(i)*.5235988;float q=texture2D(mask,v+vec2(cos(a),sin(a))*stepUV).r;lo=min(lo,q);hi=max(hi,q);}
 float edge=smoothstep(.1,.65,hi-lo);
 gl_FragColor=vec4(mix(vec3(1.,.016,.41),vec3(1.,.12,.53),edge),max(.31*m,edge));
 }`})
overlay.add(new T.Mesh(new T.PlaneGeometry(2,2),outline))
const save=new Map()
function draw(){
 if(!dirty)return
 R.render(scene,cam)
 if(selected>=0&&!solo&&!natural){
  parts.forEach((p,i)=>p.traverseVisible(o=>{if(o.isMesh){save.set(o,o.material);o.material=i===selected?on:off}}))
  R.setRenderTarget(mask);R.render(root,cam);R.setRenderTarget(null)
  save.forEach((m,o)=>o.material=m);save.clear()
  R.autoClear=false;R.render(overlay,ortho);R.autoClear=true
 }
 dirty=false
}
let focused=false,autoHidden=false,view='iso'
function camera(mode){
 focused=false;view=mode;ctrl.target.set(mode==='iso'?-.47-spread*.15:0,-.12,0)
 const d=Math.max(9.5+spread*1.85,(19.65+spread*5.6)/cam.aspect)
 const v={iso:[-.58,.39,1],front:[0,.00001,1],end:[-1,.00001,0],angle:[-1,.56,1]}[mode]
 cam.position.set(...v).normalize().multiplyScalar(mode==='end'?Math.max(7.85,6.3/cam.aspect):d).add(ctrl.target)
 ctrl.update();dirty=true
}
function resize(){
 const w=host.clientWidth,h=host.clientHeight
 cam.aspect=w/h;cam.updateProjectionMatrix();R.setSize(w,h,false)
 const size=R.getDrawingBufferSize(new T.Vector2());mask.setSize(size.x,size.y)
 outline.uniforms.stepUV.value.set(2.35/w,2.35/h)
 if(focused)$('focus').click();else camera(view)
}
const eye='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12 Q12 -3 22 12 Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
$('list').innerHTML=info.map(([name,num],i)=>`<div class="item"><button data-id="${i}"><code>${num}</code>${name}</button><button class="eye" data-hide="${i}" title="隐藏或显示${name}">${eye}</button></div>`).join('')
function update(){
 model.pose(cut,spread)
 parts.forEach((g,i)=>{
  g.visible=solo?i===selected:!hidden.has(i)
  const el=$('list').children[i]
  el.classList.toggle('sel',i===selected);el.classList.toggle('off',!g.visible)
  el.firstElementChild.setAttribute('aria-pressed',i===selected)
 })
 contacts.forEach((o,i)=>o.visible=!solo&&(i===2||parts[7].visible))
 ground.visible=!solo
 const a=info[selected]||['总成概览','00',points.length+' 根换热管　/　6 块折流板','点击模型或目录定位部件。洋红色表示已选中，点空白处取消。选择内部件会自动打开剖视窗。']
 $('title').textContent=a[0];$('kind').textContent=a[2];$('note').textContent=a[3]
 $('tag').hidden=selected<0;$('tag').textContent=a[1]+'　'+a[0]+(solo?'　/　单独显示':'')
 $('cut').classList.toggle('on',cut);$('closed').classList.toggle('on',!cut)
 $('natural').disabled=solo||selected<0;$('focus').disabled=$('alone').disabled=selected<0
 $('alone').textContent=solo?'回到总成':'单独显示'
 $('percent').textContent=Math.round(spread*100)+'%';$('spread').value=Math.round(spread*100)
 $('auto').textContent=anim?'Ⅱ 暂停':spread>.5?'◁ 复装':'▷ 分解'
 R.shadowMap.needsUpdate=true;dirty=true
}
function select(i){
 if(natural)$('natural').onclick()
 if(focused){camera('iso');focused=false}
 if(selected===2&&i!==2&&autoHidden){hidden.delete(1);hidden.delete(5);autoHidden=false}
 if(i<0)solo=false
 
 selected=i;hidden.delete(i)
 if([3,4].includes(i))cut=true
 
 if(i===6&&cam.position.y<0)camera('iso')
 update()
}
$('natural').onclick=()=>{
 natural=!natural;dirty=true;$('natural').classList.toggle('on',natural);$('natural').textContent=natural?'恢复高亮':'查看原色'
}
function clear(){
 if(natural){natural=false;$('natural').classList.remove('on');$('natural').textContent='查看原色'}
 if(focused){focused=false;camera('iso')}
 selected=-1;solo=false;autoHidden=false;hidden.clear();update()
}
$('list').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if('id'in b.dataset){const i=+b.dataset.id;select(selected===i?-1:i)}
 else{
  const i=+b.dataset.hide;solo=false
  if(hidden.has(i))hidden.delete(i);else hidden.add(i)
  if(selected===i)selected=-1
  update()
 }
}
$('cut').onclick=()=>{cut=true;update()}
$('closed').onclick=()=>{cut=false;clear()}
$('clear').onclick=clear
$('reset').onclick=()=>{focused=false;ctrl.autoRotate=false;$('spin').classList.remove('on');anim=null;cut=true;spread=0;clear();camera('iso')}
$('front').onclick=()=>camera('front')
$('end').onclick=()=>camera('end')
$('spin').onclick=()=>{$('spin').classList.toggle('on',ctrl.autoRotate=!ctrl.autoRotate)}
$('alone').onclick=()=>{solo=!solo;update();camera('iso')}
$('focus').onclick=()=>{
 if(selected===2){
  autoHidden=true;hidden.add(1);hidden.add(5);update()
 }
 focused=true
 const targets=[[-1,0,.78],[ -3.35-spread,0,0],[-2.83,0,0],[-1,.11,.58],[.35,.14,.54],[-2.85-spread*1.63,.21,.86],[-2.294,1.18,0],[-1.53,-1.1,.3],[-2.29,.04,.93]]
 ctrl.target.set(...targets[selected])
 cam.position.set(selected===2?-1:-.48,.34,selected===2?.26:1).normalize().multiplyScalar([5.6,5.65,5.86,4.1,4.1,2.72,3.4,4.1,1.9][selected]/Math.min(cam.aspect,1)).add(ctrl.target)
 ctrl.update();dirty=true
}
$('spread').oninput=()=>{anim=null;spread=+$('spread').value/100;camera(view);update()}
$('auto').onclick=()=>{
 if(anim)anim=null
 else anim={from:spread,to:spread>.5?0:1,start:performance.now()}
 update()
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('shot').onclick=()=>{
 dirty=true;draw()
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=R.domElement.width;c.height=R.domElement.height
 g.fillStyle='#2a353d';g.fillRect(0,0,c.width,c.height);g.drawImage(R.domElement,0,0)
 const a=document.createElement('a');a.download='E-204-'+(info[selected]?.[0]||'总成')+'.png';a.href=c.toDataURL();a.click()
}
let down
const ray=new T.Raycaster()
host.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
host.addEventListener('pointerup',e=>{
 if(!down||e.button!==0||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
 const a=host.getBoundingClientRect()
 ray.setFromCamera({x:(e.clientX-a.left)*2/a.width-1,y:1-(e.clientY-a.top)*2/a.height},cam)
 const hits=[];root.traverseVisible(o=>{if(o.isMesh)hits.push(o)})
 let obj=ray.intersectObjects(hits,false)[0]?.object
 while(obj&&obj.userData.id===undefined)obj=obj.parent
 select(obj?.userData.id??-1)
})
window.addEventListener('keydown',e=>{if(e.key==='Escape')clear()},{signal:lifetime.signal})
function loop(ms){
 if(anim){
  const k=Math.min(1,(ms-anim.start)/1400)
  spread=anim.from+(anim.to-anim.from)*(.5-.5*Math.cos(Math.PI*k))
  camera(view);if(k>=1)anim=null
  update()
 }
 if(ctrl.autoRotate)ctrl.update()
 draw();animationHandle=requestAnimationFrame(loop)
}
resize();update()
const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(host)
function jumpTo(){
 $('reset').click()
 if(location.hash==='#bundle')select(3)
if(location.hash==='#split'){spread=1;camera('iso');update()}
if(location.hash==='#plate'){select(2);$('focus').click()}
if(location.hash==='#front')camera('front')
if(location.hash==='#end')camera('end')
if(location.hash==='#angle')camera('angle')
if(location.hash==='#exterior'){cut=false;update()}
}
jumpTo()
animationHandle=requestAnimationFrame(loop)

$('glb').onclick=async()=>{
 const btn=$('glb')
 if(anim){anim=null;update()}
 btn.disabled=true;btn.textContent='生成中…'
 try{
  const result=new T.Scene(),mats=new Map()
  result.name='E-204';result.userData.usage='Illustrative assembly, not for manufacture'
  root.updateWorldMatrix(true,true)
  for(const part of parts){
   if(!part.visible)continue
   const g=new T.Group();g.name=part.name;result.add(g)
   part.traverseVisible(o=>{
    if(!o.isMesh)return
    if(!mats.has(o.material)){
     const mat=o.material.clone()
     mat.bumpMap=mat.roughnessMap=null
     mats.set(o.material,mat)
    }
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
     const matrix=new T.Matrix4()
     if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
     const m=new T.Mesh(o.geometry,mats.get(o.material))
     m.applyMatrix4(o.matrixWorld.clone().multiply(matrix));g.add(m)
    }
   })
  }
  if(!result.children.length){btn.textContent='请先显示部件';return}
  const data=await new GLTFExporter().parseAsync(result,{binary:true,maxTextureSize:1024})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
  link.download='E-204-'+(cut?'cutaway':'assembly')+'.glb'
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }catch(e){console.error(e);btn.textContent='导出失败'}
 finally{btn.disabled=false;setTimeout(()=>btn.textContent='导出 GLB',1600)}
}

 return {refresh:jumpTo,dispose(){
  cancelAnimationFrame(animationHandle)
  lifetime.abort()
  sizeObserver.disconnect();ctrl.dispose();R.dispose();R.domElement.remove()
 }}
}
