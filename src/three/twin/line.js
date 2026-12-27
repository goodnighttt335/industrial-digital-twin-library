import {contactShadow} from './contact.js'
import {workshopLight} from './workshopLight.js'
import {buildAt} from './precision.js'
import {callouts} from './callouts.js'
import {stationParts} from './partInfo.js'
import {spreadCell} from './spread.js'
import {applySharedEnv} from '../shared/env.js'
import {enablePanAndTouch} from '../shared/controls.js'
import {studio,finish} from './finish.js'
// Generate shared surface pixels only. No renderer, WebGL context or model.
export function prepareSurface(kind){finish(kind)}
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

import {sample} from './materials.js'
import {plan} from './routes.js'
import {V,group,b,ink,safety,steel,white,navy,blue,green,clamp,batch} from './kit.js'

// Keep attachment synchronous once the requested route has finished loading.
// Cache by route so overlapping requests cannot overwrite another route's factories.
const topics = new Map()
const loaders = {
 '14a': () => import('./dairy.js'),
 '16a': () => import('./leaf.js'),
 '22a': () => import('./paper.js'),
 '25a': () => import('../refinery/plant.js'),
 '36a': () => import('./auto.js'),
 '38a': async () => {
   const [machines, motion] = await Promise.all([import('./machines.js'), import('./stackMotion.js')])
   return {...machines, ...motion}
 },
}
export async function prepare(key) {
 if (!topics.has(key)) {
   const load = loaders[key] ?? (() => import('./machines.js'))
   topics.set(key, await load())
 }
}
export async function exportStation(...args) {
 return (await import('./export.js')).exportStation(...args)
}

const pitch=4.6
function create(){
 const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 const canvas=R.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,5,-5,.05,150)
 const ctrl=new OrbitControls(camera,canvas)
 ctrl.minZoom=.58;ctrl.maxZoom=5;ctrl.maxPolarAngle=1.54
 enablePanAndTouch(T,ctrl)
 const sun=studio(T,scene,R)
 // Keep the asynchronous warehouse independent of the precision studio.
 // A late HDR response must not change the active tier or the user's theme.
 const warehouse={environment:null,environmentRotation:new T.Euler()}
 let releasePending,detachTimer,dark=false
 function lighting(){
  lights.apply(quality==='fine',dark,warehouse.environment)
  dirty=true
 }
 function ensureEnvironment(){
  clearTimeout(detachTimer)
  if(quality==='smooth'&&!warehouse.environment&&!releasePending){
   releasePending=applySharedEnv(warehouse,.98,.62,()=>{releasePending=null;lighting()},R)
  }
  lighting()
 }
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.bias=-.00035;sun.shadow.normalBias=.019
 sun.shadow.mapSize.set(2048,1024)
 const sh=sun.shadow.camera
 sh.near=.1;sh.far=85;sun.position.multiplyScalar(3.2)
 const floorMat=new T.ShadowMaterial({color:0x334864,opacity:.28})
 const lights=workshopLight(R,scene,sun,floorMat)
 const floor=new T.Mesh(new T.PlaneGeometry(120,120),floorMat)
 floor.rotation.x=-Math.PI/2;floor.position.y=-.31;floor.receiveShadow=true;scene.add(floor)
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128
 const g=shadowCanvas.getContext('2d'),fade=g.createRadialGradient(64,64,4,64,64,64)
 fade.addColorStop(0,'#2435518e');fade.addColorStop(.52,'#24355157');fade.addColorStop(1,'#24355100')
 g.fillStyle=fade;g.fillRect(0,0,128,128)
 const shadowMat=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadowCanvas),depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 function shade(p,x,y,z,w,d){
  const q=new T.Mesh(plane,shadowMat);q.position.set(x,y,z);q.scale.set(w,d,1);q.rotation.x=-Math.PI/2;p.add(q)
 }
 const focusPaint=new T.MeshBasicMaterial({color:'#e8ac36',toneMapped:false})
 const cells=[],ray=new T.Raycaster()
 let vehicle=null,moveCar=null,samples=null,comparing=false,at=-1,id,single=false,dirty=false,selected,host,w=0,h=0,clicked,clock=0
 let contact
 function footprint(cell){
  if(cell&&quality==='fine'&&!comparing&&!spread){
   contact??=contactShadow(R,scene)
   contact(cell)
  }else contact?.(null)
 }
 function draw(){
  if(!host?.isConnected||!w||!h)return
  // Label layout can request one more frame after lifting the mobile view.
  dirty=false
  footprint(single&&!detail?cells[at]:null)
  R.render(scene,camera)
  labels?.draw(split)
  for(const [i,o] of cells.entries()){
   let point=V(o.p.position.x,.02,1.94).project(camera)
   o.label.style.left=(point.x+1)*50+'%'
   o.label.style.top=(1-point.y)*50+'%'
   o.label.hidden=comparing||single||camera.zoom>1.24||Math.abs(point.x)>.97||Math.abs(point.y)>.95||Math.abs(ctrl.getAzimuthalAngle())>1.08||w/cells.length<57
  }
 }
 ctrl.addEventListener('change',()=>{dirty=true})
 let quality='smooth',stationInfo,spread=0
 let labels,split=0,homeZoom=1,pivots,detail=null
 // A subassembly is part of the live cell, not a second model or renderer.
 // Restore exact visibility before reusing the cell in a process line.
 function focusAssembly(active){
  if(detail){
   for(const o of detail.hidden)o.visible=true
   detail.cell.parts=detail.parts
   delete detail.cell.focusTitle
   detail=null
  }
  const cell=cells[at]
  if(active&&single&&cell?.detail){
   const {groups,origin}=cell.detail
   const hidden=[...groups[0].parent.children.filter(o=>!groups.includes(o)),
     ...cell.p.children.filter(o=>o!==cell.f)].filter(o=>o.visible)
   for(const o of hidden)o.visible=false
   detail={cell,hidden,parts:cell.parts,origin:V(...origin).multiplyScalar(pitch/7)}
   cell.parts=cell.parts?.slice(0,groups.length)
   cell.focusTitle=cell.detail.title
  }
  floor.position.y=detail?-.003:-.31
  labels?.setScope(active?null:cell?.detail)
  contact?.(null)
  frame()
 }
 function offset(amount){
  if(!detail)return V(0,amount*.69,0)
  return V(-.11,.72,1.03).multiplyScalar(amount*pitch/7)
 }
 function separate(value){
  if(!single||(!value&&!pivots))return
  if(!pivots){
   homeZoom=camera.zoom
   pivots=spreadCell(cells[at])
  }
  spread=value
  pivots(value)
  const ease=T.MathUtils.smoothstep(value,0,1)
  const delta=offset(ease-split)
  camera.position.add(delta);ctrl.target.add(delta)
  split=ease
  if(detail)size(true)
  camera.zoom=detail?homeZoom:T.MathUtils.lerp(homeZoom,.81,ease)
  camera.updateProjectionMatrix();dirty=true
  if(!value)pivots=null
 }
 function frame(){
  homeZoom=1
  const x=comparing?0:single?cells[at].p.position.x+(id==='22a'&&at===4?.68:0):id==='22a'?.57:0,len=single?1:cells.length
  const target=V(x,comparing?.75:id==='25a'?1.93:1.29,0),direction=comparing?V(.14,.614,1).normalize():V(single?.52:.24,single?.49:.54,1).normalize()
  if(detail){
   target.copy(detail.origin).add(V(x,.51*pitch/7,0))
   direction.set(.38,.38,1).normalize()
  }
  ctrl.minAzimuthAngle=comparing?-.82:-Infinity;ctrl.maxAzimuthAngle=comparing?.82:Infinity
  ctrl.target.copy(target);camera.position.copy(target).addScaledVector(direction,42)
  target.add(offset(split));camera.position.add(offset(split));ctrl.target.copy(target);camera.zoom=detail?1:1-.19*split;camera.lookAt(target);ctrl.update();size()
 }
 function size(projectionOnly=false){
  if(!host?.clientWidth||!host.clientHeight)return
  w=host.clientWidth;h=host.clientHeight
  const aspect=w/h,span=detail?(2.68+2.91*split)*pitch/7:comparing?7.78:single?(id==='22a'&&at===4?7.64:6.62):cells.length*pitch+(id==='22a'?3.11:1.65)
  const hh=Math.max(detail?(1.91+1.02*split)*pitch/7:comparing?4.56:single?(id==='25a'?6.61:5.66):5.58+cells.length*.53,span/aspect)/2
  const space=single&&host.closest('.floatView')
  if(space){
   const right=parseFloat(space.style.getPropertyValue('--inset'))||0
   const usable=Math.max(.38,Math.min(1,(w-right)/w))
   const fit=Math.max(1,span/(2*hh*aspect*usable),Math.min(1.49,1+110/h))
   camera.setViewOffset(w,h,right/2,h>515?Math.min(18,h*.019):0,w,h)
   camera.left=-hh*aspect*fit;camera.right=hh*aspect*fit;camera.top=hh*fit;camera.bottom=-hh*fit
   camera.updateProjectionMatrix()
  }else{
   if(camera.view?.enabled)camera.clearViewOffset()
  camera.left=-hh*aspect;camera.right=hh*aspect;camera.top=hh;camera.bottom=-hh;camera.updateProjectionMatrix()
  }
  if(projectionOnly!==true){
   R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));R.setSize(w,h,false)
  }
  dirty=true
 }
 const resize=new ResizeObserver(()=>size())
 let pointer=null
 canvas.addEventListener('pointerdown',e=>pointer=[e.clientX,e.clientY])
 canvas.addEventListener('pointerup',e=>{
  if(comparing||!pointer||Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])>5)return
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-b.left)/w*2-1,1-(e.clientY-b.top)/h*2),camera)
  const hits=ray.intersectObjects(cells.filter(o=>o.p.visible).map(o=>o.p),true)
  for(let {object:o} of hits){
   if(o.material===shadowMat)continue
   let visible=true
   while(o&&o.userData.index==null){if(!o.visible)visible=false;o=o.parent}
   if(o&&visible){clicked(o.userData.index);return}
  }
 })
 function clearSamples(){
  if(samples){scene.remove(samples);samples.traverse(o=>{if(o.isInstancedMesh)o.dispose()});samples=null}
 }
 function compare(enabled){
  if(vehicle)vehicle.visible=!enabled
  comparing=enabled;clearSamples()
  cells.forEach((o,i)=>o.p.visible=!enabled&&(!single||i===at))
  if(enabled){
   samples=group(scene)
   const s=plan[id][at]
   for(const j of [-1,1]){
    const p=group(samples)
    const item=buildAt(quality,()=>sample(p,j===-1?s.input:s.output))
    const box=new T.Box3().setFromObject(item),center=box.getCenter(V()),size=box.getSize(V())
    const scale=Math.min(2.56/Math.max(size.x,size.z),1.86/size.y,3.12)
    p.position.x=j*1.88
    item.scale.setScalar(scale)
    item.position.set(-center.x*scale,.245-box.min.y*scale,-center.z*scale)
    b(p,ink,0,.044,0,3.23,.339,2.615,.133)
    b(p,j===-1?'#eda032':green,0,.166,0,3.247,.072,2.629,.033)
    b(p,white,0,.214,0,3.159,.048,2.556,.021)
    shade(p,0,.243,0,3.804,2.825);shade(p,0,-.305,0,4.721,3.738)
   }
  }
  lights.focus(quality==='fine',comparing?0:cells[at].p.position.x,cells.length,comparing||single)
  frame()
 }
 function load(key,mode='smooth'){
  if(!topics.has(key))throw Error('Route not prepared: '+key)
  if(mode!=='smooth'&&mode!=='fine')throw Error('Unknown model quality')
  return buildAt(mode,()=>build(key,mode))
 }
 function build(key,mode){
  const {station:refinery,leafBatch,leafCell,body,car,paper,paperNotes,dairy,buildMachine,stackMotion}=topics.get(key)
  comparing=false;clearSamples()
  if(vehicle)vehicle.visible=true
  if(id===key&&quality===mode){
   ensureEnvironment()
   lights.focus(mode==='fine',cells[at]?.p.position.x??0,cells.length,single)
   return
  }
  quality=mode
  ensureEnvironment()
  if(vehicle){
   vehicle.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.material?.userData.owned)o.material.dispose()});scene.remove(vehicle)
   vehicle=moveCar=null
  }
  if(key==='36a'||key==='16a'){vehicle=group(scene);moveCar=key==='16a'?leafBatch(vehicle):body(vehicle)}
  for(const o of cells){
   scene.remove(o.p)
   o.p.traverse(q=>{if(q.isInstancedMesh)q.dispose();if(q.material?.userData.stackOwned){if(q.material?.map?.isCanvasTexture)q.material.map.dispose();q.material?.dispose()}if(q.geometry&&(id==='25a'||q.geometry.type==='TubeGeometry'||q.geometry.userData.release))q.geometry.dispose()})
   o.label.remove()
  }
  cells.length=0;id=key;at=-1
  const L=plan[key].length
  lights.focus(quality==='fine',0,L,false)
  for(let i=0;i<L;i++){
   const p=group(scene,(i-(L-1)/2)*pitch),f=group(p),m=group(p)
   p.userData.index=i
   let plant
   if(key==='25a'){
    plant=refinery(i)
    plant.root.scale.setScalar(pitch/7)
    f.add(plant.root)
    for(const {g,travel,title,desc} of plant.parts){g.userData.split=[...travel.toArray(),g.userData.delay??0];g.userData.guide=[title,desc,g.userData.look]}
   }
   const item=plant?{detail:plant.detail,tick:u=>plant.tick(u,u>0&&u<1),note:plant.info[7]}:key==='22a'?{tick:paper(i,f,m),note:paperNotes[i]}:key==='36a'?car(i,f,m):key==='16a'?leafCell(i,f,m):dairy?dairy(plan[key][i].code,f,m):buildMachine(plan[key][i],f,m,stackMotion)
   const base=group(p)
   b(base,'#424749',0,-.194,0,4.57,.203,3.76,.056)
   b(base,'#959997',0,-.053,0,4.57,.101,3.736,.037)
   for(let k=-1;k<=1;k++)b(base,ink,k*1.2,.0006,0,.006,.002,3.68)
   for(let s of [-1,1]){
    b(base,safety,0,.005,1.641*s,4.49,.008,.037)
    for(let j=0;j<5;j++)b(base,steel,-1.77+j*.89,-.153,s*1.885,.67,.061,.016)
   }
   for(let side of [-1,1])for(let j=-2;j<=2;j++){
    const x=j*.89
    b(base,ink,x,-.144,side*1.887,.446,.105,.018)
    for(let k of [-1,1])b(base,steel,x+k*.189,-.144,side*1.898,.025,.038,.014)
    b(base,steel,x,.003,side*1.764,.255,.011,.085)
   }
   batch(base)
   shade(p,0,-.305,0,7.14,6.4);shade(p,0,.016,0,5.25,3.89)
   const stripe=b(p,focusPaint,0,-.142,1.905,3.97,.045,.025)
   const label=document.createElement('button')
   label.className='stationPin';label.dataset.pick=i;label.textContent=String(i+1).padStart(2,'0')
   label.onclick=()=>clicked(i)
   if(!plant){
    // Keep independent assembly pivots through static instancing.
    const parts=f.children.filter(o=>o.userData.split)
    for(const part of parts){f.remove(part);if(part.isGroup)batch(part)}
    batch(f)
    for(const part of parts)f.add(part)
   }
   cells.push({p,f,m,stripe,label,quality,carrier:vehicle,...item})
  }
 }
 function show(i,one){
  const change=at!==i||single!==one
  at=i;single=one
  if(change)lights.focus(quality==='fine',cells[i].p.position.x,cells.length,one)
  for(const [j,o] of cells.entries()){
   o.p.visible=!comparing&&(!single||j===i)
   o.stripe.visible=!one&&i===j
   o.label.classList.toggle('active',i===j)
  }
  if(change&&comparing)compare(true);else if(change&&one)frame()
 }
 function seek(t){
  clock=t;moveCar?.(t)
  for(const [i,o] of cells.entries()){
   o.tick(id==='22a'?t*5:clamp(t-i))
  }
  dirty=true
 }
 function attach(el,key,i,cb,one,station,mode='smooth'){
  stationInfo=station
  if(detail)focusAssembly(false)
  separate(0)
  resize.disconnect();host?.removeEventListener("viewportchange",size);host=el;host.addEventListener("viewportchange",size);clicked=cb
  load(key,mode)
  el.append(canvas,...cells.map(o=>o.label));resize.observe(el)
  show(i,one);frame()
  labels?.dispose();labels=null
  if(one&&host.closest('.floatView')){
   const parts=stationParts(cells[i],key,station)
   const assembly=cells[i].detail
   if(assembly){
    const names=new Set(assembly.groups.map(g=>g.name))
    parts.sort((a,b)=>Number(names.has(b.name))-Number(names.has(a.name)))
   }
   cells[i].parts=parts.map(({name,desc,look})=>({name,desc,look}))
   labels=callouts(host,R,camera,parts,()=>dirty=true)
   if(assembly)labels.setScope(assembly)
  }
 }
 // Rebuild just the current topic. Keep the renderer, lights, control bindings
 // and playback clock. Pivots and picking must always use the new meshes.
 function setQuality(mode){
  if(!host||quality===mode)return
  const saved={position:camera.position.clone(),target:ctrl.target.clone(),zoom:camera.zoom,
   comparing,spread,homeZoom,detail:!!detail,labels:labels?.snapshot()}
  attach(host,id,at,clicked,single,stationInfo,mode)
  seek(clock)
  if(saved.comparing)compare(true)
  if(saved.detail)focusAssembly(true)
  if(saved.spread){
   camera.zoom=saved.homeZoom
   separate(saved.spread)
  }
  if(saved.labels)labels?.restore(saved.labels,split)
  ctrl.target.copy(saved.target)
  camera.position.copy(saved.position)
  camera.zoom=saved.zoom
  ctrl.update();camera.updateProjectionMatrix()
  dirty=true
 }
 function preset(angle){
  const direction=V(...angle).normalize()
  camera.position.copy(ctrl.target).addScaledVector(direction,42)
  camera.lookAt(ctrl.target);ctrl.update();dirty=true
 }
 function preview(i,direction){
  cells.forEach((o,j)=>o.p.visible=i===j)
  const target=V(cells[i].p.position.x+(id==='22a'&&i===4?.68:0),id==='25a'?1.95:1.38,0)
  camera.position.copy(target).addScaledVector(V(...direction).normalize(),41);camera.lookAt(target)
  const height=id==='22a'&&i===4?5.84:id==='25a'?6.59:5.43,aspect=1.31
  Object.assign(camera,{left:-height*aspect/2,right:height*aspect/2,top:height/2,bottom:-height/2,zoom:1});camera.updateProjectionMatrix()
  R.setPixelRatio(1);R.setSize(459,350,false)
  const shadows=R.shadowMap.enabled
  R.shadowMap.enabled=quality==='fine'
  lights.focus(quality==='fine',cells[i].p.position.x,cells.length,true)
  footprint(cells[i])
  R.render(scene,camera)
  R.shadowMap.enabled=shadows
  return canvas
 }
 function setTheme(mode){
  dark=mode==='dark'
  lighting()
 }
 return {cells,separate,focusAssembly,setTheme,setQuality,markers:()=>labels?.markers(),get quality(){return quality},get specimens(){return samples},attach,show,compare,frame,seek,draw,load,preview,preset,get dirty(){return dirty},get clock(){return clock},get active(){return at},get single(){return single},disconnect(){
  clearTimeout(detachTimer)
  if(releasePending)detachTimer=setTimeout(()=>{
   if(!host){releasePending?.();releasePending=null}
  },500)
  if(detail)focusAssembly(false)
  stationInfo=null;clicked=null;labels?.dispose();labels=null;separate(0);resize.disconnect();host?.removeEventListener("viewportchange",size);host=null}}
}
let instance
export {plan,stationParts}
export const line=()=>instance??=create()


export const validateGLB=async buf=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const {scene}=await new GLTFLoader().parseAsync(buf,'')
 let count=0
 scene.traverse(o=>{if(o.isMesh)count++})
 return count
}
