import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import hdr from '../../../assets/env/empty_warehouse_01_1k.hdr'

const $=k=>document.getElementById(k),host=$('mount')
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
import {station,data as records} from './plant.js'
import {floor,box,group,V} from './hardware.js'
import {exportStation} from '../twin/export.js'
export function mount({track}){
 let animationHandle=0
 const lifetime=new AbortController()

const rigs=records.map((_,i)=>station(i)),bases=[],pads=[]
const root=group(scene),ctrl=new OrbitControls(cam,R.domElement)
ctrl.minDistance=.5;ctrl.maxDistance=145;ctrl.maxPolarAngle=1.567;ctrl.addEventListener('change',()=>dirty=true)
const tracker=new T.Group()
const beacon=new T.MeshBasicMaterial({color:'#ffad17',toneMapped:false})
const halo=new T.Mesh(new T.TorusGeometry(.166,.036,8,28),beacon)
halo.rotation.y=Math.PI/2;tracker.add(halo)
const arrow=new T.Mesh(new T.ConeGeometry(.193,.36,24),beacon)
arrow.rotation.z=-Math.PI/2;arrow.position.x=.23;tracker.add(arrow)
scene.add(tracker)
const padMat=new T.MeshStandardMaterial({color:0x727b82,roughness:.82,metalness:.21})
const footprint=new T.MeshBasicMaterial({color:'#ff1278',toneMapped:false})
for(let i=0;i<5;i++){
 const r=rigs[i],base=group(root)
 base.add(r.root);bases.push(base)
 box(base,floor,0,-.08,0,6.994,.16,5.66,.033)
 box(base,padMat,0,-.206,0,6.987,.099,5.64,.02)
 const stripe=box(base,footprint,0,-.115,2.834,6.935,.141,.025)
 pads.push(stripe)
 for(let j=-3;j<=3;j++)box(base,padMat,j,0,0,.007,.002,5.632)
 for(let j of [-1,1])box(base,padMat,0,0,j*2.601,6.998,.004,.028)
 for(const {g} of r.parts)g.userData.owner=i
}
ground.position.y=-.264;ground.geometry=new T.PlaneGeometry(160,120)
const shadowPlanes=bases.map(b=>{
 const q=new T.Mesh(new T.PlaneGeometry(12.5,10),sm);q.rotation.x=-Math.PI/2;q.position.set(0,-.261,0);b.add(q);return q
})
let stage=0,selection=-1,solo=false,natural=false,wide=false,cut=true,spread=0,dirty=true,playing=false,clock=0,rate=1,hidden=new Set(),view='iso'
function current(){return rigs[stage]}
function parts(){return current().parts}
function fit(mode='iso'){
 view=mode
 const aspect=cam.aspect,short=aspect<.9,H=wide?7.3:current().height
 const target=V(0,H*.45+(short?.59:0),0)
 const v={iso:wide?[.186,.44,1]:[-.54,.39,1],front:[0,.001,1],side:[1,.001,0],angle:[-1,.5,1]}[mode]
 const distance=wide?Math.max(31,77/aspect):Math.max((H+3.51+spread*1.54)*2.07,(18.3+spread*4.53)/aspect)*(short?1.04:1)
 ctrl.target.copy(target);cam.position.set(...v).normalize().multiplyScalar(distance).add(target)
 ctrl.update();dirty=true
}
function resize(){
 const w=host.clientWidth,h=host.clientHeight
 cam.aspect=w/h;cam.updateProjectionMatrix();R.setSize(w,h,false)
 const s=R.getDrawingBufferSize(V());mask.setSize(s.x,s.y)
 outline.uniforms.stepUV.value.set(2/w,2/h);fit(view)
}
function draw(){
 if(!dirty)return
 R.render(scene,cam)
 if(selection>=0&&!solo&&!natural&&!wide){
  const save=new Map()
  current().parts.forEach(({g},i)=>g.traverseVisible(o=>{if(o.isMesh){save.set(o,o.material);o.material=i===selection?on:off}}))
  R.setRenderTarget(mask);R.render(current().root,cam);R.setRenderTarget(null)
  save.forEach((m,o)=>o.material=m)
  R.autoClear=false;R.render(overlay,ortho);R.autoClear=true
 }
 dirty=false
}
const eye='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12 Q12 -3 22 12 Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
$('steps').innerHTML=records.map(([num,title,code],i)=>`<button data-stage="${i}"><img src="../process/stations/25a-${num}.webp" alt=""><span><small>${num} · ${code}</small><b>${title}</b></span></button>`).join('')
function fill(){
 const [num,title,code,name,input,out,side,note]=records[stage]
 $('name').textContent=wide?'炼油与油品调合':name
 $('code').textContent=wide?'25A　 /　 五站流股追踪':num+'　 /　'+code
 $('io').innerHTML='<small>'+num+'　'+title+'</small><b>'+input+'　→　'+out+'</b><small>'+(stage===4?'补入':'旁路与库存')+'　'+side+'</small>'
 $('lesson').textContent=note
 $('hx').hidden=stage!==3
 $('foot').children[1].hidden=!wide&&stage===0
 $('cat').hidden=!wide&&stage!==2
 $('return').href=$('route').href='../library.html#25a/map/'+(stage+1)
 $('parts').innerHTML=parts().map(({title},i)=>`<div class="part"><button data-id="${i}"><code>0${i+1}</code>${title}</button><button class="eye" data-hide="${i}" aria-label="显示或隐藏${title}">${eye}</button></div>`).join('')
 Array.from($('steps').children).forEach((o,i)=>o.classList.toggle('active',i===stage))
}
function tick(){
 tracker.visible=wide&&!solo
 tracker.position.set(clock*7-17.5,.452,2.013)
 if(playing&&clock>0&&clock<5) $('tag').hidden=true
 $('seek').value=Math.round(clock*600);$('time').textContent=(clock*6).toFixed(1)+' / 30 s'
 rigs.forEach((r,i)=>{if(bases[i].visible)r.tick(Math.max(0,Math.min(1,clock-i)),i===stage&&!spread&&!solo)})
 dirty=true
}
function update(){
 rigs.forEach((r,i)=>{
  bases[i].visible=wide||i===stage
  bases[i].position.x=wide?(i-2)*7:0
  bases[i].children.forEach(o=>{if(o!==r.root)o.visible=!solo})
  pads[i].visible=wide&&i===stage
  r.pose(cut,wide?0:spread)
  r.parts.forEach(({g},j)=>g.visible=wide||(solo?selection===j:!hidden.has(j)))
 })
 ground.visible=!solo
 const extent=wide?24:7.3
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.1,far:92});sun.shadow.camera.updateProjectionMatrix()
 sun.position.set(-15,32,15);R.shadowMap.needsUpdate=true
 Array.from($('parts').children).forEach((el,i)=>{
  el.classList.toggle('selected',selection===i);el.classList.toggle('off',!parts()[i].g.visible)
  el.firstChild.setAttribute('aria-pressed',selection===i)
 })
 $('wide').classList.toggle('on',wide);$('one').classList.toggle('on',!wide);$('cut').classList.toggle('on',cut)
 $('desc').textContent=selection<0?'点选部件查看结构。流股和分离动作用于讲解，不表示工厂布置、真实流量或拆卸顺序。':parts()[selection].desc
 $('tag').hidden=selection<0;$('tag').textContent=parts()[selection]?.title||''
 $('solo').textContent=solo?'返回总成':'单独显示';$('natural').textContent=natural?'恢复高亮':'查看原色'
 $('natural').disabled=selection<0||solo;$('focus').disabled=$('solo').disabled=selection<0
 $('sep').value=spread*100;$('pct').textContent=Math.round(spread*100)+'%'
 $('play').textContent=playing?'Ⅱ 暂停':clock>=5?'↻ 重播':'▶ 播放'
 tick()
}
function clean(){hidden.clear();selection=-1;solo=natural=false;spread=0}
function change(i,overview=false,seek=true){
 const move=overview!==wide||(!wide&&i!==stage)||solo||spread
 wide=overview;stage=i;clean()
 if(seek){playing=false;clock=i+.38}
 track('#'+(wide?'line':'unit')+'/'+(i+1))
 fill();update();if(move||seek)fit()
}
function select(i){
 if(wide)change(stage,false,false)
 playing=false;natural=false
 if(i<0)solo=false
 selection=i;hidden.delete(i)
 if(parts()[i]?.inside)cut=true
 update()
}
function locate(){
 const bounds=new T.Box3().setFromObject(parts()[selection].g)
 const center=bounds.getCenter(V()),size=bounds.getSize(V())
 ctrl.target.copy(center)
 cam.position.set(-.41,.29,1).normalize().multiplyScalar(Math.max(3.4,size.y*1.72,size.x*1.87/cam.aspect,size.z*1.04)).add(center)
 ctrl.update();dirty=true
}
$('parts').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.id!==undefined){const i=+b.dataset.id;select(selection===i?-1:i)}
 else{
  if(wide)change(stage,false,false)
  playing=solo=false
  const i=+b.dataset.hide
  if(hidden.has(i))hidden.delete(i);else hidden.add(i)
  if(i===selection)selection=-1
  update()
 }
}
$('focus').onclick=locate
$('natural').onclick=()=>{natural=!natural;update()}
$('solo').onclick=()=>{solo=!solo;update();if(solo)locate();else fit()}
$('steps').onclick=e=>{const b=e.target.closest('button');if(b)change(+b.dataset.stage)}
$('reset').onclick=()=>{cut=true;clean();fit();update()}
$('clear').onclick=()=>{clean();fit();update()}
$('cut').onclick=()=>{cut=!cut;update()}
$('wide').onclick=()=>change(stage,true,false)
$('one').onclick=()=>change(stage,false,false)
$('sep').oninput=e=>{
 const val=+e.target.value/100
 if(wide)change(stage,false,false)
 playing=false;spread=val;fit();update()
}
function go(t){
 clock=Math.min(5,Math.max(0,t))
 const i=Math.min(4,Math.floor(clock))
 if(i!==stage)change(i,wide,false)
 if(clock===5){playing=false;update()}else tick()
}
$('play').onclick=()=>{
 playing=!playing
 if(playing){clean();if(clock>=5)go(0);fit()}
 update()
}
$('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;$('speed').textContent=rate+'×'}
$('seek').oninput=e=>{playing=false;clean();go(+e.target.value/600);update()}
let down
const ray=new T.Raycaster()
host.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
host.addEventListener('pointerup',e=>{
 if(!down||e.button!==0||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
 const a=host.getBoundingClientRect()
 ray.setFromCamera({x:(e.clientX-a.left)*2/a.width-1,y:1-(e.clientY-a.top)*2/a.height},cam)
 const meshes=[];root.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
 const hits=ray.intersectObjects(meshes,false)
 for(const hit of hits){
  let o=hit.object
  while(o&&o.userData.owner===undefined)o=o.parent
  if(o){if(wide)change(o.userData.owner);else select(o.userData.part);return}
 }
 if(!wide)select(-1)
})
$('glb').onclick=async()=>{
 playing=false;update();const btn=$('glb');btn.disabled=true;btn.textContent='生成中'
 try{
  await exportStation({p:root,f:wide?root:current().root,m:new T.Group()},'25a',wide?'炼油专题':records[stage][3])
 }catch(e){console.error(e);alert('导出失败，请尝试单站导出')}finally{btn.disabled=false;btn.textContent='导出 GLB'}
}
$('save').onclick=()=>{
 dirty=true;draw()
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=R.domElement.width;c.height=R.domElement.height;ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--t-surface');ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(R.domElement,0,0)
 const link=document.createElement('a');link.href=c.toDataURL();link.download='25a-'+(wide?'line':stage+1)+'.png';link.click()
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let last=0
function loop(ms){
 if(playing&&!document.hidden&&last)go(clock+Math.min(.75,(ms-last)/1000)*rate/6)
 last=ms;draw();animationHandle=requestAnimationFrame(loop)
}
function start(){
 const [mode,id]=location.hash.slice(1).split('/')
 const i=Math.min(4,Math.max(0,(Number(id)||1)-1))|0
 change(i,mode==='line'||mode==='run'||(!mode&&innerWidth>710))
 if(mode==='watch'||mode==='run'||mode==='line'){clock=i;playing=mode!=='line';update()}
 if(['front','side','angle'].includes(mode))fit(mode)
}
resize();start();const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(host);animationHandle=requestAnimationFrame(loop)


 return {refresh:start,dispose(){
  cancelAnimationFrame(animationHandle)
  lifetime.abort()
  sizeObserver.disconnect();ctrl.dispose();R.dispose();R.domElement.remove()
 }}
}
