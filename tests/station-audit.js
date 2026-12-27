// Executed inside the built site by audit_stations.py. No renderer mocks.
async ({id,quality,render})=>{
 const {processBook:{routes}}=await import('/process/routes.js')
 const {line,prepare,plan}=await import('/process/line.js')
 if(!id){
  if(Object.keys(routes).sort().join()!==Object.keys(plan).sort().join())throw Error('工艺路线与模型索引不一致')
  return Object.keys(routes)
 }
 const {steps}=routes[id],engine=line(),entries=plan[id]
 await prepare(id)
 engine.load(id,quality)
 if(engine.quality!==quality)throw Error('模型档次未切换 '+id)
 if(engine.cells.length!==steps.length||entries.length!==steps.length)throw Error('工位数量不符 '+id)
 const rows=[]
 const seen=new Set()
 function inspect(cell){
  cell.p.updateWorldMatrix(true,true)
  const pose=[]
  let triangles=0,meshes=0
  function finite(arr){
   for(const n of arr)if(!Number.isFinite(n))throw Error('坐标非有限值 '+id)
  }
  cell.carrier?.updateWorldMatrix(true,true)
  for(const root of [cell.f,cell.m,cell.carrier])root?.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   if(!seen.has(g)){
    seen.add(g)
    for(const a of Object.values(g.attributes))finite(a.array)
    if(!g.attributes.position.count)throw Error('空几何体 '+id)
    if(g.index)for(const i of g.index.array)if(i>=g.attributes.position.count)throw Error('顶点越界 '+id)
   }
   finite(o.matrixWorld.elements)
   pose.push(o.id,...o.matrixWorld.elements,o.material.opacity,o.material.color?.getHex()??0)
   if(o.isInstancedMesh){
    finite(o.instanceMatrix.array)
    for(const n of o.instanceMatrix.array)pose.push(n)
   }
   triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
   meshes++
  })
  if(!meshes||!triangles)throw Error('工位无可见结构 '+id)
  return {pose,triangles,meshes}
 }
 const same=(a,b)=>a.length===b.length&&a.every((n,k)=>Math.abs(n-b[k])<1e-6)
 for(const [i,cell] of engine.cells.entries()){
  const {code,input,output,machine}=entries[i]
  if(code!==id+'-'+String(i+1).padStart(2,'0')||!input||!output||!machine||
     (i&&entries[i-1].output!==input)||!steps[i].slice(0,4).every(Boolean))throw Error('交接信息不完整 '+code)
  engine.show(i,true)
  engine.compare(true)
  if(engine.specimens.children.length!==2)throw Error('缺物料 '+code)
  engine.compare(false)
  engine.seek(i)
  const start=inspect(cell)
  let animated=false,triangles=0,meshes=0
  for(const u of [.16,.38,.63,.89,1,.5]){
   engine.seek(i+u)
   const v=inspect(cell)
   animated ||= !same(start.pose,v.pose)
   triangles=Math.max(triangles,v.triangles)
   meshes=Math.max(meshes,v.meshes)
  }
  const closed=inspect(cell).pose
  engine.separate(.4)
  inspect(cell)
  engine.separate(1)
  const spread=!same(closed,inspect(cell).pose)
  engine.separate(0)
  const restored=same(closed,inspect(cell).pose)
  const row={code,title:steps[i][1],machine,triangles,meshes,animated,spread,restored}
  if(render)row.preview=engine.preview(i,[.62,.53,1]).toDataURL('image/webp',.83).split(',')[1]
  rows.push(row)
 }
 return rows
}
