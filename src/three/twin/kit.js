import {industrial} from './industrial.js'
import {precise,segments} from './precision.js'
import {finish} from './finish.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
export const ink='#41494f',navy='#354953',blue='#416776',trim='#6597a3',white='#d1d1c9',steel='#a1a5a5',alu='#d6d5ce',dark='#24282c',safety='#c07716',gold='#e6a634',green='#167e74',kraft='#bf844b',pulp='#c49661',wet='#946741',water='#48bbea'
const mats=new Map(),geo=new Map()
export function mat(c){
 if(c.isMaterial)return c
 const key=precise?'fine:'+c:c
 if(!mats.has(key)){
  const metal=[steel,alu,ink].includes(c),paint=[white,navy,blue,safety,gold,green].includes(c)
  // The stock colours are semantic codes. Dielectric coatings cover the metal below.
  if(precise){
   let material
   if(c===steel)material=industrial('#c1c6cb','brushed',.96,.31,.26)
   else if(c===alu)material=industrial('#d2d6d7','brushed',.92,.43,.19)
   else if(c===ink)material=industrial('#535e68','brushed',.86,.46,.18)
   else if(c==='#bf8646')material=industrial('#e6ae61','brushed',.95,.30,.24)
   else if(c===dark)material=industrial('#1e2327','cast',.01,.83,.09)
   else if(c===blue||c===navy)material=industrial(c===blue?'#245678':'#233e54','cast',.055,.41,.24)
   else if(c==='#959997')material=industrial('#9fa4a4','cast',.04,.87,.28)
   else material=industrial(c,'paint',.018,paint?.41:.83,paint?.14:.06)
   mats.set(key,material)
   return material
  }
  const tex=finish(metal?'steel':c==='#959997'?'floor':'paint')
  const rough=metal?(c===ink?.54:.39):paint?.49:.76
  const roughness=rough
  mats.set(key,new T.MeshStandardMaterial({color:c,metalness:metal?.91:paint?.22:.035,roughness,
   map:tex,roughnessMap:tex,bumpMap:tex,bumpScale:metal?.0012:paint?.00045:.0015}))

 }
 return mats.get(key)
}
function cached(key,create){if(!geo.has(key))geo.set(key,create());return geo.get(key)}
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
export function mesh(p,c,geom,x,y,z){
 const m=new T.Mesh(geom,mat(c));m.position.set(x,y,z);p.add(m);m.castShadow=m.receiveShadow=true;return m
}
export function b(p,c,x,y,z,w,h,d,r=0){
 const bevel=precise&&!r&&Math.min(w,h,d)>.045&&Math.max(w,h,d)<6*Math.min(w,h,d)
  &&[steel,alu,ink,blue,white,navy,dark].includes(c)
 const shape=r?cached([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,2,r))
  :bevel?cached('edge',()=>new RoundedBoxGeometry(1,1,1,1,.035)):cached('box',()=>new T.BoxGeometry())
 const o=mesh(p,c,shape,x,y,z);if(!r)o.scale.set(w,h,d);return o
}
export function cy(p,c,x,y,z,r,h,axis='y',bottom=1,N=48){
 N=segments(N)
 const g=cached('c'+bottom+','+N,()=>new T.CylinderGeometry(1,bottom,1,N))
 const o=mesh(p,c,g,x,y,z);o.scale.set(r,h,r)
 if(axis==='z')o.rotation.x=pi/2;if(axis==='x')o.rotation.z=-pi/2
 return o
}
export function ring(p,c,x,y,z,r,th,axis='y',arc=2*pi){
 const o=mesh(p,c,cached('ring'+[r,th,arc,precise],()=>new T.TorusGeometry(r,th,precise?10:8,segments(48),arc)),x,y,z)
 if(axis==='y')o.rotation.x=-pi/2;if(axis==='x')o.rotation.y=pi/2
 return o
}
export function rod(p,c,a,d,r=.04){
 const u=V(...a),v=V(...d),m=u.clone().lerp(v,.5),o=cy(p,c,...m.toArray(),r,u.distanceTo(v),'y',1,12)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return o
}
export function pipe(p,c,pts,r=.07){
 if(!mechanism(p)){const _r=group(p);_r.userData.mechanism='piping';p=_r}
 for(let i=1;i<pts.length;i++){
  rod(p,c,pts[i-1],pts[i],r)
  if(i<pts.length-1)mesh(p,c,cached('round'+precise,()=>new T.SphereGeometry(1,segments(16),precise?16:12)),...pts[i]).scale.setScalar(r)
 }
}
export function motor(p,x,y,z,r=.18,axis='z'){
 const m=group(p,x,y,z)
 m.userData.mechanism='motor'
 if(axis==='y')m.rotation.x=-pi/2;if(axis==='x')m.rotation.y=pi/2
 cy(m,blue,0,0,0,r,2.6*r,'z')
 const fins=precise?24:13
 for(let i=0;i<fins;i++){let a=i*2*pi/fins;b(m,navy,Math.sin(a)*r,Math.cos(a)*r,0,r*.15,r*.18,r*2).rotation.z=-a}
 for(let j of [-1,1])cy(m,navy,0,0,r*j*1.28,r*1.04,r*.22,'z')
 cy(m,ink,0,0,r*1.42,r*.7,r*.1,'z')
 for(let j=1;j<=4;j++)ring(m,steel,0,0,r*1.49,j*r*.151,r*.022,'z')
 for(let j=0;j<3;j++)b(m,navy,0,0,r*1.51,r*1.38,r*.064,.01).rotation.z=j*pi/3
 cy(m,steel,0,0,r*1.54,r*.14,.015,'z')
 b(m,blue,0,r,0,r,r*.6,r,.012)
 b(m,steel,0,r*1.32,0,r*1.04,.022,r*1.04)
 for(let j=0;j<8;j++){
  const a=j*pi/4
  cy(m,steel,Math.sin(a)*r*.86,Math.cos(a)*r*.86,r*1.43,r*.085,.024,'z',1,6)
 }
 cy(m,steel,r*.61,r,0,r*.16,r*.28,'x',1,6)
 if(precise){
  // End-bell lips, fan guard, terminal cover screws and strain relief.
  for(const s of [-1,1]){
   ring(m,steel,0,0,s*1.36*r,1.029*r,.028*r,'z')
   for(const t of [-1,1])cy(m,ink,s*.39*r,1.32*r+.015,t*.39*r,.059*r,.012,'y',1,6)
  }
  ring(m,alu,0,0,1.48*r,.687*r,.032*r,'z')
  cy(m,dark,.79*r,r,0,.113*r,.14*r,'x',1,16)
  cy(m,alu,.868*r,r,0,.14*r,.08*r,'x',1,6)
  cy(m,steel,0,0,-1.48*r,.21*r,.18*r,'z')
 }
 for(const s of [-1,1])b(m,ink,s*r*.64,-r*.91,0,r*.38,.052,1.85*r)
}
let displayMat
function panelDisplay(){
 if(displayMat)return displayMat
 if(typeof document==='undefined')return ink
 const screen=document.createElement('canvas');screen.width=384;screen.height=256
 const c=screen.getContext('2d')
 c.fillStyle='#121f28';c.fillRect(0,0,384,256)
 c.fillStyle='#30464e';c.fillRect(0,0,384,46)
 c.fillStyle='#f0f4ed';c.font='bold 25px monospace';c.fillText('SIM   /   HMI',17,32)
 for(let i=0;i<5;i++){
  c.fillStyle='#2b4250';c.fillRect(14,68+31*i,351,2)
  c.fillStyle=i===0?'#51c5af':'#45616a';c.fillRect(13+73*i,213,64,29)
 }
 c.lineWidth=5
 for(let j of [0,1]){
  c.strokeStyle=j?'#e3aa52':'#42d1c5';c.beginPath()
  for(let i=0;i<=140;i++)c.lineTo(16+2.5*i,176-50*j-42*smooth((i%71-12)/13)*smooth((59-i%71)/12))
  c.stroke()
 }
 const tex=new T.CanvasTexture(screen);tex.colorSpace=T.SRGBColorSpace
 return displayMat=new T.MeshBasicMaterial({map:tex,toneMapped:false})
}
export function panel(p,x,y,z){
 const m=group(p,x,y,z)
 m.userData.mechanism='panel'
 b(m,white,0,0,0,.45,.67,.25,.03);b(m,dark,0,.085,.13,.375,.31,.025)
 b(m,panelDisplay(),0,.085,.144,.331,.243,.005)
 for(let j=-1;j<=1;j++)cy(m,[green,ink,'#f4452f'][j+1],j*.115,-.16,.138,j===1?.047:.029,.05,'z')
 for(const i of [-1,1])for(const j of [-1,1])cy(m,steel,.193*i,.301*j,.129,.011,.012,'z',1,6)
 if(precise){
  for(const x of [-.115,0])ring(m,alu,x,-.16,.151,.035,.006,'z')
  for(const s of [-1,1]){
   b(m,ink,.222,s*.199,0,.014,.106,.09)
   cy(m,steel,.23,s*.199,0,.013,.111)
   for(let i=-3;i<=3;i++)b(m,navy,s*.225,i*.024,0,.009,.009,.128)
  }
  b(m,ink,0,.085,.14,.351,.265,.006)
  cy(m,ink,0,.739,0,.044,.021)
 }
 cy(m,gold,.115,-.16,.135,.066,.016,'z')
 cy(m,'#bd3026',.115,-.16,.176,.049,.042,'z')
 for(const j of [-1,1]){
  cy(m,steel,-.224,j*.201,0,.019,.095)
  cy(m,ink,j*.082,-.346,0,.032,.04,'y',1,6)
 }
 for(let j=0;j<4;j++)cy(m,ink,0,.515+j*.069,0,.043,.01)
 b(m,ink,0,-.26,.126,.32,.038,.009)
 for(let i=0;i<6;i++)b(m,alu,-.133+i*.038,-.26,.132,.018,.012,.004)
 rod(m,ink,[0,.32,0],[0,.54,0],.016)
 for(let j=0;j<3;j++)cy(m,[green,gold,'#d64426'][j],0,.55+j*.069,0,.041,.066)
}
export function rail(p,x,y,z,len,posts=4){
 if(!mechanism(p)){const _r=group(p);_r.userData.mechanism='guard';p=_r}
 for(let j=0;j<=posts;j++)rod(p,safety,[x+j*len/posts,y,z],[x+j*len/posts,y+.55,z],.023)
 for(let j of [.29,.55])rod(p,gold,[x,y+j,z],[x+len,y+j,z],.025)
 b(p,safety,x+len/2,y+.04,z,len,.08,.03)
}
export function feet(p,x,z,w,d,h,y=0){
 p=group(p);p.userData.mechanism='frame'
 for(let i of [-1,1])for(let j of [-1,1]){
 const u=x+i*(w/2-.1),v=z+j*(d/2-.1)
 b(p,ink,u,h/2+y,v,.116,h,.116);b(p,dark,u,.05+y,v,.225,.1,.225)
 }
 for(const i of [-1,1])for(const j of [-1,1]){
  const u=x+i*(w/2-.1),v=z+j*(d/2-.1)
  for(const side of [-1,1])cy(p,steel,u+.078*side,y+.112,v,.021,.03,'y',1,6)
  b(p,steel,u,y+.118,v,.147,.025,.147)
  b(p,steel,u,h*.8+y,v,.124,.026,.124)
 }
 if(precise)for(const i of [-1,1])for(const j of [-1,1]){
  const u=x+i*(w/2-.1),v=z+j*(d/2-.1)
  b(p,steel,u,y+h-.066,v,.177,.034,.177)
  b(p,navy,u,y+.161,v,.131,.05,.131)
  if(w>1.1&&h>.42){
   // Knee braces connect the underside of the table to its legs.
   const reach=Math.min(.26,h*.39)
   b(p,ink,u-i*reach/2,y+h-.055-reach/2,v,.057,reach*1.414,.069).rotation.z=i*pi/4
  }
 }
 b(p,navy,x,h+y,z,w,.095,d,.024)
}
export function belt(p,x,y,z,w=3.98,d=1.22){
 feet(p,x,z,w-.32,d-.09,y-.23)
 p=group(p);p.userData.mechanism='belt'
 b(p,dark,x,y-.065,z,w,.12,d,.044)
 for(let j of [-1,1]){
 for(const side of [-1,1]){
  const u=x+side*(w/2-.105),v=z+j*(d/2+.076)
  b(p,navy,u,y-.1,v,.194,.142,.037,.009)
  cy(p,steel,u,y-.1,v+j*.026,.057,.023,'z')
  cy(p,dark,u,y-.1,v+j*.043,.035,.019,'z',1,6)
  if(precise){
   ring(p,alu,u,y-.1,v+j*.038,.046,.005,'z')
   for(const t of [-1,1])cy(p,alu,u+.075*t,y-.1,v+j*.022,.012,.012,'z',1,6)
   cy(p,steel,u-side*.166,y-.1,v,.014,.14,'x',1,16)
   b(p,ink,u-side*.217,y-.1,v,.027,.084,.046)
   cy(p,alu,u-side*.251,y-.1,v,.024,.034,'x',1,6)
  }
 }
 b(p,ink,x,y-.18,z+j*(d/2+.023),w,.018,.094)
 for(let i=-3;i<=3;i++){
  const u=x+i*w/7
  b(p,steel,u,y-.241,z+j*(d/2-.03),.048,.146,.047)
  cy(p,steel,u,y-.104,z+j*(d/2+.076),.016,.024,'z',1,6)
 }
 b(p,steel,x,y-.105,z+j*(d/2+.018),w,.146,.065)
 for(let i=0;i<7;i++)cy(p,ink,x+(i-3)*w/7,y-.104,z+j*(d/2+.06),.025,.022,'z',1,8)
 }
 motor(p,x-w/2+.21,y-.134,z+d/2+.16,.1)
}
export function roll(p,x,y,r,len=1.68,c=steel,z=0){
 const m=group(p,x,y,z)
 m.userData.mechanism='roll'
 cy(m,c,0,0,0,r,len,'z',1,48)
 for(let j of [-1,1]){
  cy(m,ink,0,0,j*(len*.5+.018),r*.94,.04,'z')
  cy(m,alu,0,0,j*(len*.5+.044),r*.78,.035,'z')
  cy(m,navy,0,0,j*(len*.5+.105),Math.min(r*.48,.125),.17,'z')
  if(r>.18){
   if(precise){
    const neck=Math.min(r*.48,.125)
    cy(m,ink,0,0,j*(len*.5+.072),neck*1.14,.019,'z',1,24)
    ring(m,steel,0,0,j*(len*.5+.085),neck,.009,'z')
    ring(m,alu,0,0,j*(len*.5+.036),r*.887,.009,'z')
   }
   ring(m,steel,0,0,j*(len*.5+.063),r*.69,.009,'z')
   for(let a=0;a<8;a++)cy(m,ink,Math.cos(a*pi/4)*r*.62,Math.sin(a*pi/4)*r*.62,j*(len*.5+.071),.017,.021,'z',1,6)
  }
  b(m,safety,0,r*.55,j*(len*.5+.068),r*.12,r*.41,.016)
 }
 return m
}
// Merge rigid hardware per station. Moving joints retain separate local transforms.
// Preserve source assembly identity without retaining the removed meshes.
export const instanceOwners=new WeakMap(),instanceRoles=new WeakMap()
export function mechanism(o){
 for(let p=o;p;p=p.parent)if(p.userData.mechanism)return p.userData.mechanism
}
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),map=new Map()
 root.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||m.userData.live||m.material.transparent)return
  const key=m.geometry.uuid+m.material.uuid
  if(!map.has(key))map.set(key,[])
  map.get(key).push(m)
 })
 for(let list of map.values()){
  if(list.length<2)continue
  const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  instanceRoles.set(m,list.map(mechanism))
  instanceOwners.set(m,list.map(o=>{
   let node=o
   while(node.parent!==root)node=node.parent
   return node===o?null:node.id
  }))
  list.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()})
  m.castShadow=m.receiveShadow=true;root.add(m)
 }
}
export function arcShell(p,c,x,y,z,r,h,start=.95,arc=4.38){
 const m=mesh(p,c,cached('shell'+[start,arc,precise],()=>new T.CylinderGeometry(1,1,1,segments(64),1,true,start,arc)),x,y,z)
 m.material.side=T.DoubleSide;m.scale.set(r,h,r);return m
}
