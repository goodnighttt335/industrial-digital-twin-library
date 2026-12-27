// Executed inside the built site by audit_stations.py. No renderer mocks.
async ({id,quality,render,plates})=>{
 const {processBook:{routes}}=await import('/process/routes.js')
 const {line,prepare,plan,stationParts}=await import('/process/line.js')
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
  const [step,title,product,observation,extra,side]=steps[i]
  const feed=i?steps[i-1][2]:routes[id].raw
  const parts=stationParts(cell,id,{key:code,step,title,input:feed,output:product,observation,side,extra})
  if(!parts.length||parts.some(p=>!p.name||!p.desc||!p.items.length))throw Error('部件没有讲解或网格 '+code)
  if(quality==='fine'){
   let finished=0
   for(const root of [cell.f,cell.m])root.traverseVisible(o=>{
    if(!o.isMesh)return
    const m=o.material
    if(!m?.isMeshStandardMaterial||!m.map?.isDataTexture)return
    if(m.map===m.roughnessMap||m.map===m.bumpMap)throw Error('颜色与表面数据混用 '+code)
    if(!m.normalMap||!m.roughnessMap)return
    if(m.map.colorSpace!=='srgb'||m.normalMap.colorSpace||m.roughnessMap.colorSpace||
       m.normalMap===m.roughnessMap||m.map===m.normalMap)throw Error('材质纹理通道错误 '+code)
    finished++
   })
   if(!finished)throw Error('精细档缺少独立表面纹理 '+code)
  }
  const closed=inspect(cell).pose
  engine.separate(.4)
  inspect(cell)
  engine.separate(1)
  const spread=!same(closed,inspect(cell).pose)
  engine.separate(0)
  const restored=same(closed,inspect(cell).pose)
  const row={code,title,machine,triangles,meshes,parts:parts.length,animated,spread,restored}
  if(render)row.preview=engine.preview(i,[.62,.53,1]).toDataURL('image/webp',.83).split(',')[1]
  if(plates){
   const sheet=document.createElement('canvas')
   sheet.width=1460;sheet.height=538
   const c=sheet.getContext('2d')
   function text(str,x,y,size,color,width,weight=400){
    c.fillStyle=color;c.font=weight+' '+size+'px "Microsoft YaHei",sans-serif';c.fillText(str,x,y,width)
   }
   c.fillStyle='#edf4fa';c.fillRect(0,0,1460,538)
   c.fillStyle='#123154';c.fillRect(0,0,1460,88)
   c.fillStyle='#fff';c.fillRect(0,480,1460,58)
   text(code.toUpperCase()+'    '+title,32,41,28,'white',1110,700)
   text(routes[id].title+'   /   '+step+'   ·   教学示意，非工程尺寸',32,71,17,'#bfd7ea',1120)
   text('良夜工业    /    '+(quality==='fine'?'精细':'流畅'),1236,51,17,'#bfd7ea',200)
   const views=[['正视',[0,0,1]],['侧视',[1,0,0]],['45° 斜俯视',[1,.72,1]]]
   for(const [j,[label,angle]] of views.entries()){
    const x=243+487*j
    c.drawImage(engine.preview(i,angle),x-229,89)
    c.textAlign='center'
    text(label,x,460,18,'#385676',350,600)
    c.textAlign='left'
   }
   text('物料交接    '+feed+'   →   '+product,32,519,20,'#0a6657',743,700)
   text('观察    '+observation,808,519,17,'#445970',625)
   row.plate=sheet.toDataURL('image/webp',.89).split(',')[1]
  }
  rows.push(row)
 }
 return rows
}
