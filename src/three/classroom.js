import {studio,finish} from './twin/finish.js'
import * as T from 'three'
import {cellModel} from './cell-models.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {enablePanAndTouch} from './shared/controls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {evaluate,problem,course} from './course-sim.js'
export function training(host,id,select){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.03,80)
 host.append(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,1.7))
 const orbit=new OrbitControls(cam,r.domElement);orbit.minDistance=1.3;orbit.maxDistance=19;orbit.maxPolarAngle=1.58
 enablePanAndTouch(T,orbit,{maxPanRadius:8})
 studio(T,scene,r,RoomEnvironment)
 function put(parent,a,x=0,y=0,z=0){parent.add(a);a.position.set(x,y,z);return a}
 const group=(p,...pos)=>put(p,new T.Group(),...pos)
 const parts=course[id].parts.map((s,i)=>{const g=group(scene);g.userData.id=i;return g}),[base,arm,sens,load]=parts
 const white='#e1e8ef',blue='#426675',orange='#f87519',ink='#152331',al='#98aabd',grey='#526373',rubber='#283745'
 const geo={},mats={}
 function piece(g,shape,c,x,y,z){
  return put(g,new T.Mesh(shape,c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,metalness:c===al?.9:.21,roughness:.46,roughnessMap:finish(c===al?"steel":"paint"),map:finish(c===al?"steel":"paint")})),x,y,z)
 }
 function box(g,c,x,y,z,w,h,d,b=0){
  const k=[w,h,d,b].join()
  return piece(g,geo[k]??=(b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d)),c,x,y,z)
 }
 function tube(g,c,x,y,z,r,h,axis='y'){
  const k='c'+r+','+h
  const a=piece(g,geo[k]??=new T.CylinderGeometry(r,r,h,24),c,x,y,z)
  if(axis==='x')a.rotation.z=1.5708
  if(axis==='z')a.rotation.x=1.5708
  return a
 }
 function shade(p,x,z,w,d){
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
  grad.addColorStop(0,'#13283bcd');grad.addColorStop(.5,'#14273975');grad.addColorStop(1,'#14273900');ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
  const a=piece(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,.001,z);a.rotation.x=-Math.PI/2;a.userData.ignore=true
 }
 function feet(p,x,z,h){
  box(p,al,x,h/2+.05,z,.062,h-.1,.062)
  box(p,grey,x,h/2+.05,z+.032,.014,h-.1,.003)
  tube(p,ink,x,.015,z,.063,.03);tube(p,al,x,.066,z,.018,.092)
  box(p,ink,x,h-.07,z,.105,.13,.078,.007)
  shade(p,x,z,.43,.33)
 }
 function bin(g,c){
  const a=group(g)
  box(a,c,0,.129,0,.34,.258,.389,.014)
  box(a,c,0,.248,0,.356,.034,.411,.008)
  box(a,ink,0,.267,0,.307,.004,.361)
  for(let i of [-1,1]){
   for(let j=-2;j<3;j++){
    box(a,c,.066*j,.122,i*.198,.009,.222,.014)
    box(a,c,i*.17,.122,.076*j,.014,.22,.009)
   }
   box(a,white,0,.134,i*.208,.148,.071,.008)
   for(let j=0;j<10;j++)box(a,ink,(j-4.5)*.012,.134,i*.213,j%2?.005:.008,.045,.003)
   box(a,ink,i*.18,.19,0,.009,.03,.117)
  }
  return a
 }
 function belt(g,x,z,w,d){
  box(g,rubber,x,.638,z,w,.064,d,.022)
  for(let j of [-1,1]){
   box(g,white,x,.57,z+j*(d/2+.012),w,.14,.043,.008)
   box(g,blue,x,.535,z+j*(d/2+.035),w-.016,.048,.004)
   for(let i of [-1,1]){
    const X=x+i*(w/2-.23)
    feet(g,X,z+j*(d/2-.018),.55)
    box(g,al,X,.23,z,.055,.05,d-.05)
    tube(g,ink,x+i*(w/2-.062),.588,z+j*(d/2+.04),.035,.019,'z')
   }
   for(let k=0;k<11;k++)tube(g,grey,x+(k-5)*w/13,.592,z+j*(d/2+.036),.009,.009,'z')
  }
  shade(g,x,z,w*1.4,d*2.1)
 }
 const leds=[],bins=[],stripes=[]
 function led(g,x,y,z){const m=box(g,new T.MeshStandardMaterial(),x,y,z,.054,.023,.02,.003);leds.push(m)}
 let beam,drawCell
 if(id>=3){drawCell=cellModel(id,{parts,box,tube,group,shade,feet,white,blue,orange,ink,al,grey,rubber})}
 else if(id===0){
  shade(base,0,0,2.24,1.87)
  box(base,ink,0,.115,0,1.36,.17,1.03,.025)
  box(base,blue,0,.204,0,1.33,.043,1.01)
  for(let i of [-1,1]){
   for(let j of [-1,1]){
    box(base,al,i*.534,1.19,j*.36,.102,2.03,.094)
    box(base,ink,i*.534,1.19,j*.41,.035,2.03,.009)
    box(base,grey,i*.534,.324,j*.36,.146,.2,.135,.008)
    box(arm,blue,i*.463,0,j*.36,.054,.225,.11)
   }
   box(base,white,i*.534,2.187,0,.14,.134,.891)
   tube(base,ink,i*.573,1.238,0,.03,1.9)
   box(base,ink,i*.52,.967,-.36,.072,1.34,.085)
   box(sens,orange,.546,i>0?1.609:.372,.439,.125,.11,.116,.009)
   led(sens,.546,i>0?1.61:.37,.502)
  }
  box(base,white,0,2.19,0,1.24,.131,.64,.017)
  box(base,blue,0,2.207,.325,1.05,.065,.021)
  box(base,ink,0,2.324,0,.6,.15,.363,.018)
  for(let j=-4;j<=4;j++)box(base,al,.053*j,2.33,.186,.019,.097,.011)
  box(arm,ink,0,0,0,.924,.125,.84,.014)
  box(arm,orange,0,-.012,.419,.91,.049,.014)
  for(let j=-3;j<=3;j++)tube(arm,al,j*.114,.068,0,.044,.74,'z')
  bins.push(bin(load,blue))
 }else if(id===1){
  belt(base,0,0,5.94,.65)
  for(let i of [-1,1]){
   box(arm,grey,0,.809,i*.39,.077,.427,.066)
   box(sens,orange,0,.85,i*.342,.121,.121,.093,.009)
   tube(sens,ink,0,.85,i*.288,.039,.034,'z')
  }
  box(arm,al,0,1.044,0,.081,.065,.851)
  box(sens,ink,0,1.169,0,.416,.198,.144,.02)
  for(let i=-1;i<=1;i++)led(sens,i*.095,1.18,.076)
  beam=tube(sens,new T.MeshBasicMaterial({color:'#f84e39'}),0,.85,0,.006,.55,'z')
  for(let i=0;i<3;i++)bins.push(bin(load,[blue,orange,'#00a590'][i]))
  for(let i=0;i<24;i++)stripes.push(box(base,grey,0,.671,0,.01,.001,.61))
 }else{
  belt(base,-.6,-.33,2.23,.67)
  box(sens,ink,0,.575,.59,.74,.136,1.08,.01)
  for(let i of [-1,1]){
   box(sens,white,i*.355,.602,.59,.046,.11,1.09)
   for(let j of [-1,1])feet(sens,i*.298,.59+j*.386,.54)
  }
  for(let j=0;j<10;j++)tube(sens,al,0,.622,.114+j*.105,.048,.657,'x')
  shade(sens,0,.59,1.3,1.84)
  for(let i of [-1,1]){
   feet(base,.26*i,-.964,.736)
   box(base,al,.26*i,.548,-.8,.055,.062,.49)
  }
  box(base,blue,0,.816,-.987,.646,.184,.354,.02)
  for(let i of [-1,1]){
   tube(arm,al,i*.142,.81,-.717,.031,.364,'z')
   tube(arm,grey,i*.142,.81,-.857,.045,.187,'z')
  }
  box(arm,orange,0,.819,-.579,.435,.206,.06,.011)
  box(arm,ink,0,.814,-.544,.396,.16,.013)
  bins.push(bin(load,blue))
 }
 let dirty=true,picked=-1,stamp='',exp=false
 const tints=new Map()
 function home(a=id===1?.38:id===3?.27:id===4?.46:id===5?-.36:id===6?.33:.65,b=id===3?.26:.36){
  const width=[2.12,6.66,3.65,4.24,3.62,2.99,3.5][id],height=[2.99,2.52,2.43,2.82,3.66,3.35,3.55][id]
  const d=Math.max(width/cam.aspect,height)*2.27*(exp?1.23:1)
  orbit.maxDistance=d*2
  orbit.target.set(id===2?-.39:0,[1.18,.56,.56,.96,1.275,1.164,1.235][id],0)
  cam.position.copy(orbit.target).addScaledVector(new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),d)
  orbit.update();dirty=true
 }
 function size(){const w=host.clientWidth||1,h=host.clientHeight||1;r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();home()}
 orbit.addEventListener('change',()=>dirty=true)
 const observer=new ResizeObserver(size);observer.observe(host);size()
 const ray=new T.Raycaster()
 let down
 r.domElement.onpointerdown=e=>down=[e.clientX,e.clientY]
 r.domElement.onpointerup=e=>{
  if(!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>5)return
  const rect=r.domElement.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam)
  for(const h of ray.intersectObjects(parts,true)){
   if(h.object.userData.ignore||!h.object.visible)continue
   let m=h.object;while(m&&m.userData.id==null)m=m.parent
   if(m){select(m.userData.id);break}
  }
 }
 function draw(t,k=-1,e=0){
  const p=evaluate(id,t),key=[t,k,e].join()
  if(!dirty&&key===stamp)return p
  if(exp!==(e>0)){exp=e>0;home()}
  if(picked!==k){
   for(const [m,old] of tints){m.material.dispose();m.material=old}tints.clear()
   if(k>=0)parts[k].traverse(m=>{if(m.material?.emissive&&!leds.includes(m)){tints.set(m,m.material);m.material=m.material.clone();m.material.emissive.set('#00849d')}})
   picked=k
  }
  if(drawCell)drawCell(p,e)
  else if(id===0){
   arm.position.set(0,.37+1.24*p.h,.92*e);load.position.set(0,arm.position.y+.112+.57*e,.92*e)
   sens.position.x=.45*e
  }else if(id===1){
   bins.forEach((b,i)=>b.position.set(p.x[i],.67+.71*e,0))
   arm.position.x=-.68*e;sens.position.x=.48*e;beam.visible=!p.flags[0]
   stripes.forEach((v,j)=>v.position.x=-2.95+((j*.246+t*.34)%5.9))
  }else{
   arm.position.z=p.push-.46*e
   arm.children.slice(0,4).forEach((c,j)=>{c.scale.y=1+p.push/(j%2?.187:.364);c.position.z=(j%2?-.857:-.717)-p.push/2})
   load.position.set(p.x,.67+.49*e,p.z-.33);sens.position.z=.42*e
  }
  leds.forEach((m,i)=>m.material.emissive.set(p.flags[id===1?i+1:i]?'#00ed88':'#000000'))
  leds.forEach(m=>m.material.color.set('#142e32'))
  r.render(scene,cam);dirty=false;stamp=key;return p
 }
 return {home,draw,canvas:r.domElement,dispose(){observer.disconnect();orbit.dispose();r.dispose();r.domElement.remove()}}
}
export {evaluate,problem,course}
