// Run from the repository root with node tests/pump-train.mjs.
import assert from 'node:assert/strict'
import {Box3, Group, Matrix4, Raycaster, Vector3} from 'three'
import {consolidate} from '../src/three/refinery/hardware.js'
import {pumpTrain} from '../src/three/refinery/pumpTrain.js'
import {buildAt} from '../src/three/twin/precision.js'
import {motion} from '../src/three/twin/spread.js'

// Only the skid and motor nameplates need a canvas. No drawing or renderer is emulated.
globalThis.document={createElement(tag){
  assert.equal(tag,'canvas')
  return {getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})}
}}

const v=(...a)=>new Vector3(...a)
const eps=1e-5 // local coordinate round-off from merged float32 geometry
const joint=.002 // allowance at shaft shoulders and bearing faces, in model units
const near=(a,b,label,tolerance=eps)=>assert.ok(Math.abs(a-b)<=tolerance,`${label}: ${a} ≠ ${b}`)
const same=(a,b)=>a.elements.every((n,i)=>Math.abs(n-b.elements[i])<eps)
const bounds=g=>new Box3().setFromObject(g,true)
const meshes=g=>{
  const list=[]
  g.traverseVisible(o=>{if(o.isMesh)list.push(o)})
  return list
}
function triangles(g){
  let count=0
  for(const {geometry:geo} of meshes(g)){
    for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite),g.name)
    const vertices=geo.attributes.position.count
    if(geo.index)assert.ok(geo.index.array.every(i=>i<vertices),g.name)
    count+=(geo.index?.count??vertices)/3
  }
  assert.ok(count>0 && Number.isInteger(count),g.name)
  return count
}

// Verify a physical rim in the specified plane, even when a flange surrounds it.
// Checking the group's bounding box alone would miss shifted or tilted ports.
function rim(g,axis,centre,radius){
  const directions=new Set(),p=v()
  for(const o of meshes(g)){
    const attr=o.geometry.attributes.position
    for(let i=0;i<attr.count;i++){
      p.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld).sub(centre)
      if(Math.abs(p[axis])>eps)continue
      const a=axis==='x'?p.y:p.x
      if(Math.abs(Math.hypot(a,p.z)-radius)>eps)continue
      if(Math.abs(a)>.9*radius)directions.add(Math.sign(a))
      if(Math.abs(p.z)>.9*radius)directions.add(2*Math.sign(p.z))
    }
  }
  assert.equal(directions.size,4,`${g.name} 缺少与 ${centre.toArray()} 同轴的半径 ${radius} 端面`)
}

function run(fine,x,z){
  const root=new Group(),parts=new Map()
  function part(name,description,travel){
    assert.ok(name&&description&&!parts.has(name),name)
    const g=new Group()
    g.name=name
    root.add(g)
    parts.set(name,{g,travel:v(...travel)})
    return g
  }
  const {groups,origin,intake,outlet,tick}=buildAt(fine?'fine':'smooth',()=>{
    const train=pumpTrain(part,x,z,{fine})
    for(const g of train.groups){
      const before=triangles(g)
      consolidate(g)
      assert.equal(triangles(g),before,g.name+' 合批丢面')
    }
    return train
  })
  assert.equal(groups.length,10)
  assert.ok(new Set(groups).size===10&&root.children.every(g=>groups.includes(g)),'拆解组重复或缺失')
  assert.equal(parts.size,10)
  const get=name=>parts.get(name).g
  const bed=get('泵组底座'),casing=get('蜗壳与泵脚'),shaft=get('叶轮与泵轴')
  const housing=get('轴承架与轴封'),bearing=get('滚动轴承'),coupling=get('弹性联轴器')
  const guard=get('联轴器护罩'),motor=get('驱动电机')
  const local=(dx,y,dz=0)=>v(x+dx,y,z+dz)
  const snapshot=()=>{
    root.updateMatrixWorld(true)
    return new Map(meshes(root).map(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      return [o,o.matrixWorld.clone()]
    }))
  }
  tick(0)
  const home=snapshot()
  near(v(...origin).distanceTo(local(0,0)),0,'底座原点')
  near(v(...intake).distanceTo(local(-.956,.61)),0,'吸入口坐标')
  near(v(...outlet).distanceTo(local(-.56,1.069)),0,'排出口坐标')
  rim(casing,'x',v(...intake),.083)
  rim(casing,'y',v(...outlet),.08)
  // The volute skin used to continue straight across the discharge neck.
  // Follow both open passages in the bare casing, before inserting the impeller.
  for(const offset of [-.018,0,.018]){
    const path=[local(-.956,.61,offset),local(-.56+offset,.61,offset),
      local(-.56+offset,.745,.095),local(-.56+offset,.83,.102),
      local(-.56+offset,.98,.018),local(-.56+offset,1.069)]
    for(let i=1;i<path.length;i++){
      const delta=path[i].clone().sub(path[i-1])
      const ray=new Raycaster(path[i-1],delta.clone().normalize(),0,delta.length())
      assert.equal(ray.intersectObject(casing,true).length,0,'泵壳通道被封堵 '+i)
    }
  }
  rim(shaft,'x',local(-.165,.61),.036)
  rim(motor,'x',local(-.065,.61),.036)
  const seat=bounds(bearing),hub=bounds(coupling)
  rim(bearing,'x',v(seat.min.x,.61,z),.036)
  rim(bearing,'x',v(seat.max.x,.61,z),.036)
  // Probe the split plane itself. The top flange can extend beyond the rear cover.
  for(const side of [-1,1]){
    const face=(obj,dx,dir)=>new Raycaster(local(dx,.61,side*.18),v(dir,0,0))
      .intersectObject(obj,true)[0]?.point.x
    near(face(casing,-.38,-1),face(housing,-.47,1),'蜗壳与后盖接合',joint)
  }
  near(bounds(housing).max.x,seat.min.x,'轴承架与轴承接合',joint)
  assert.ok(seat.max.x<=hub.min.x+joint,'轴承和联轴器干涉')
  assert.ok(hub.min.x<bounds(shaft).max.x && hub.max.x>bounds(motor).min.x,'联轴器未跨接两轴端')
  assert.ok(bounds(shaft).max.x<bounds(motor).min.x,'轴端相撞')

  // Opposing vertical rays must hit the supporting plate and each foot at the same height.
  for(const [g,dx,dz] of [[casing,-.56,.184],[motor,.383,.18],[guard,-.115,.163]]){
    for(const sign of [-1,1]){
      const hit=(obj,y,dir)=>new Raycaster(local(dx,y,sign*dz),v(0,dir,0))
        .intersectObject(obj,true)[0]?.point.y
      const floor=hit(bed,.6,-1)
      near(floor,.326,g.name+' 安装板')
      near(hit(g,0,1),floor,g.name+' 脚面')
    }
  }

  tick(.027)
  const running=snapshot(),spinning=new Map()
  for(const g of groups){
    const turns=[]
    for(const o of meshes(g)){
      if(same(home.get(o),running.get(o)))continue
      const delta=new Matrix4().multiplyMatrices(running.get(o),home.get(o).clone().invert())
      for(const p of [local(0,.61),local(1,.61)])
        near(p.clone().applyMatrix4(delta).distanceTo(p),0,g.name+' 转轴偏移')
      turns.push(delta)
    }
    if(turns.length)spinning.set(g,turns)
  }
  assert.equal(spinning.size,4,'旋转总成数量不符')
  for(const g of [shaft,bearing,coupling,motor])assert.ok(spinning.has(g),g.name+' 应包含旋转部件')
  const rotation=spinning.get(shaft)[0]
  for(const g of [shaft,coupling,motor])assert.ok(spinning.get(g).every(d=>same(d,rotation)),g.name+' 转动不同步')
  assert.ok(spinning.get(bearing).some(d=>same(d,rotation)),'轴承内圈未随轴转动')
  const angle=m=>Math.atan2(m.elements[6],m.elements[5])
  assert.ok(spinning.get(bearing).some(d=>{
    const ratio=angle(d)/angle(rotation)
    return ratio>0&&ratio<1-eps
  }),'轴承保持架应同向低速公转')
  assert.ok(spinning.get(bearing).length<meshes(bearing).length,'轴承外圈应静止')
  tick(0)
  const spread=motion(groups.map(g=>[g,parts.get(g.name).travel,g.userData.delay]))
  spread(.5)
  for(const g of groups)assert.ok(g.position.length()>0&&g.position.length()<parts.get(g.name).travel.length(),g.name)
  spread(1)
  for(const [i,g] of groups.entries()){
    near(g.position.distanceTo(parts.get(g.name).travel),0,g.name+' 展开终点')
    for(const other of groups.slice(i+1))
      assert.ok(!bounds(g).intersectsBox(bounds(other)),g.name+' 展开后与 '+other.name+' 重叠')
  }
  spread(0)
  const restored=snapshot()
  for(const [o,m] of home)assert.ok(same(m,restored.get(o)),'复装或时钟复位失败')
  console.log('PASS',fine?'fine':'smooth',origin.join(', '),'ports, mounting, shaft, motion, batching, separation and reset')
}

for(const fine of [false,true]){
  run(fine,1.905,.992)
  run(fine,-2.15,-.7)
}
