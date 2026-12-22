import {studio,finish} from './twin/finish.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {enablePanAndTouch} from './shared/controls.js'
import {sim} from './sim.js'
export const units=[
 ['AGV–01','滚筒式 AGV','沿指定路径载箱，到站后用车顶滚筒交接。',[
 ['承载底盘','把车顶和驱动单元连成整体。载箱行走时，箱与车之间没有相对位移。'],
 ['驱动轮组','两侧轮组带动车体。看轮毂标记，交接时车轮应当停止。'],
 ['检测与指示','前后检测窗口和状态灯用于感知、提示。颜色只代表本例的教学状态。'],
 ['车载辊台','交接时顶面与固定辊道齐平，支承面连续，滚筒推动料箱前移。'],
 ['周转箱','追踪编号 B-017。箱底越过接缝时短暂由两段滚筒共同托住。']]],
 ['CV–02','动力滚筒输送机','接住车上的周转箱，送到末端缓存位置。',[
 ['支腿与调节脚','横梁稳定两侧支腿。调节脚支承整台设备，模型里两段辊面等高。'],
 ['纵梁与侧板','两侧梁固定辊筒轴端。外面的护板遮住传动侧，避免箱底接触传动件。'],
 ['滚筒组','滚筒绕各自轴线旋转。本例把内部传动简化为共同线速度。'],
 ['到位检测','末端两侧的检测头用于示意检测位置。模型按箱前缘到达约定位置计算到位。'],
 ['区段控制盒','汇集本段的检测状态。接收区不可用时，交接留在等待步骤。']]]
]
const palettes=[['#f57421','#e6edf2','#263442'],['#1665e9','#f5f7fa','#1a293c'],['#00b7aa','#cbdcde','#123540'],['#ffd134','#4b5660','#172028']]
const V=(...a)=>new T.Vector3(...a)
const pi=Math.PI
export function create(host,pick){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 host.append(renderer.domElement)
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.03,80)
 const orbit=new OrbitControls(camera,canvas)
 orbit.minDistance=1.65;orbit.maxDistance=14;orbit.maxPolarAngle=pi*.525
 enablePanAndTouch(T,orbit,{maxPanRadius:8})
 studio(T,scene,renderer,RoomEnvironment)
 const materials={},geo={},rollers=[],wheels=[],led=[],groups=[]
 function mat(c,m=.18,r=.43){
  if(c.isMaterial)return c
  return materials[c]??=new T.MeshStandardMaterial({color:c,roughness:r+.06,metalness:m,map:finish(m>.6?"steel":"paint"),roughnessMap:finish(m>.6?"steel":"paint")})
 }
 const trim=mat('#f57421',.38,.28),white=mat('#e6edf2',.36,.31),ink=mat('#263442',.45,.31),black=mat('#101722',.2,.52),rubber=mat('#202327',0,.79),steel=mat('#a9b6c3',.79,.25),alu=mat('#d8dde4',.74,.32),dark=mat('#526073',.64,.31),blue=mat('#426675',.07,.39),lip=mat('#426675',.09,.37),bolt=mat('#a3acbd',.72,.31)
 function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
 function part(p,k,v){let a=group(p);a.userData={k,v:V(...v)};groups.push(a);return a}
 function mesh(p,g,c,x,y,z){let a=new T.Mesh(g,mat(c));a.position.set(x,y,z);p.add(a);return a}
 function box(p,c,x,y,z,w,h,d,r=0){
  let id=[w,h,d,r].join();return mesh(p,geo[id]??=(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)),c,x,y,z)
 }
 function cyl(p,c,x,y,z,r,h,axis='y',seg=32){
  let id='c'+[r,h,seg].join(),a=mesh(p,geo[id]??=new T.CylinderGeometry(r,r,h,seg),c,x,y,z)
  if(axis==='z')a.rotation.x=pi/2;if(axis==='x')a.rotation.z=pi/2;return a
 }
 function decal(p,str,x,y,z,w,h,rot=0,bg='#192836',fg='#fff'){
  const c=document.createElement('canvas');c.width=640;c.height=128
  const d=c.getContext('2d');d.fillStyle=bg;d.fillRect(0,0,640,128)
  d.fillStyle=fg;d.font='bold 84px Arial';d.textAlign='center';d.fillText(str,320,94,580)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const a=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);a.rotation.y=rot
 }
 function light(p,x,y,z,w,h,d){
  let a=box(p,new T.MeshStandardMaterial({color:0x4bffcb,emissive:0x22cc99}),x,y,z,w,h,d,.004);led.push(a)
 }
 function shadow(p,x,z,w,d,alpha){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),rad=ctx.createRadialGradient(64,64,4,64,64,64);rad.addColorStop(0,'#030c1b');rad.addColorStop(.48,'#030c1bac');rad.addColorStop(1,'#030c1b00')
  ctx.fillStyle=rad;ctx.fillRect(0,0,128,128)
  const a=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:alpha,depthWrite:false}),x,.002,z);a.rotation.x=-pi/2
 }
 const ag=group(scene),cv=group(scene),base=part(ag,0,[0,.26,0]),wheel=part(ag,1,[0,0,0]),sensor=part(ag,2,[0,.42,0]),deck=part(ag,3,[0,.71,0])
 shadow(ag,0,0,2.65,1.7,.52);shadow(cv,0,0,3.38,1.57,.29)
 box(base,ink,0,.268,0,1.47,.33,.87,.085)
 box(base,trim,0,.337,0,1.535,.19,.925,.063)
 box(base,white,0,.495,0,1.506,.217,.909,.047)
 box(base,ink,0,.602,0,1.43,.04,.865,.014)
 box(base,black,0,.424,0,1.52,.016,.919,.008)
 for(let side of [-1,1]){
  const a=group(base);if(side<0)a.rotation.y=pi
  box(a,ink,0,.485,.453,1.23,.115,.012,.005)
  for(let k=-1;k<=1;k++){
   box(a,white,k*.407,.492,.462,.399,.134,.02,.008)
   for(let j of [-1,1])cyl(a,bolt,k*.407+j*.175,.537,.475,.008,.006,'z',6)
  }
  for(let k=0;k<10;k++)box(a,black,.261+.031*k,.49,.474,.014,.054,.006,.002).rotation.z=-.23
  decal(a,'LY   /   AGV  01',-.348,.488,.474,.336,.067)
  box(a,black,0,.498,.478,.195,.045,.015,.005);light(a,0,.498,.488,.151,.013,.006)
  box(a,ink,0,.31,.459,1.26,.063,.012,.005)
  for(let j=0;j<9;j++)box(a,'#ffbc1a',-.553+j*.038,.311,.467,.017,.061,.006).rotation.z=-.44
  decal(a,'AUTOMATED    01',.398,.312,.467,.325,.049,0,'#132131','#edf2f6')
  const b=group(sensor);if(side<0)b.rotation.y=pi
  box(b,black,.75,.331,0,.039,.145,.61,.018)
  box(b,ink,.741,.506,0,.031,.097,.464,.013)
  light(b,.758,.513,0,.006,.022,.36)
  for(let j of [-1,1]){
   cyl(b,dark,.768,.326,j*.17,.048,.012,'x')
   cyl(b,black,.776,.326,j*.17,.034,.008,'x')
   cyl(b,'#2074ac',.782,.326,j*.17,.016,.004,'x')
   box(b,rubber,.738,.211,j*.309,.045,.055,.188,.016)
  }
  cyl(b,'#f3c135',.68,.599,.308,.049,.023);cyl(b,'#c02b15',.68,.628,.308,.032,.04)
  for(let j=-1;j<=1;j++){
   const r=j===0?.132:.093,x=j*.531
   let hub=group(wheel,x,r,side*.395);hub.userData.side=side;wheels.push([hub,r])
   cyl(hub,rubber,0,0,0,r,.108,'z')
   cyl(hub,dark,0,0,side*.055,r*.72,.012,'z')
   cyl(hub,alu,0,0,side*.065,r*.46,.014,'z')
   cyl(hub,ink,0,0,side*.075,r*.24,.01,'z',6)
   for(let k=0;k<6;k++)cyl(hub,bolt,Math.cos(k*pi/3)*r*.57,Math.sin(k*pi/3)*r*.57,side*.065,.009,.008,'z',6)
   shadow(ag,x,side*.4,.47,.31,.62)
  }
 }
 function conveyor(p,n,first,w,rolling){
  for(let j=0;j<n;j++){
   const x=first+j*.116,a=group(rolling,x,.735,0);rollers.push(a)
   cyl(a,steel,0,0,0,.045,.681,'z')
   for(let d of [-1,1]){
    cyl(a,ink,0,0,d*.339,.045,.015,'z')
    cyl(a,bolt,0,0,d*.362,.017,.031,'z',6)
    box(a,dark,0,.0447,d*.306,.008,.0006,.04)
    cyl(p,dark,x,.735,d*.398,.014,.008,'z',6)
   }
  }
  for(let d of [-1,1]){
   box(p,ink,0,.677,d*.377,w,.157,.042,.011)
   box(p,alu,0,.755,d*.378,w,.018,.047,.004)
   box(p,trim,0,.641,d*.399,w-.01,.037,.006)
   box(p,steel,0,.599,d*.379,w,.017,.05)
   for(let k of [-1,1])box(p,white,k*(w/2-.05),.68,d*.407,.091,.15,.018,.006)
  }
 }
 conveyor(deck,13,-.696,1.51,deck)
 const legs=part(cv,5,[0,0,0]),rail=part(cv,6,[0,.25,0]),roll=part(cv,7,[0,.52,0]),det=part(cv,8,[.23,.87,0]),ctrl=part(cv,9,[0,.12,.49])
 conveyor(rail,18,-.986,2.08,roll)
 for(let k of [-1,1]){
  box(legs,dark,k*.823,.197,0,.053,.072,.721,.006)
  for(let d of [-1,1]){
   let a=group(legs,k*.823,0,d*.355)
   cyl(a,rubber,0,.016,0,.069,.032);cyl(a,steel,0,.071,0,.019,.086);cyl(a,bolt,0,.067,0,.033,.019,'y',6)
   box(a,alu,0,.343,0,.076,.495,.075,.005)
   box(a,dark,0,.344,d*.038,.016,.465,.003)
   box(a,ink,0,.533,d*.021,.135,.11,.101,.006)
   for(let t of [-1,1])cyl(a,bolt,t*.04,.537,d*.077,.012,.012,'z',6)
   shadow(cv,k*.823,d*.355,.42,.29,.65)
  }
  box(legs,steel,0,.248,k*.355,1.61,.051,.043)
  box(det,ink,.974,.79,k*.391,.046,.264,.043,.005)
  box(det,trim,.974,.907,k*.37,.093,.078,.068,.007)
  cyl(det,black,.974,.91,k*.332,.025,.023,'z')
  light(det,.974,.948,k*.37,.038,.012,.028)
 }
 box(ctrl,ink,-.35,.484,.402,.45,.24,.13,.02)
 box(ctrl,white,-.35,.486,.472,.434,.223,.026,.012)
 decal(ctrl,'LY / CV-02',-.405,.492,.487,.245,.057)
 for(let i=0;i<3;i++)light(ctrl,-.235+i*.036,.506,.489,.017,.033,.009)
 for(let i=0;i<4;i++)cyl(ctrl,black,-.482+i*.081,.357,.4,.022,.043)
 const bin=part(scene,4,[0,1.05,0])
 box(bin,blue,0,.804,0,.68,.048,.52,.017)
 for(let d of [-1,1]){
  box(bin,blue,0,1,d*.249,.673,.363,.022,.007);box(bin,blue,d*.329,1,0,.022,.36,.498,.006)
  box(bin,lip,0,1.177,d*.265,.724,.041,.035,.008);box(bin,lip,d*.348,1.177,0,.032,.041,.512,.006)
  for(let i=-3;i<=3;i++)box(bin,lip,i*.103,.982,d*.27,.013,.328,.023,.003)
  for(let i=-2;i<=2;i++)box(bin,lip,d*.347,.982,i*.106,.021,.328,.014,.003)
  box(bin,black,d*.36,1.092,0,.008,.056,.192,.004)
  box(bin,lip,0,1.103,d*.265,.702,.022,.035)
  box(bin,lip,d*.346,1.103,0,.029,.022,.508)
  box(bin,white,0,.987,d*.281,.289,.122,.013,.006)
  decal(bin,'B-017  |||||',0,.987,d*.289,.259,.073,d>0?0:pi,'#edf0ee','#163852')
 }
 let state={t:3.5,focus:2,part:-1,m:0,e:0,block:false},lastM=-1,lastP=-1,dirty=true
 let width=1,height=1
 function home(angle=.69,el=.48){
  let k=state.focus,len=[1.65,2.05,5.22][k],distance=Math.max(len/Math.min(1.55,width/height),[1.59,1.48,1.9][k])*(k===2?2.5:2.72)
  if(k===2)distance=Math.max(distance,5.65)
  orbit.target.set(0,k===1?.45:.56,0)
  camera.position.copy(orbit.target).addScaledVector(V(Math.sin(angle)*Math.cos(el),Math.sin(el),Math.cos(angle)*Math.cos(el)),distance)
  camera.zoom=1/(1+state.e*(k===0?.5:.38));camera.updateProjectionMatrix();orbit.update();dirty=true
 }
 function resize(){let was=width/height;width=host.clientWidth||1;height=host.clientHeight||1;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();if(Math.abs(was-camera.aspect)>.1)home();dirty=true}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();home()
 const ray=new T.Raycaster();let start
 canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
 canvas.onpointerup=e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
  const b=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  for(let hit of ray.intersectObjects(scene.children,true)){
   let a=hit.object,k=-1,vis=true
   while(a){if(!a.visible)vis=false;if(a.userData.k!=null)k=a.userData.k;a=a.parent}
   if(vis&&k>=0){pick(k);break}
  }
 }
 orbit.addEventListener('change',()=>dirty=true)
 function draw(opts={}){
  const prev=state
  state={...prev,...opts}
  if(state.focus!==prev.focus)home()
  if(!dirty&&Object.keys(opts).every(k=>state[k]===prev[k]))return
  let {focus,part:p,m,e,t,block}=state,u=sim(t,block)
  const tx=focus===0?-u.car:focus===1?-1.096:-(u.car-.77+2.18)/2
  ag.position.x=u.car+tx;cv.position.x=1.096+tx
  ag.visible=focus!==1;cv.visible=focus!==0
  bin.visible=focus===2||(focus===0&&u.x-u.car<1.06)||(focus===1&&u.x>-.3)
  if(lastM!==m){if(lastP>=0){for(let g of groups)g.traverse(a=>{if(a.userData.orig){a.material.dispose();a.material=a.userData.orig;delete a.userData.orig}});lastP=-1}[trim,white,ink].forEach((a,i)=>a.color.set(palettes[m][i]));lastM=m}
  if(lastP!==p){
   for(let g of groups)g.traverse(a=>{if(a.material?.isMeshStandardMaterial){
    const on=g.userData.k===p
    if(on&&!a.userData.orig){a.userData.orig=a.material;a.material=a.material.clone();a.material.emissive.set('#058caa')}
    if(!on&&a.userData.orig){a.material.dispose();a.material=a.userData.orig;delete a.userData.orig}
   }})
   lastP=p
  }
  for(let a of groups)a.position.copy(a.userData.v).multiplyScalar(e)
  bin.position.x=u.x+tx
  for(let [a,r] of wheels){a.rotation.z=-u.car/r;a.position.z=(.395+e*.33)*a.userData.side}
  for(let a of rollers)a.rotation.z=-u.s/.045
  for(let a of led){a.material.emissive.set(block?'#fc4904':'#0ab993');a.material.color.set(block?'#ff8617':'#47fadb')}
  camera.zoom=1/(1+e*(focus===0?.5:.38));camera.updateProjectionMatrix()
  orbit.target.y=(focus===1?.45:.52)+e*.39
  orbit.update();renderer.render(scene,camera);dirty=false
 }
 return {draw,home,canvas,camera,orbit,groups,renderer,dispose(){ro.disconnect();orbit.dispose();scene.traverse(a=>{a.geometry?.dispose();a.material?.map?.dispose();a.material?.dispose()});scene.environment.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}}
}
