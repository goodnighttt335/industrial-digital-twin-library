import {industrial} from './twin/industrial.js'
import {precise,segments} from './twin/precision.js'
import {studio,finish} from './twin/finish.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {enablePanAndTouch} from './shared/controls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {parts} from './station-sim.js'
const V=(...a)=>new T.Vector3(...a), pi=Math.PI
export function stacker(host,onSelect,enhance,inspect,embedded=null){
 const scene=embedded||new T.Scene()
 let r,cam,canvas,controls
 if(!embedded){
  r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  cam=new T.PerspectiveCamera(31,1,.04,80);canvas=r.domElement
  r.setPixelRatio(Math.min(1.6,window.devicePixelRatio));host.append(canvas)
  controls=new OrbitControls(cam,canvas)
  controls.minDistance=.8;controls.maxDistance=18;controls.maxPolarAngle=1.59
  enablePanAndTouch(T,controls,{maxPanRadius:8})
  studio(T,scene,r,enhance ? undefined : RoomEnvironment)
 }
 const mats={},shapes={},selectables=[],parts3=[],targets=[],geoms=[]
 function material(color,m=.23,h=.38){
  if(color.isMaterial)return color
  if(precise)return mats[color]??=m>.6?industrial(color,'brushed',.93,.34,.22):industrial(color,'paint',.035,h+.04,.15)
  const texture=finish(m>.6?'steel':'paint')
  return mats[color]??=new T.MeshStandardMaterial({color,metalness:m,roughness:h+.055,map:texture,roughnessMap:texture})
 }
 const white=material('#e4ebf0',.35),blue=material('#426675',.36),grey=material('#697d95',.55),al=material('#bccad5',.75,.28),ink=material('#1c2c3a',.48),black=material('#0a1725'),orange=material('#ff7824'),glass=new T.MeshStandardMaterial({color:'#89d9ee',transparent:true,opacity:.105,roughness:.15,depthWrite:false})
 function add(p,a,x=0,y=0,z=0){p.add(a);a.position.set(x,y,z);return a}
 function group(p,...args){return add(p,new T.Group(),...args)}
 function part(p,i,offset,anchor){
  const g=group(p);g.userData={idx:i,dir:V(...offset)};parts3[i]=g;targets[i]=group(g,...anchor);return g
 }
 function mesh(p,shape,c,x,y,z){const m=add(p,new T.Mesh(shape,material(c)),x,y,z);if(c!==glass)selectables.push(m);return m}
 function box(p,c,x,y,z,w,h,d,b=0){
  const k=[w,h,d,b].join()
  return mesh(p,shapes[k]??=(b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d)),c,x,y,z)
 }
 function cyl(p,c,x,y,z,rad,len,axis='y',s=24){
  s=segments(s)
  let k='c'+[rad,len,s].join(),m=mesh(p,shapes[k]??=new T.CylinderGeometry(rad,rad,len,s),c,x,y,z)
  if(axis==='z')m.rotation.x=pi/2
  if(axis==='x')m.rotation.z=pi/2
  return m
 }
 function label(p,t,x,y,z,w,h,bg='#152639',color='#ffffff'){
  if(typeof document==="undefined")return
  const c=document.createElement('canvas');c.width=768;c.height=144
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,144);ctx.fillStyle=color;ctx.font='bold 88px Arial';ctx.textAlign='center';ctx.fillText(t,384,105,714)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 }
 function shadow(p,x,z,w,h,opacity){
  if(embedded)return
  if(typeof document==="undefined")return
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#102033');g.addColorStop(.53,'#0d2037be');g.addColorStop(1,'#10203300');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const sh=add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity})),x,.001,z);sh.rotation.x=-pi/2
 }
 function pipe(p,c,pts,d=.008){
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),16,d,7,false);geoms.push(geo);mesh(p,geo,c,0,0,0)
 }
 const machine=group(scene),cab=group(scene,2.37,0,0)
 const base=part(machine,0,[0,0,0],[0,.52,.69]),beam=part(machine,1,[0,.49,-.38],[0,1.86,-.24]),
 left=part(machine,2,[-.58,.28,.47],[0,0,0]),right=part(machine,3,[.58,.28,.47],[0,0,0]),
 reel=part(machine,4,[0,.87,0],[0,2.16,.31]),tableBase=part(machine,5,[0,.14,.89],[0,0,0]),
 feeds=part(machine,6,[0,.03,.57],[1.14,1.05,.26]),hmi=part(machine,7,[.92,0,.23],[1.56,1.42,.75])
 const cover=group(base)
 shadow(machine,0,0,5.25,2.58,.62)
 box(base,ink,0,.204,0,3.18,.16,1.22,.04)
 box(base,white,0,.515,0,3.27,.66,1.32,.032)
 box(base,ink,0,.817,0,3.32,.085,1.37,.013)
 box(base,al,0,.874,0,3.31,.038,1.36,.005)
 box(base,blue,0,.213,.652,3.2,.08,.033)
 for(let i=-2;i<3;i++){
  let x=i*.639
  box(base,ink,x,.515,.664,.626,.504,.018,.006)
  box(base,white,x,.516,.682,.607,.48,.021,.009)
  box(base,ink,x+.218,.58,.703,.026,.154,.021,.008)
  cyl(base,grey,x+.215,.707,.701,.018,.016,'z')
  if(i)for(let j=0;j<6;j++)box(base,grey,x-.055,.339+.021*j,.697,.34,.008,.009)
 }
 label(base,'LY  /  Z-04',-.045,.528,.696,.435,.106,'#1553ab')
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   const x=i*1.57,z=j*.61
   cyl(base,black,x*.95,.026,z*.91,.088,.052)
   cyl(base,al,x*.95,.092,z*.91,.027,.103)
   shadow(machine,x*.95,z*.91,.48,.39,.65)
   box(base,al,x,1.70,z,.066,1.67,.064)
   box(base,grey,x,1.70,z+j*.033,.009,1.64,.003)
   for(let y of [.95,2.44])box(base,ink,x,y,z,.085,.095,.08,.008)
   box(cover,al,i*.785,2.5,z,1.57,.072,.072)
  }
  box(cover,al,i*1.57,2.5,0,.07,.07,1.21)
  box(cover,glass,i*1.57,1.7,0,.01,1.51,1.14)
  box(cover,glass,i*.78,1.69,.602,1.48,1.5,.018)
  box(cover,grey,i*.762,1.68,.617,.013,1.53,.018)
  box(cover,ink,i*.12,1.51,.65,.03,.285,.04,.013)
  for(const y of [1.11,2.26])box(cover,ink,i*1.53,y,.65,.072,.085,.036,.007)
  box(base,ink,i*1.42,1.365,-.39,.126,.94,.18)
  box(beam,white,i*1.41,1.86,-.316,.2,.27,.24,.02)
  for(let y of [1.18,1.26])box(base,blue,i*1.42,y,-.28,.137,.021,.023)
 }
 box(beam,white,0,1.837,-.31,2.9,.201,.186,.01)
 for(let y of [1.784,1.91])box(beam,grey,0,y,-.195,2.86,.042,.051)
 for(let k=-11;k<=11;k++)cyl(beam,al,k*.12,1.91,-.164,.009,.012,'z',6)
 const heads=[]
 for(let d of [-1,1]){
  let c=d<0?blue:orange,partObj=d<0?left:right
  const slide=group(partObj),tip=group(slide)
  heads.push([slide,tip]);targets[d<0?2:3]=group(tip,0,.16,.15)
  box(slide,ink,0,1.82,-.117,.353,.29,.09,.012)
  box(slide,white,0,1.89,.006,.29,.44,.17,.018)
  box(slide,c,0,2.073,.01,.301,.092,.185,.015)
  box(slide,ink,0,2.19,0,.15,.15,.15,.01)
  label(slide,d<0?'A  /  01':'B  /  02',0,1.88,.094,.235,.065)
  for(let j of [-1,1]){
   cyl(tip,al,j*.088,.47,0,.024,.60)
   cyl(slide,ink,j*.088,1.68,0,.044,.084)
   for(let k of [-1,1]){
    cyl(tip,grey,j*.116,.065,k*.132,.023,.08)
    cyl(tip,black,j*.116,.027,k*.132,.039,.036)
   }
  }
  box(tip,al,0,.136,0,.342,.072,.391,.012)
  box(tip,c,0,.187,0,.255,.035,.27,.008)
  pipe(slide,ink,[[.06*d,2.18,0],[.26*d,2.23,0],[.278*d,2,-.12],[.14*d,1.945,-.15]],.015)
  pipe(tip,c,[[-.112,.176,.077],[-.194,.27,.055],[-.165,.38,.034],[-.04,.418,0]])
  const x=d*1.14
  box(feeds,ink,x,.953,0,.565,.12,.646,.018)
  box(feeds,al,x,1.031,0,.48,.048,.565)
  for(let j of [-1,1])for(let k of [-1,1])box(feeds,grey,x+j*.214,1.075,k*.237,.028,.123,.055,.005)
  box(feeds,c,x,1.008,.33,.53,.071,.015,.004)
  label(feeds,d<0?'A    NEG':'B    POS',x,.952,.325,.322,.068)
 }
 const trolley=group(tableBase)
 targets[5]=group(trolley,0,1.034,.31)
 for(let d of [-1,1])box(tableBase,al,0,.923,d*.201,1.52,.054,.057)
 box(trolley,ink,0,.985,0,.475,.074,.57,.008)
 box(trolley,grey,0,1.036,0,.45,.028,.541)
 for(let i of [-1,1])box(trolley,orange,i*.204,1.03,.284,.046,.045,.032)
 const sheets=Array.from({length:4},(_,j)=>{
  const m=group(machine)
  m.userData.idx=5
  box(m,j%2?orange:blue,0,0,0,.39,.018,.471,.003)
  box(m,al,j%2?.116:-.116,0,-.252,.061,.01,.035)
  return m
 })
 box(reel,grey,0,2.171,-.381,.104,.48,.08)
 const roll=group(reel,0,2.205,0)
 cyl(roll,white,0,0,0,.226,.505,'z',56);cyl(roll,al,0,0,0,.081,.563,'z');cyl(roll,ink,0,0,0,.049,.593,'z')
 box(roll,grey,.125,0,.256,.09,.013,.003)
 cyl(reel,al,0,1.592,0,.046,.53,'z')
 box(reel,grey,0,1.706,-.295,.051,.305,.067)
 const film=material('#d2f2ea',.09,.58)
 function ribbon(p){return box(p,film,0,0,0,1,.006,.495)}
 function span(m,a,b,x,y){
  m.scale.x=Math.max(.0001,Math.hypot(x-a,y-b));m.rotation.z=Math.atan2(y-b,x-a);m.position.set((x+a)/2,(y+b)/2,0)
 }
 const feedBand=ribbon(reel);span(feedBand,.215,2.142,.044,1.59)
 const runBand=ribbon(reel)
 const folds=Array.from({length:4},()=>[ribbon(trolley),ribbon(trolley)])
 box(hmi,ink,1.595,1.422,.607,.06,.767,.074)
 box(hmi,ink,1.534,1.48,.733,.432,.436,.115,.026)
 box(hmi,grey,1.534,1.526,.8,.389,.282,.018,.008)
 box(hmi,'#11283a',1.534,1.526,.812,.36,.257,.01)
 label(hmi,'LY     STACK',1.534,1.59,.819,.32,.057,'#11283a','#75e4fa')
 const bars=[]
 for(let i=0;i<4;i++)bars.push(box(hmi,new T.MeshBasicMaterial(),1.415+i*.079,1.478,.822,.062,.067,.007))
 for(let j=0;j<3;j++)cyl(hmi,['#21c2a0','#f5c636','#f33a32'][j],1.422+j*.112,1.328,.807,.033,.068,'z')
 cyl(hmi,ink,1.48,2.602,.48,.027,.209)
 const lights=[]
 for(let j=0;j<3;j++){
  cyl(hmi,black,1.48,2.692+j*.106,.48,.064,.02)
  lights.push(cyl(hmi,new T.MeshStandardMaterial(),1.48,2.746+j*.106,.48,.057,.091))
 }
 cyl(hmi,ink,1.48,3.007,.48,.064,.018)
 targets[7]=group(hmi,1.48,2.79,.54)
 const body=part(cab,8,[0,0,0],[0,1,.4]),door=group(body,.457,.11,.36)
 shadow(cab,0,0,1.73,1.36,.62)
 box(body,ink,0,.06,0,.88,.12,.66,.015)
 box(body,white,0,1.02,-.343,.94,1.82,.059)
 box(body,grey,0,1.01,-.303,.847,1.72,.03)
 for(let k of [-1,1]){
  box(body,white,k*.45,1.02,0,.042,1.82,.7)
  box(body,white,0,1.02+k*.891,0,.94,.045,.713)
  box(body,grey,k*.38,1.02,-.201,.055,1.62,.129)
 }
 box(door,white,-.457,.91,.008,.906,1.778,.058,.019)
 box(door,blue,-.454,1.649,.04,.899,.039,.006)
 box(door,ink,-.83,.972,.061,.03,.302,.036,.008)
 label(door,'LY   /   E-01',-.51,1.486,.042,.535,.116)
 for(let j=0;j<9;j++)box(door,grey,-.46,.22+.024*j,.037,.457,.009,.01)
 for(let j=0;j<3;j++)box(body,al,0,1.56-.51*j,-.208,.769,.074,.075)
 const psu=part(cab,9,[-.125,.10,.4],[-.21,1.54,.03]),cpu=part(cab,10,[.14,.10,.43],[.119,1.54,.02]),io=part(cab,11,[0,0,.5],[0,1,.03]),term=part(cab,12,[0,-.11,.49],[0,.54,.04])
 for(let i=0;i<2;i++){
  const a=i?cpu:psu,x=i?.119:-.21
  box(a,i?ink:white,x,1.56,-.083,i?.399:.223,.317,.218,.009)
  label(a,i?'LOGIC':'PWR',x,1.595,.029,i?.27:.18,.06,'#133659')
  for(let k=-2;k<3;k++){
   box(a,grey,x+k*.033,1.67,.029,.019,.026,.015)
   box(a,blue,x+k*.033,1.443,.029,.023,.03,.015)
  }
 }
 const dots=[]
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.079
  box(io,ink,x,1.05,-.076,.075,.306,.205,.005)
  box(io,j<4?blue:orange,x,1.125,.032,.067,.033,.018)
  for(let k=0;k<4;k++)dots.push(box(io,new T.MeshBasicMaterial(),x,1.069-.034*k,.033,.023,.015,.012))
 }
 for(let j=0;j<16;j++){
  const x=(j-7.5)*.04
  box(term,j%4===0?blue:white,x,.54,-.094,.038,.209,.157)
  for(let d of [-1,1])cyl(term,ink,x,.54+d*.05,-.007,.012,.021,'z',8)
 }

 for(let y of [.313,.766,1.303,1.811]){
  box(body,white,0,y,-.18,.661,.072,.174)
  for(let i=-11;i<=11;i++)box(body,grey,i*.027,y,-.09,.007,.056,.01)
 }
 for(let j=0;j<9;j++){
  const x=(j-4)*.063;pipe(body,j%2?blue:orange,[[x,1.411,-.055],[x+.011,1.342,.006],[x+.022,1.304,-.029],[x+.03,1.18,-.059]],.004)
 }
 const accent=enhance?.({scene,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black,group})
 const inspection=inspect?.({scene,cam,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black,group,parts3,psu,cover,trolley,reel,hmi,glass,sheets,targets})
 if(inspection)scene.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
 function applyPose(p,e=0,only=false,open=0){
  for(const g of parts3)g.position.copy(g.userData.dir).multiplyScalar(inspection?0:e)
  for(const [j,[slide,tip]] of heads.entries()){
   const d=j?1:-1
   slide.position.x=d===p.d?p.x:d*1.14;tip.position.y=d===p.d?p.y:1.43
  }
  trolley.position.x=p.table
  p.sheets.forEach(({j,x,y,host:h})=>{
   const m=sheets[j],owner=h==='feed'?6:h==='stack'?5:p.d<0?2:3
   m.userData.idx=owner;m.position.set(x,y,0).addScaledVector(parts3[owner].userData.dir,inspection?0:e)
  })
  const midX=0,edge=.207
  for(let j=0;j<4;j++){
   const side=j%2?-1:1
   const [layer,turn]=folds[j],x=-side*edge,top=1.053+.024*j
   layer.visible=j<=p.i
   if(layer.visible)span(layer,x,top,j===p.i?Math.min(edge,Math.max(-edge,midX-p.table)):side*edge,top)
   turn.visible=j<p.i
   if(turn.visible)span(turn,side*edge,top,side*edge,top+.024)
  }
  const tail=p.table+Math.max(-edge,Math.min(edge,-p.table))
  span(runBand,tail,1.053+.024*p.i,0,1.592);runBand.visible=e<.01&&!only
  roll.rotation.z=-(p.i+Math.min(1,p.u))*1.7
  door.rotation.y=open*(inspection?1.91-.57*inspection.ramp(e,0,.27):1.91)
  const lamp=p.red?2:p.moving?0:1
  lights.forEach((m,j)=>{
   m.material.color.set(['#09b581','#eb9b0a','#d6382c'][j]);m.material.emissive.set(lamp===j?['#16ff84','#ffb722','#ff1e12'][j]:'#000000');m.material.color.multiplyScalar(lamp===j?1:.15)
  })
  dots.forEach((m,i)=>m.material.color.set(p.code[i]?(enhance&&i>=16?'#ffab35':'#3dffb5'):'#425569'))
  accent?.(p)
  bars.forEach((m,i)=>m.material.color.set(i<p.count?'#16f4ad':'#375871'))
 }
 if(embedded){
  cab.removeFromParent()
  cover.visible=false
  return applyPose
 }
 const selected=new Map()
 function highlight(k){
  for(const [m,original] of selected){m.material.dispose();m.material=original}
  selected.clear()
  if(k<0)return
  for(const a of [...parts3,...sheets].filter(g=>g.userData.idx===k))a.traverse(m=>{
   if(!m.material?.isMeshStandardMaterial||m.material===glass||lights.includes(m))return
   selected.set(m,m.material);m.material=m.material.clone();m.material.emissive.setHex(enhance?0xb50056:0x086998)
  })
 }
 let selectedId=-1,dirty=true,mode='all',spread=false,prev='',start,angle=.41,pitch=.29,dist
 function home(a=.41,h=.29){
  angle=a;pitch=h
  if(inspection)lastE=-1
  const cabinet=mode==='cab',all=mode==='all',width=all?6.06:cabinet?2.26:enhance?3.92:4.3,height=all?3.93:cabinet?enhance?2.39:2.76:enhance?3.48:4.04
  dist=1.94*Math.max(width/cam.aspect,height)*(spread?1.19:1)
  controls.target.set(all?.54:cabinet?enhance?2.68:2.52:0,cabinet?1.02:1.43+(spread?.28:0),cabinet?.24:0)
  cam.position.copy(controls.target).addScaledVector(V(Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h)),dist)
  controls.maxDistance=dist*2.7;controls.update();dirty=true
 }
 function resize(){
  const w=host.clientWidth||1,h=host.clientHeight||1
  r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();home(angle,pitch)
 }
 controls.addEventListener('change',()=>{dirty=true;angle=controls.getAzimuthalAngle();pitch=pi/2-controls.getPolarAngle()})
 const observer=new ResizeObserver(resize);observer.observe(host)
 function project(k){
  const pt=targets[k].getWorldPosition(V()).project(cam)
  return [(pt.x+1)/2,(1-pt.y)/2,pt.z]
 }
 const ray=new T.Raycaster()
 canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
 canvas.onpointerup=e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
  const b=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
  for(const hit of ray.intersectObjects(selectables,false)){
   let k=-1,ok=true
   for(let m=hit.object;m;m=m.parent){if(m.userData.idx!==undefined)k=m.userData.idx;if(!m.visible)ok=false}
   if(ok&&k>=0){onSelect(k);return}
  }
  if(inspection)onSelect(-1)
 }
 let lastOnly=false,lastMode='',lastE=-1
 function draw(p,state){
  const {only=false,now=0,e=0,open=0,k=-1,clear=false,focus='all',expand=false}=state
  const stamp=[p.i,p.u,p.red,p.ok,p.moving,p.code.join(''),e,open,k,clear,focus,expand,only,inspection&&k>=0?Math.floor(now/40):0].join('|')
  if(!dirty&&stamp===prev)return false
  if(focus!==mode||(!inspection&&spread!==expand)){
   const switchMode=mode!==focus
   mode=focus;spread=expand
   if(switchMode)home(mode==='cab'?-.26:.41,mode==='cab'?.135:.29)
   else home(angle,pitch)
  }
  prev=stamp
  machine.visible=mode!=='cab';cab.visible=mode!=='machine'
  cover.visible=!clear
  if(!inspection&&selectedId!==k){highlight(k);selectedId=k}
  applyPose(p,e,only,open)
  if(inspection){
   inspection.apply(e,k,now,only,clear)
   const zoom=inspection.ramp(e,0,.96),cabinet=focus==='cab'
   if(lastE!==e||lastOnly!==only||lastMode!==mode||only&&k!==selectedId){
    const direction=cam.position.clone().sub(controls.target).normalize()
    if(only&&k>=0){
     const bb=new T.Box3().setFromObject(parts3[k]),dim=bb.getSize(V())
     bb.getCenter(controls.target)
     cam.position.copy(controls.target).addScaledVector(direction,Math.max(.88,2.6*Math.max(dim.y,dim.x/cam.aspect,dim.z/cam.aspect)))
    }else{
     if(lastOnly)home(angle,pitch)
     const h=cabinet?2.39:mode==='all'?3.93:3.48
     const w=cabinet?2.26:mode==='all'?6.06:3.92
     const wide=cabinet?3.05:mode==='all'?6.6:5.85
     const targetDist=1.94*Math.max(w/cam.aspect,h)
     const finalDist=2.05*Math.max(wide/cam.aspect,cabinet?2.86:5.32)
     controls.target.set(cabinet?2.68-.19*zoom:mode==='all'?.54:0,cabinet?1.02:1.43+.6*zoom,cabinet?.24+.36*zoom:.14*zoom)
     cam.position.copy(controls.target).addScaledVector(direction,targetDist+(finalDist-targetDist)*zoom)
    }
    lastOnly=only;lastMode=mode;lastE=e;selectedId=k
   }
  }
  controls.update();r.render(scene,cam)
  if(!only)inspection?.overlay(k)
  dirty=false
  return true
 }
 resize()
 function dispose(){
  observer.disconnect()
  if(!embedded){accent?.dispose?.();controls.dispose();r.dispose();canvas.remove()}
 }
 return {draw,project,home,canvas,cam,controls,r,parts3,dispose}
}
