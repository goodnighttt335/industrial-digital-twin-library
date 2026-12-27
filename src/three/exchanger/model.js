import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi=Math.PI,tau=2*pi,axis=new T.Vector3(1,0,0)
export const points=[]
for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
 const y=j*.139*Math.sqrt(.75),z=(i+(j%2)*.5)*.139
 if(Math.hypot(y,z)<.75)points.push([y,z])
}
const pitch=24,studs=Array.from({length:pitch},(_,k)=>[.995*Math.cos((k+.5)*tau/pitch),.995*Math.sin((k+.5)*tau/pitch)])
export const info=[
 ['壳体与焊缝','01','卷制筒体','壳程介质在管外流动。剖切窗显示筒壁厚度，两侧环焊缝连接固定管板。'],
 ['前后管箱','02','弧形封头 · 单管程','两端轴向接管分别连通进、出口管箱。端盖内侧留有汇流空间。'],
 ['固定管板','03',points.length+' 孔 × 2','管板与筒体固定连接。各管口穿入孔内，两侧流体由管壁与管板分隔。'],
 ['换热管束','04',points.length+' 根直管','浅金色管子按三角形排列。端面可见空心管壁，管内的介质从一端通向另一端。'],
 ['折流板与拉杆','05','6 块弓形板','相邻板的缺口上下交替。壳侧流体绕过板边，横向掠过管束。四根拉杆支承板组。'],
 ['法兰紧固件','06','24 组 × 2 端','双头螺柱贯穿两侧法兰孔，端部配垫圈与六角螺母。放大查看外露螺纹。'],
 ['壳程接管','07','径向接管 × 2','上方和下方的开口通向壳内。接管根部有补强区，法兰端面有环形密封面。'],
 ['鞍式支座','08','固定端与滑动端','弧形垫板承托筒体，立板和加强筋将载荷传到底板。右侧长孔表示热伸长余量。'],
 ['铭牌与标记','09','E-204 · 示意编号','铭牌用四点固定。标识只用于区分教学模型，未标注设计压力、温度或制造认证。']
]
function texture(kind){
 let seed=8490
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const n=1024,c=document.createElement('canvas');c.width=c.height=n
 const ctx=c.getContext('2d'),img=ctx.createImageData(n,n),px=img.data
 for(let y=0;y<n;y++){
  let st=(noise()-.5)*(kind===0?40:11),grain=0,sy=Math.sin(y*.1)*3,row=y*n*4
  for(let x=0;x<n;x++){
   grain=grain*.96+(noise()-.5)*6
   let v=202+st+grain+(noise()-.5)*(kind?60:19)+sy
   let p=row+x*4
   px[p]=v;px[p+1]=v;px[p+2]=v;px[p+3]=255
  }
 }
 ctx.putImageData(img,0,0)
 for(let i=0;i<680;i++){
  const x=noise()*n,y=noise()*n
  ctx.strokeStyle=noise()>.52?'#20181024':'#ffffff42';ctx.lineWidth=noise()*.77
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+noise()*65,y+(noise()-.5)*21);ctx.stroke()
 }
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
import {industrial} from '../twin/industrial.js'
import {precise} from '../twin/precision.js'
export function assembly(embedded=false){
 const root=new T.Group(),parts=info.map(([name],id)=>{const g=new T.Group();g.name=name;g.userData.id=id;root.add(g);return g})
 const [shell,heads,plates,bundle,platesB,hardware,ports,support,tag]=parts
 // The precision route shares its textures. Avoid constructing two unused
 // 1024px canvases every time another station on this line is opened.
 const grain='cast', maps=new Map()
 function metal(color,m=.9,r=.4,kind='brushed'){
  if(precise)return industrial(color,kind,m>.65?m:.035,r,.22)
  if(!maps.has(kind)){
   const tex=texture(kind===grain?1:0)
   if(kind!==grain)tex.repeat.set(1.7,2.3)
   maps.set(kind,tex)
  }
  const map=maps.get(kind)
  return new T.MeshStandardMaterial({color,metalness:m,roughness:r,map,roughnessMap:map,bumpMap:map,bumpScale:kind===grain?.00065:.00035})
 }
 const ss=metal(0xa3aab1,.91,.48),light=metal(0xe3e3db,.93,.34),gun=metal(0x4e555a,.85,.5,grain),nut=metal(0x969b9f,.9,.4,grain),weld=metal(0x8a8173,.82,.51,grain),paint=metal(0x374953,.45,.54,grain),gold=metal(0xb88951,.91,.41),black=metal(0x262524,.1,.79,grain),edge=metal(0xd25123,.38,.49,grain)
 function group(p,x=0,y=0,z=0){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
 const motion=[]
 function shift(p,s,k){const g=group(p);motion.push([g,s,k]);return g}
 function mesh(p,m,g,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);p.add(o);return o}
 // Cavity shading in the tube pack and near the baffle roots.
 if(!embedded)gold.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 hxPoint;varying float insideTube;\n'+shader.vertexShader.replace('#include <project_vertex>',`insideTube=1.-step(.0435,length(position.yz));vec4 hxLocal=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   hxLocal=instanceMatrix*hxLocal;
   #endif
   hxPoint=(modelMatrix*hxLocal).xyz;
   #include <project_vertex>`)
  shader.fragmentShader='varying vec3 hxPoint;varying float insideTube;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float band=abs(mod(hxPoint.x,.696)-.348);
   float ao=(.29+.71*smoothstep(.54,.778,length(hxPoint.yz)))*(.38+.62*smoothstep(.01,.126,band));
   outgoingLight*=mix(ao,1.,smoothstep(2.64,2.85,abs(hxPoint.x)));
   outgoingLight*=mix(1.,.095+.905*smoothstep(2.812,2.855,abs(hxPoint.x)),insideTube);
   #include <opaque_fragment>`)
 }
 const machined=nut.clone()
 machined.flatShading=true;machined.roughness=.36
 const cache=new Map()
 function geom(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
 function box(p,m,x,y,z,w,h,d,r=.006){
  return mesh(p,m,geom('b'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r)),x,y,z)
 }
 // All profiles rotate about local +X. The final segment closes the bore.
 function turn(p,m,profile,x=0,y=0,z=0,n=96){
  const g=geom('l'+n+JSON.stringify(profile),()=>{
   const a=profile.concat([profile[0]]).map(([x,r])=>new T.Vector2(r,x))
   return new T.LatheGeometry(a,n).rotateZ(-pi/2)
  })
  return mesh(p,m,g,x,y,z)
 }
 function tube(p,m,x,y,z,len,r,ri,n=80){
  const h=len/2,c=Math.min(.004,(r-ri)*.24,h*.32)
  return turn(p,m,[[-h,ri],[-h,r-c],[-h+c,r],[h-c,r],[h,r-c],[h,ri]],x,y,z,n)
 }
 function torus(p,m,x,y,z,r,t,n=80){
  return mesh(p,m,geom('w'+[r,t,n],()=>new T.TorusGeometry(r,t,8,n).rotateY(pi/2)),x,y,z)
 }
 function drill(p,m,x,r,depth,holes,cut=0){
  const key='d'+[r,depth,holes.length,cut,holes[0]?.[2]]
  const g=geom(key,()=>{
   const shape=new T.Shape()
   const a=cut?Math.asin(.542/r):0
   if(cut){shape.absarc(0,0,r,pi-a,2*pi+a,false);shape.closePath()}
   else{
    shape.moveTo(r,0)
    for(let n=1;n<=160;n++)shape.lineTo(r*Math.cos(n*tau/160),r*Math.sin(n*tau/160))
    shape.closePath()
   }
   for(let [y,z,rh] of holes){
    if(cut&&y+rh>.541)continue
    let path=new T.Path();path.absarc(-z,y,rh,0,tau,true,12);shape.holes.push(path)
   }
   const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:14,steps:1})
   return g.translate(0,0,-depth/2).rotateY(pi/2)
  })
  const o=mesh(p,m,g,x);if(cut<0)o.rotation.x=pi;return o
 }
 const boltHoles=studs.map(([y,z])=>[y,z,.034])
 function port(p){
  tube(p,ss,.196,0,0,.402,.189,.158)
  turn(p,ss,[[.24,.188],[.24,.201],[.348,.245],[.353,.274],[.36,.274],[.36,.188]])
  torus(p,weld,.241,0,0,.191,.008)
  const holes=[[0,0,.158]]
  for(let n=0;n<12;n++){
   const a=tau*(n+.5)/12
   holes.push([Math.cos(a)*.293,Math.sin(a)*.293,.023])
  }
  drill(p,nut,.397,.336,.08,holes)
  tube(p,light,.443,0,0,.012,.242,.158)
  for(let n=0;n<5;n++)torus(p,ss,.449,0,0,.175+n*.014,.0012)
  torus(p,light,.432,0,0,.334,.002)
 }
 // Shell tessellated at the actual edges of each radial bore.
 const wall=new T.Group();shell.add(wall)
 const windowPanel=group(shell)
 function barrel(parent,lo,hi,a,b,portX=0){
  const geo=[],uv=[],normal=[]
  function point(x,t,r){return [x,r*Math.cos(t),r*Math.sin(t)]}
  function quad(pts,norms){
   for(let i of (pts[0][2]>.86?[0,2,1,2,0,3]:[0,1,2,2,3,0])){
    const [x,t,r]=pts[i];geo.push(...point(x,t,r));uv.push(x*.31,t*.54);normal.push(...norms[i])
   }
  }
  function side(x0,x1,t,u,inner=0){
   const r=inner?.849:.893,k=inner?-1:1
   const N=v=>[0,k*Math.cos(v),k*Math.sin(v)]
   quad([[x0[0],t,r],[x1[0],t,r],[x1[1],u,r],[x0[1],u,r]],[N(t),N(t),N(u),N(u)])
  }
  const N=Math.ceil((b-a)*51)
  for(let i=0;i<N;i++){
   const t=a+i*(b-a)/N,u=a+(i+1)*(b-a)/N
   const gap=v=>portX&&Math.sign(Math.cos(v))===-Math.sign(portX)?Math.sqrt(Math.max(0,.158**2-(.893*Math.sin(v))**2)):0
   for(let k=0;k<2;k++){
    if(!gap(t)&&!gap(u))side([lo,lo],[hi,hi],t,u,k)
    else{
     side([lo,lo],[portX-gap(t),portX-gap(u)],t,u,k)
     side([portX+gap(t),portX+gap(u)],[hi,hi],t,u,k)
    }
   }
  }
  const g=new T.BufferGeometry()
  for(let [k,array,count] of [['position',geo,3],['normal',normal,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(array,count))
  const mat=ss.clone();mat.side=T.DoubleSide
  mesh(parent,mat,g)
 }
 barrel(wall,-2.7,-1.89,0,tau,-2.294)
 barrel(wall,1.89,2.7,0,tau,2.294)
 barrel(wall,-1.89,1.89,2.028,tau+.09)
 barrel(windowPanel,-1.89,1.89,.09,2.028)
 const lip=group(shell)
 for(const t of [.09,2.028])box(lip,edge,0,.871*Math.cos(t),.871*Math.sin(t),3.78,.046,.004,.001).rotation.x=t
 for(const s of [-1,1]){
  const face=new T.RingGeometry(.849,.893,80,1,pi/2+.09,1.938).rotateY(pi/2)
  const m=edge.clone();m.side=T.DoubleSide;mesh(lip,m,face,s*1.89)
  const nozzle=group(ports,-2.294*s,.873*s)
  nozzle.rotation.z=s*pi/2
  port(nozzle);torus(nozzle,weld,0,0,0,.194,.014)
  torus(shell,weld,s*2.691,0,0,.895,.013,144)
  const seam=geom('weld',()=>{
   const pts=[]
   for(let i=0;i<768;i++){
    const a=i*tau/768,r=.895+.0016*Math.sin(a*192)
    pts.push(new T.Vector3(Math.cos(a*192)*.0014,r*Math.cos(a),r*Math.sin(a)))
   }
   return new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),768,.008,6,true)
  })
  mesh(shell,weld,seam,s*1.916)
 }
 function stud(p,back,y,z){
  tube(p,gun,.137,y,z,.422,.026,.0001,24)
  for(const sign of [-1,1]){
   const x=.137+sign*.138
   const side=sign<0?back:p
   tube(side,light,x+sign*.004,y,z,.009,.052,.027,32)
   tube(side,machined,x+sign*.031,y,z,.046,.049,.026,6).rotation.x=.17+z*4
   // A short helix on both exposed ends.
   const thread=geom('thread'+sign,()=>{
    const pts=[]
    for(let k=0;k<=100;k++){
     const a=sign*k*.1*pi
     pts.push(new T.Vector3(sign*(.054+k*.000175),.026*Math.cos(a),.026*Math.sin(a)))
    }
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts),100,.00164,5,false)
   })
   mesh(p,light,thread,x,y,z)
  }
 }
 for(const s of [-1,1]){
  const h=shift(heads,s,1.11),fast=shift(hardware,s,1.63)
  const mount=group(h,s*2.7),bolts=group(fast,s*2.7)
  const back=group(hardware,s*2.7)
  if(s<0){mount.rotation.y=pi;bolts.rotation.y=pi;back.rotation.y=pi}
  drill(plates,light,s*2.772,1.076,.144,[...boltHoles,...points.map(([y,z])=>[y,z,.052])])
  tube(plates,gun,s*2.851,0,0,.014,.927,.839)
  drill(mount,nut,.217,1.076,.118,[[0,0,.836],...boltHoles])
  for(const x of [.164,.269])torus(mount,light,x,0,0,1.072,.005)
  tube(mount,ss,.484,0,0,.423,.884,.836)
  torus(mount,weld,.292,0,0,.884,.013)
  torus(mount,weld,.685,0,0,.884,.011)
  const arc=[]
  for(let i=0;i<=34;i++){
   const t=i*1.362/34;arc.push([.692+.47*Math.sin(t),.884*Math.cos(t)])
  }
  for(let i=34;i>=0;i--){
   const t=i*1.38/34;arc.push([.692+.43*Math.sin(t),.836*Math.cos(t)])
  }
  turn(mount,ss,arc,0,0,0,128)
  const con=group(mount,1.141);port(con)
  torus(mount,weld,1.149,0,0,.19,.012)
  for(const [y,z] of studs)stud(bolts,back,y,z)
 }
 for(const [y,z] of points){
  tube(bundle,gold,0,y,z,5.71,.051,.043,32)
  for(const s of [-1,1])torus(bundle,light,s*2.845,y,z,.051,.003,24)
 }
 const rods=[]
 for(const s of [-1,1])for(const j of [-1,1])rods.push([s*.351,j*.722,.016])
 for(const [y,z] of rods)tube(platesB,gun,0,y,z,5.4,.015,0,12)
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.696
  drill(platesB,ss,x,.835,.036,[...points.map(([y,z])=>[y,z,.0525]),...rods],j%2?1:-1)
  for(const [y,z] of rods)for(const s of [-1,1])tube(platesB,light,x+s*.031,y,z,.028,.028,.016,6)
 }
 // Saddles with curved contact plate and slotted anchor base.
 for(let j of [-1,1]){
  const p=group(support,1.53*j)

  function saddle(width,m,r,t){
   const shape=new T.Shape()
   shape.absarc(0,0,r,pi*1.5-1.05,pi*1.5+1.05,false)
   shape.absarc(0,0,r+t,pi*1.5+1.05,pi*1.5-1.05,true);shape.closePath()
   mesh(p,m,new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,curveSegments:48}).translate(0,0,-width/2).rotateY(pi/2))
  }
  saddle(.57,gun,.893,.024);saddle(.462,paint,.917,.058)
  const sh=new T.Shape();sh.moveTo(-.59,-1.546);sh.lineTo(.59,-1.546)
  for(let i=0;i<=48;i++){const a=.925-i*1.85/48;sh.lineTo(.975*Math.sin(a),-.975*Math.cos(a))}
  sh.closePath()
  for(const s of [-1,1]){
   mesh(p,paint,new T.ExtrudeGeometry(sh,{depth:.048,bevelEnabled:false}).rotateY(pi/2),s*.171-.024)
   box(p,paint,0,-1.207,s*.422,.45,.67,.045)
   box(p,paint,0,-1.25,s*.601,.46,.655,.06).rotation.x=-s*.19
  }
  const plate=new T.Shape()
  plate.moveTo(-.38,-.883);plate.lineTo(.38,-.883);plate.lineTo(.38,.883);plate.lineTo(-.38,.883);plate.closePath()
  for(const s of [-1,1])for(const k of [-1,1]){
   const x=.262*s,z=.733*k,hole=new T.Path(),d=j>0?.039:0
   hole.absarc(x+d,z,.038,-pi/2,pi/2,false)
   hole.absarc(x-d,z,.038,pi/2,pi*1.5,false);hole.closePath();plate.holes.push(hole)
   const bolt=group(p,x,-1.547,z);bolt.rotation.z=pi/2
   tube(bolt,gun,0,0,0,.222,.032,0,24)
   tube(bolt,light,.015,0,0,.019,.074,.032)
   tube(bolt,machined,.053,0,0,.058,.063,.032,6)
   for(let k=0;k<6;k++)torus(bolt,.5<k?ss:gun,.081+k*.005,0,0,.031,.002,24)
  }
  mesh(p,paint,new T.ExtrudeGeometry(plate,{depth:.082,bevelEnabled:false}).rotateX(-pi/2),0,-1.628)
 }
 const c=document.createElement('canvas');c.width=1024;c.height=440
 const ctx=c.getContext('2d');ctx.fillStyle='#152128';ctx.fillRect(0,0,1024,440)
 ctx.fillStyle='#e5e4d8';ctx.strokeStyle='#e5e4d8';ctx.lineWidth=5;ctx.strokeRect(24,24,976,392)
 ctx.font='bold 144px Arial';ctx.fillText('E – 204',84,191)
 ctx.fillStyle='#ffad35';ctx.fillRect(86,220,840,9)
 ctx.fillStyle='white';ctx.font='bold 54px Arial';ctx.fillText('SHELL  &  TUBE     /     HX',86,310)
 ctx.font='34px monospace';ctx.fillText('LY INDUSTRIAL       STUDY MODEL',86,376)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 box(tag,gun,-2.29,.047,.899,.623,.28,.053)
 mesh(tag,new T.MeshStandardMaterial({map:tex,roughness:.47,metalness:.26}),new T.PlaneGeometry(.614,.268),-2.29,.047,.926)
 for(const a of [-1,1])for(const j of [-1,1])tube(tag,light,-2.29+.284*a,.047+.105*j,.932,.021,.012,0,8).rotation.y=-pi/2
 // Batch repeated machined features per selectable assembly, retaining independent axial motion.
 function batch(parent){
  const map=new Map();parent.updateWorldMatrix(true,true)
  const inv=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
   if(!o.isMesh)return
   const key=o.material.uuid+' '+o.geometry.uuid
   if(!map.has(key))map.set(key,[])
   map.get(key).push(o)
  })
  for(const list of map.values())if(list.length>2){
   const o=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
   o.castShadow=o.receiveShadow=true
   list.forEach((v,i)=>{o.setMatrixAt(i,inv.clone().multiply(v.matrixWorld));v.removeFromParent()})
   parent.add(o)
  }
 }
 for(const part of parts)if(part!==heads&&part!==hardware&&part!==shell)batch(part)
 for(const [g] of motion)batch(g)
 function pose(cut,value){
  windowPanel.visible=!cut;lip.visible=cut
  for(const [o,s,k] of motion)o.position.x=s*k*value
 }
 return {root,parts,pose,windowPanel,lip}
}

