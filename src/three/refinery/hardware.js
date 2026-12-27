import {industrial} from '../twin/industrial.js'
import {precise,segments} from '../twin/precision.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finish} from '../twin/finish.js'
export const pi=Math.PI,tau=pi*2,V=(...a)=>new T.Vector3(...a)
const cache=new Map()
function asset(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
function coat(c,m,r,t='steel'){
 const tex=finish(t)
 return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,map:tex,roughnessMap:tex,bumpMap:tex,bumpScale:t==='steel'?.00069:.00125,side:T.DoubleSide})
}
export const stainless=coat(0xb7babc,.92,.42),chrome=coat(0xe3e5e5,.9,.31),zinc=coat(0x898d91,.83,.52),graphite=coat(0x444c52,.78,.55),white=coat(0xe5e5dc,.35,.5,'paint'),blue=coat(0x35545f,.48,.51,'paint'),bronze=coat(0xb98545,.85,.41),dark=coat(0x222932,.3,.72,'paint'),yellow=coat(0xf1a22a,.41,.48,'paint'),red=coat(0xb42d1c,.34,.5,'paint'),floor=coat(0x7b8183,.1,.87,'floor'),oxide=coat(0x8b5333,.27,.93,'paint')
// Shared source materials also serve the dedicated refinery viewer. Keep them immutable.
const variants=new Map()
function polished(m){
 if(variants.has(m))return variants.get(m)
 const spec=m===stainless?[0xc2c9cd,'brushed',.96,.31,.24]:
  m===chrome?[0xe0e3e5,'brushed',.99,.20,.11]:
  m===zinc?[0x919aa4,'brushed',.88,.47,.31]:
  m===graphite?[0x495461,'cast',.78,.50,.13]:
  m===bronze?[0xe0a658,'brushed',.94,.32,.25]:
  m===blue?[0x235577,'cast',.06,.39,.26]:
  m===white?[0xe4e6e3,'paint',.015,.36,.13]:
  m===floor?[0x9ca2a5,'cast',.02,.83,.24]:
  m===dark?[0x24292f,'cast',.02,.78,.09]:
  m===oxide?[0x85462e,'cast',.27,.84,.28]:
  m===yellow||m===red?[m.color,'paint',.03,.37,.14]:null
 if(!spec)return m
 const material=industrial(...spec,T.DoubleSide)
 variants.set(m,material)
 return material
}
export function tankFinish(){
 return precise ? asset('tank-coating',()=>industrial(0xdee2e2,'cladding',.035,.4,.26,T.DoubleSide)) : white
}
export function group(p,x=0,y=0,z=0){const g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
export function mesh(p,m,g,x=0,y=0,z=0){
 const o=new T.Mesh(g,precise?polished(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o
}
export function box(p,m,x,y,z,w,h,d,r=0){
 const g=asset('b'+(r?[w,h,d,r]:''),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry())
 const a=mesh(p,m,g,x,y,z);if(!r)a.scale.set(w,h,d);return a
}
export function cyl(p,m,x,y,z,r,h,axis='y',N=48,bottom=1){
 N=segments(N)
 const a=mesh(p,m,asset('c'+[N,bottom],()=>new T.CylinderGeometry(1,bottom,1,N)),x,y,z)
 a.scale.set(r,h,r);orient(a,axis);return a
}
export function orient(a,axis){if(axis==='x')a.rotation.z=-pi/2;if(axis==='z')a.rotation.x=pi/2;return a}
export function ring(p,m,x,y,z,r,t,axis='y',N=64){
 N=segments(N)
 const a=mesh(p,m,asset('r'+[t/r,N],()=>new T.TorusGeometry(1,t/r,6,N)),x,y,z)
 a.scale.setScalar(r);if(axis==='y')a.rotation.x=pi/2;if(axis==='x')a.rotation.y=pi/2;return a
}
export function shell(p,m,x,y,z,r,h,a=0,arc=tau,th=.032){
 const g=asset('sh'+[r,h,a,arc,th],()=>{
  const path=[[r,0],[r,h],[r-th,h],[r-th,0],[r,0]].map(v=>new T.Vector2(...v))
  return new T.LatheGeometry(path,Math.ceil(112*arc/tau),a,arc)
 })
 return mesh(p,m,g,x,y,z)
}
export function cap(p,m,x,y,z,r,h,invert=false){
 const path=Array.from({length:33},(_,i)=>new T.Vector2(r*Math.cos(i*pi/64),h*Math.sin(i*pi/64)))
 const o=mesh(p,m,asset('head'+[r,h],()=>new T.LatheGeometry(path,96)),x,y,z)
 if(invert)o.rotation.z=pi
 return o
}
export function rod(p,m,from,to,r,N=12){
 const u=V(...from),v=V(...to),a=cyl(p,m,...u.clone().lerp(v,.5).toArray(),r,v.distanceTo(u),'y',N)
 a.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return a
}
export function path(points,R=.14){
 const pts=points.map(v=>V(...v)),curve=new T.CurvePath()
 let prev=pts[0]
 for(let i=1;i<pts.length-1;i++){
  const q=pts[i],r=Math.min(R,pts[i-1].distanceTo(q)*.41,pts[i+1].distanceTo(q)*.41)
  const a=q.clone().lerp(pts[i-1],r/q.distanceTo(pts[i-1])),b=q.clone().lerp(pts[i+1],r/q.distanceTo(pts[i+1]))
  curve.add(new T.LineCurve3(prev,a));curve.add(new T.QuadraticBezierCurve3(a,q,b));prev=b
 }
 curve.add(new T.LineCurve3(prev,pts.at(-1)));return curve
}
export function pipe(p,m,points,r=.06){
 const c=path(points,Math.max(.13,2.2*r))
 if(points.length===2)rod(p,m,...points,r,28)
 else mesh(p,m,new T.TubeGeometry(c,points.length*18,r,16,false))
 return c
}
export function bolt(p,x,y,z,r=.026,axis='y'){
 const g=orient(group(p,x,y,z),axis)
 cyl(g,chrome,0,.004,0,r*1.25,.009,'y',16)
 cyl(g,graphite,0,.019,0,r,.024,'y',6)
 cyl(g,stainless,0,.035,0,r*.61,.012,'y',12)
}
export function flange(p,x,y,z,r,axis='y',n=10){
 const g=orient(group(p,x,y,z),axis),d=r*1.67
 cyl(g,zinc,0,0,0,d,r*.94,'y',48)
 for(const j of [-1,1])ring(g,chrome,0,j*r*.4,0,d,.005)
 cyl(g,graphite,0,0,0,d+.003,.012)
 for(let i=0;i<n;i++){
  const a=tau*i/n,u=r*1.36*Math.cos(a),v=r*1.36*Math.sin(a)
  cyl(g,graphite,u,0,v,.151*r,1.37*r,'y',8)
  for(const j of [-1,1]){
   if(precise)cyl(g,zinc,u,j*r*.49,v,.235*r,.05*r,'y',16)
   cyl(g,chrome,u,j*r*(precise?.597:.55),v,.198*r,.182*r,'y',6)
  }
 }
 return g
}
export function valve(p,x,y,z,r=.087){
 const g=group(p,x,y,z)
 cyl(g,blue,0,0,0,r*1.42,r*3.7,'x')
 for(let i of [-1,1])flange(g,r*1.89*i,0,0,r,'x',8)
 cyl(g,zinc,0,r*.98,0,r*1.11,r*2.5,'y',24,1.24);cyl(g,stainless,0,2.14*r,0,1.33*r,.052)
 cyl(g,bronze,0,3.25*r,0,.022,r*2.13)
 for(let i of [-1,1])rod(g,graphite,[i*.82*r,2.23*r,0],[i*.18*r,3.61*r,0],.016)
 ring(g,red,0,4.37*r,0,1.39*r,.016,'y',32)
 for(let i=0;i<3;i++)box(g,red,0,4.37*r,0,2.68*r,.017,.018).rotation.y=i*pi/3
 cyl(g,chrome,0,r*4.42,0,.024,.052,'y',6)
}
export function label(p,text,x,y,z,w,h,bg='#132631',fg='#f0eadb'){
 const mat=asset('plate'+[text,bg,fg],()=>{
  const c=document.createElement('canvas');c.width=768;c.height=256
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,256)
  ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(10,10,748,236)
  ctx.font='bold 140px Arial';ctx.fillStyle=fg;ctx.textAlign='center';ctx.fillText(text,384,180,695)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  return new T.MeshStandardMaterial({map:tex,roughness:.47,metalness:.16})
 })
 box(p,graphite,x,y,z,w+.018,h+.018,.035,.007)
 mesh(p,mat,new T.PlaneGeometry(w,h),x,y,z+.019)
 for(let i of [-1,1])for(let j of [-1,1])cyl(p,chrome,x+i*(w/2-.018),y+j*(h/2-.018),z+.023,.009,.01,'z',8)
}
export function manway(p,x,y,z,r=.159){
 cyl(p,stainless,x,y,z,r,.254,'z')
 flange(p,x,y,z+.139,r,'z',16)
 cyl(p,zinc,x,y,z+.145+r*.46,r*1.11,.032,'z',64)
 pipe(p,graphite,[[x-.059,y,z+.16+r*.46],[x-.059,y,z+.225+r*.46],[x+.059,y,z+.225+r*.46],[x+.059,y,z+.16+r*.46]],.012)
 
}
export function ladder(p,x,y,z,h){
 for(let j of [-1,1]){
  box(p,graphite,x+j*.162,y+h/2,z,.033,h,.041)
  for(let yy=.19;yy<h;yy+=.88)box(p,zinc,x+j*.162,y+yy,z-.098,.044,.044,.21)
 }
 for(let yy=.11;yy<h;yy+=.155)rod(p,stainless,[x-.154,y+yy,z],[x+.154,y+yy,z],.014)
 if(h<1.4)return
 for(let yy=.92;yy<h;yy+=.455)ring(p,yellow,x,y+yy,z+.132,.229,.012,'y',32)
 for(let j=-2;j<=2;j++)box(p,graphite,x+.226*Math.sin(.74*j),y+(h+.92)/2,z+.132+.226*Math.cos(.74*j),.017,h-.92,.021)
}
export function rail(p,x,y,z,r,h=.33){
 for(const t of [h*.52,h])ring(p,yellow,x,y+t,z,r,.015)
 for(let i=0;i<Math.ceil(10*r);i++){
  const a=tau*i/Math.ceil(10*r)
  cyl(p,yellow,x+r*Math.cos(a),y+h/2,z+r*Math.sin(a),.014,h,'y',10)
 }
}
export function deck(p,x,y,z,r){
 shell(p,graphite,x,y-.045,z,r+.244,.065,0,tau,.238)
 ring(p,stainless,x,y+.019,z,r+.236,.014)
 rail(p,x,y+.021,z,r+.22)
 for(let a=0;a<8;a++){
  const g=group(p,x,y,z);g.rotation.y=a*pi/4
  rod(g,zinc,[0,-.265,r-.02],[0,-.046,r+.195],.021)
 }
}
export function skid(p,x,z,w,d){
 box(p,floor,x,.105,z,w,.21,d,.026)
 for(let j of [-1,1]){
  box(p,blue,x,.268,z+j*(d/2-.115),w-.16,.116,.126)
  for(let i of [-1,1])bolt(p,x+i*(w/2-.16),.33,z+j*(d/2-.115),.041)
 }
}
export function pump(p,x,z){
 const g=group(p,x,0,z);skid(g,0,0,1.93,.814)
 for(let i of [-1,1])box(g,graphite,.28,.387,i*.165,.824,.148,.136)
 cyl(g,blue,.31,.61,0,.267,.8,'x')
 for(let i=0;i<27;i++){
  const q=group(g,.3,.61,0);q.rotation.x=i*tau/27
  box(q,blue,0,.277,0,.69,.049,.016)
 }
 for(let j of [-1,1])cyl(g,graphite,.31+j*.408,.61,0,.29,.056,'x')
 cap(g,blue,.747,.61,0,.268,.09).rotation.z=-pi/2
 box(g,blue,.335,.934,0,.31,.16,.257,.023)
 for(let j of [-1,1])cyl(g,chrome,.34+j*.081,.934,.14,.04,.062,'z',8)
 cyl(g,yellow,-.236,.61,0,.142,.222,'x')
 for(let i=0;i<7;i++)ring(g,graphite,-.326+.031*i,.61,0,.142,.005,'x',32)
 cyl(g,blue,-.544,.61,0,.291,.376,'x')
 box(g,blue,-.53,.35,0,.328,.121,.45)
 flange(g,-.735,.61,0,.166,'x')
 cyl(g,stainless,-.874,.61,0,.083,.298,'x')
 cyl(g,blue,-.504,.927,0,.082,.28)
 flange(g,-.504,1.069,0,.082)
 label(g,'PUMP',.31,.609,.306,.345,.119)
}
export function dial(p,x,y,z){
 rod(p,bronze,[x,y,z],[x,y+.235,z],.024)
 cyl(p,graphite,x,y+.257,z,.122,.122,'z')
 cyl(p,white,x,y+.257,z+.065,.112,.012,'z')
 ring(p,chrome,x,y+.257,z+.072,.115,.009,'z')
 for(let n=-9;n<=9;n++){
  const a=n*.248
  box(p,graphite,x+.09*Math.sin(a),y+.257+.09*Math.cos(a),z+.074,.005,n%3?.011:.022,.005).rotation.z=-a
 }
 rod(p,red,[x,y+.257,z+.08],[x+.053,y+.306,z+.08],.006)
 cyl(p,graphite,x,y+.257,z+.084,.013,.009,'z')
 
}
// Static draw-call reduction within one pickable, movable part.
export function consolidate(parent){
 parent.updateWorldMatrix(true,true)
 const inv=parent.matrixWorld.clone().invert(),maps=new Map()
 parent.traverse(o=>{
  if(!o.isMesh||o.userData.moving||o.isInstancedMesh)return
  const key=o.material.uuid+!!o.geometry.index
  if(!maps.has(key))maps.set(key,[])
  maps.get(key).push(o)
 })
 for(let items of maps.values()){
  if(items.length<2)continue
  const pieces=items.map(o=>{
   const g=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))
   o.removeFromParent();return g
  })
  const all=mergeGeometries(pieces)
  if(all)mesh(parent,items[0].material,all)
  pieces.forEach(o=>o.dispose())
 }
}


