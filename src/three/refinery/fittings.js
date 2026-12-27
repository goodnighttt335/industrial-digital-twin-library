import * as T from 'three'
import {
  pi,tau,group,mesh,cyl,box,ring,rod,orient,
  stainless,graphite,blue,chrome,zinc,dark,red,bronze
} from './hardware.js'

// Pipe components use the outside radius as unit length. Their origin is the
// gasket plane or the centre of the valve. The running pipe belongs to the line.
function turned(p,m,section,steps=32){
  const profile=section.map(([r,h])=>new T.Vector2(r,h))
  return mesh(p,m,new T.LatheGeometry(profile,steps))
}

// One continuous stud, two seating washers, hex nuts and exposed stud ends.
function studs(p,count,pitch,half,scale=1){
  for(let i=0;i<count;i++){
    const a=tau*(i+.5)/count
    const g=group(p,pitch*Math.sin(a),0,pitch*Math.cos(a))
    cyl(g,graphite,0,0,0,.108*scale,2*half+.58*scale,'y',8)
    for(const sign of [-1,1]){
      cyl(g,stainless,0,sign*(half+.024*scale),0,.218*scale,.048*scale,'y',10)
      const nut=cyl(g,zinc,0,sign*(half+.136*scale),0,.19*scale,.176*scale,'y',6)
      nut.rotation.y=a+pi/6
    }
  }
}

export function joint(p,x,y,z,r,axis='y',n=8){
  const g=orient(group(p,x,y,z),axis)
  g.scale.setScalar(r)
  // Raised faces meet the dark gasket inside the bolt circle. Mirrored
  // weld-neck tapers finish at the outside diameter of the pipe.
  const shoulder=[[.975,.04],[1.15,.04],[1.15,.079],[1.645,.079],
    [1.68,.114],[1.68,.36],[1.64,.4],[1.18,.4],[1.035,.645],[.975,.645]]
  for(const sign of [-1,1]){
    const disk=turned(g,zinc,shoulder,40)
    if(sign<0)disk.rotation.x=pi
  }
  cyl(g,dark,0,0,0,1.14,.084,'y',24)
  studs(g,n,1.425,.4)
  return g
}

// The split is exactly at the gasket face. On the isolated pump the user
// can see both the bore and the drilled bolt circle, even after GLB export.
export function portFlange(p,x,y,z,r,axis,sign,machine,fine){
  const g=orient(group(p,x,y,z),axis)
  g.scale.setScalar(r)
  if(sign<0)g.rotateX(pi)
  const plate=new T.Shape()
  plate.absarc(0,0,1.72,0,tau,false)
  const hole=(u,v,radius)=>{
    const cut=new T.Path()
    cut.absarc(u,v,radius,0,tau,true)
    plate.holes.push(cut)
  }
  hole(0,0,.825)
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8
    hole(1.425*Math.sin(a),1.425*Math.cos(a),.138)
  }
  const metal=machine?blue:zinc
  const shape=new T.ExtrudeGeometry(plate,{depth:.296,curveSegments:fine?8:4,
    bevelEnabled:fine,bevelThickness:.014,bevelSize:.014,bevelSegments:1})
  mesh(g,metal,shape,0,.094).rotation.x=-pi/2
  turned(g,metal,[[.825,.39],[1.22,.39],[1.04,.64],[.98,.64]],fine?36:20)
  turned(g,stainless,[[.81,.096],[.81,.035],[1.176,.035],[1.176,.096]],fine?40:20)
  if(machine){
    if(fine)ring(g,zinc,0,.034,0,1.085,.009,'y',32)
  }else{
    cyl(g,dark,0,0,0,1.149,.07,'y',24)
    studs(g,8,1.425,.402)
  }
  return g
}

export function gate(p,x,y,z,r=.08){
  const g=group(p,x,y,z)
  g.scale.setScalar(r)
  for(const sign of [-1,1])joint(g,sign*1.89,0,0,1,'x')
  // Swept shoulders link the pipe necks to the wider gate pocket.
  const barrel=turned(g,blue,[[1,-1.51],[1.045,-1.48],[1.045,-1.18],
    [1.19,-.9],[1.29,-.53],[1.29,.53],[1.19,.9],[1.045,1.18],[1.045,1.48],[1,1.51]])
  barrel.rotation.z=-pi/2
  const pocket=turned(g,blue,[[.001,-1.41],[.63,-1.41],[.92,-1.29],[1.1,-.99],
    [1.11,-.72],[1.11,1.23],[1.18,1.37],[1.18,1.47]])
  pocket.scale.x=.77
  const bonnet=group(g,0,1.57,0)
  bonnet.scale.x=.83
  for(const side of [-1,1])cyl(bonnet,blue,0,side*.11,0,1.41,.185,'y',24)
  cyl(bonnet,graphite,0,0,0,1.28,.039,'y',24)
  studs(bonnet,8,1.18,.202,.78)
  turned(g,blue,[[1.09,1.77],[1.05,1.88],[.8,2.04],[.56,2.26],
    [.51,2.45],[.51,2.63],[.001,2.63]])
  // Packing gland, tie bolts, open yoke and a bronze stem bushing.
  cyl(g,chrome,0,2.67,0,.33,.17,'y',16)
  box(g,graphite,0,2.78,0,1.12,.1,.52,.04)
  for(const sign of [-1,1]){
    cyl(g,stainless,sign*.424,2.645,0,.052,.71,'y',8)
    cyl(g,zinc,sign*.424,2.9,0,.1,.112,'y',6)
    const leg=group(g,sign*.738,3.095,0)
    leg.rotation.z=sign*.115
    box(leg,blue,0,0,0,.219,2.68,.32,.055)
    rod(g,blue,[sign*.59,4.365,0],[sign*.226,4.65,0],.169,10)
  }
  cyl(g,bronze,0,4.01,0,.137,2.54,'y',16)
  for(let i=0;i<12;i++)cyl(g,stainless,0,3.01+i*.111,0,.157,.039,'y',10)
  cyl(g,blue,0,4.66,0,.436,.34,'y',18)
  cyl(g,bronze,0,4.865,0,.272,.137,'y',18)
  cyl(g,red,0,5.054,0,.342,.25,'y',20)
  cyl(g,chrome,0,5.257,0,.237,.16,'y',6)
  ring(g,red,0,5.275,0,1.52,.124,'y',32)
  for(let i=0;i<5;i++){
    const spoke=group(g,0,0,0)
    spoke.rotation.y=i*tau/5
    rod(spoke,red,[.25,5.045,0],[1.51,5.275,0],.091,9)
  }
  return g
}

let dial,glass
function dialFace(){
  if(dial)return dial
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=384
  const ctx=canvas.getContext('2d')
  ctx.translate(192,192)
  ctx.fillStyle='#f6f5ee'
  ctx.fillRect(-192,-192,384,384)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=ctx.strokeStyle='#182732'
  ctx.font='bold 24px Arial'
  // Relative scale only. There is no pressure measurement behind this dial.
  for(let i=0;i<=50;i++){
    const angle=(i/50-.5)*pi*1.5,c=Math.cos(angle),s=Math.sin(angle)
    const major=i%5===0,inner=major?141:158
    ctx.lineWidth=major?5:2.5
    ctx.beginPath()
    ctx.moveTo(inner*s,-inner*c)
    ctx.lineTo(177*s,-177*c)
    ctx.stroke()
    if(major)ctx.fillText(String(i*2),116*s,-116*c)
  }
  ctx.font='bold 28px Arial'
  ctx.fillText('%',0,63)
  ctx.font='bold 21px Arial'
  ctx.fillText('REL',0,116)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  dial=new T.MeshStandardMaterial({map:texture,roughness:.68})
  glass=new T.MeshStandardMaterial({color:0xdaecf9,metalness:.25,roughness:.16,
    transparent:true,opacity:.13,depthWrite:false})
  return dial
}

export function pressure(p,x,y,z){
  const g=group(p,x,y,z)
  cyl(g,stainless,0,.063,0,.03,.126,'y',16)
  cyl(g,zinc,0,.094,0,.046,.039,'y',6)
  cyl(g,bronze,0,.133,0,.028,.043,'y',16)
  cyl(g,bronze,0,.169,0,.038,.052,'y',6)
  const head=group(g,0,.29,0)
  cyl(head,graphite,0,0,-.011,.116,.091,'z',32)
  cyl(head,zinc,0,0,-.057,.104,.016,'z',32)
  cyl(head,dark,0,0,.036,.116,.014,'z',32)
  const bezel=turned(head,chrome,[[.108,.031],[.12,.031],[.124,.035],
    [.124,.058],[.12,.064],[.111,.064],[.108,.06],[.108,.031]],48)
  bezel.rotation.x=pi/2
  mesh(head,dialFace(),new T.CircleGeometry(.108,56),0,0,.044)
  const needle=group(head,0,0,.05)
  needle.rotation.z=-.79
  cyl(needle,red,0,.034,0,.001,.119,'y',6,4.7)
  cyl(head,graphite,0,0,.051,.011,.012,'z',12)
  cyl(head,chrome,0,0,.057,.005,.003,'z',10)
  mesh(head,glass,new T.CircleGeometry(.109,48),0,0,.06).castShadow=false
  return g
}
