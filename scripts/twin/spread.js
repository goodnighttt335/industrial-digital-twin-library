import * as T from 'three'
import {instanceOwners,instanceRoles,mechanism} from './kit.js'
const V=(...a)=>new T.Vector3(...a)
const smooth=(v,d)=>T.MathUtils.smoothstep(v,d,1)
export function motion(parts){
 const plan=parts.map(([o,dir,delay=0])=>[o,o.position.clone(),dir,delay])
 return v=>{for(const [o,start,dir,d] of plan)o.position.copy(start).addScaledVector(dir,smooth(v,d))}
}
export function spreadCell(cell,collect){
 const parts=[]
 cell.p.traverse(o=>{
  const {split,dir}=o.userData
  if(split)parts.push([o,V(...split.slice(0,3)),split[3]])
  else if(dir?.isVector3)parts.push([o,dir])
 })
 if(parts.length)return motion(parts)
 // Build once at the paused pose. All members of a source subassembly
 // receive one world-space translation, even across material batches.
 const bins=new Map(),batches=new Set(),rows=[]
 cell.p.updateWorldMatrix(true,true)
 const base=cell.p.getWorldPosition(V())
 for(const root of [cell.f,cell.m])root.traverseVisible(o=>{
  if(!o.isMesh)return
  let owner=o
  while(owner.parent!==root)owner=owner.parent
  const inst=o.isInstancedMesh,owners=instanceOwners.get(o)
  if(inst)batches.add(o)
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  const inverse=new T.Matrix3().setFromMatrix4(inst?o.matrixWorld:o.parent.matrixWorld).invert()
  for(let i=0;i<(inst?o.count:1);i++){
   const start=inst?new T.Matrix4():o.position.clone()
   if(inst)o.getMatrixAt(i,start)
   const world=inst?o.matrixWorld.clone().multiply(start):o.matrixWorld
   const box=o.geometry.boundingBox.clone().applyMatrix4(world).translate(base.clone().negate())
   const key=owner!==o?owner.id:owners?.[i]??Symbol()
   if(!bins.has(key))bins.set(key,new T.Box3())
   bins.get(key).union(box)
   const role=instanceRoles.get(o)?.[i]||mechanism(o)
   rows.push({o,i,start,inverse,box,key,role,moving:root===cell.m})
  }
 })
 const bounds=new T.Box3()
 for(const b of bins.values())bounds.union(b)
 const mid=bounds.getCenter(V()),size=bounds.getSize(V())
 function travel(b){
  const c=b.getCenter(V()).sub(mid),d=b.getSize(V())
  const x=c.x/Math.max(.01,size.x),z=c.z/Math.max(.01,size.z),y=c.y/Math.max(.01,size.y)
  if(y>.21||d.x>size.x*.68&&y>.05)return [V(0,1.24,0),0]
  if(y<-.32)return [V(0,0,0),0]
  if(Math.abs(x)>.18&&Math.abs(x)>=Math.abs(z)*.88)return [V(Math.sign(x)*1.06,.25,0),.1]
  if(Math.abs(z)>.17)return [V(0,.25,Math.sign(z)*.95),.13]
  return [V(0,.55,0),.22]
 }
 for(const row of rows){
  let [dir,delay]=travel(bins.size<2?row.box:bins.get(row.key))
  if(row.role==='screen')dir=V(.13,.56,0)
  if(row.role==='spring')dir=V(0,.23,0)
  if(row.role==='hopper')dir=V(-.48,.97,0)
  if(row.role==='bench')dir=V(0,.22,0)
  if(row.role==='frame')dir=V(0,0,0)
  if(row.role==='panel')dir=V(.52,.15,.68)
  if(row.role==='belt')dir=V(0,.33,0)
  if(row.role==='motor')dir=V(dir.x*.42,.47,.88)
  if(row.role==='guard')dir=V(0,.22,-.62)
  if(row.role==='gauge')dir=V(dir.x*.35,.48,.48)
  if(row.role==='manifold')dir=V(0,.16,.76)
  if(row.role==='piping')dir=V(dir.x*.55,.52,dir.z*.45)
  if(row.role==='flange')dir=V(dir.x*.4,.36,dir.z*.4)
  if(row.role==='filter')dir=V(dir.x*.42,.62,0)
  if(row.role==='gantry')dir=V(0,.78,0)
  if(row.role==='press')dir=V(0,.88,0)
  if(row.role==='sensor')dir=V(0,.82,.25)
  if(row.role==='head')dir=V(0,.92,.18)
  if(row.role==='fillhead')dir=V(0,.72,.24)
  if(row.role==='bearing')dir=V(dir.x*.58,.08,dir.z*.38)
  dir=cell.zones?.get(row.o)?.[row.i]?.clone()||dir
  collect?.(row,dir)
  row.offset=dir.applyMatrix3(row.inverse);row.delay=delay
 }
 const m=new T.Matrix4()
 return v=>{
  for(const {o,i,start,offset,delay} of rows){
   const u=smooth(v,delay)
   if(o.isInstancedMesh){
    m.copy(start)
    m.elements[12]+=offset.x*u;m.elements[13]+=offset.y*u;m.elements[14]+=offset.z*u
    o.setMatrixAt(i,m)
   }else o.position.copy(start).addScaledVector(offset,u)
  }
  for(const o of batches){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.boundingBox=null}
 }
}
