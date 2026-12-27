import * as T from 'three'
import {group,mesh,cyl,ring,box,bolt,rod,consolidate,blue,bronze,chrome,stainless,zinc,graphite,dark,pi,tau} from './hardware.js'

// Teaching section of a back-pull-out, end-suction pump. Profiles are in
// the skid's local coordinates, with X along the shaft and Y vertical.
const centre=-.56, height=.61

// The growing channel is continuous at the tongue. Each point in the
// meridian has an axial position, nominal radius and radial growth factor.
function volute(profile,steps){
 // Remove matching windows from the outer casting and inner passage.
 // Both rims are stitched to the discharge neck, leaving the bore open.
 const from=Math.round(steps/30),to=Math.round(steps/6)
 const windows=[{left:5,right:10,r:.08},{left:18,right:14,r:.065}]
 const pos=[],uv=[],index=[],stride=profile.length
 for(let i=0;i<=steps;i++){
  const t=1-i/steps,a=i/steps*tau
  const growth=.078*t*(1-T.MathUtils.smoothstep(t,.87,1))
  profile.forEach(([x,r,k=0],j)=>{
   const radius=r+k*growth
   pos.push(x,radius*Math.cos(a),radius*Math.sin(a))
   uv.push(t,j/(stride-1))
   if(i>from&&i<=to&&windows.some(({left,right})=>j>Math.min(left,right)&&j<=Math.max(left,right)))return
   if(i&&j){
    const n=i*stride+j
    index.push(n-stride-1,n-1,n,n-stride-1,n,n-stride)
   }
  })
 }
 for(const {left,right,r} of windows){
  const rim=[],side=Math.sign(right-left),width=Math.abs(right-left)
  for(let j=0;j<width;j++)rim.push(from*stride+left+j*side)
  for(let i=from;i<to;i++)rim.push(i*stride+right)
  for(let j=0;j<width;j++)rim.push(to*stride+right-j*side)
  for(let i=to;i>from;i--)rim.push(i*stride+left)
  // Equal angles around the round pipe. At the heel the outer wall
  // projects beyond the inner wall, before straightening into the nozzle.
  const count=rim.length,bands=Math.max(5,Math.round(steps/6))
  let last=rim
  for(let k=1;k<=bands;k++){
   const t=k/bands,s=T.MathUtils.smoothstep(t,0,1)
   const row=rim.map((id,j)=>{
    const a=tau*(j-width/2)/count-pi/2
    const radius=r+(1-t)*.008
    const x=T.MathUtils.lerp(pos[id*3],centre+radius*Math.cos(a),s)
    const y=T.MathUtils.lerp(pos[id*3+1],1.069-height,t)
    const z=T.MathUtils.lerp(pos[id*3+2],radius*Math.sin(a),s)+.004*Math.sin(pi*t)
    uv.push(j/count,t)
    return pos.push(x,y,z)/3-1
   })
   for(let j=0;j<count;j++){
    const h=(j+1)%count
    const tri=[last[j],last[h],row[j],last[h],row[h],row[j]]
    index.push(...(side>0?tri:tri.reverse()))
   }
   last=row
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

// An annular turned profile keeps the bore visible after separation.
function turn(parent,mat,profile,N,arc=tau){
 const path=profile.map(([x,r])=>new T.Vector2(r,x))
 path.push(path[0])
 const g=new T.LatheGeometry(path,N,0,arc)
 return mesh(parent,mat,g).rotateZ(-pi/2)
}

function runner(parent,fine,n){
 const wheel=group(parent)
 // Part of the front shroud is omitted to expose the swept vanes.
 turn(wheel,bronze,[[-.525,.037],[-.525,.146],[-.521,.151],[-.509,.151],[-.507,.082],[-.496,.058],[-.496,.037]],n)
 turn(wheel,bronze,[[-.659,.069],[-.636,.069],[-.612,.089],[-.607,.151],[-.595,.151],[-.603,.084],[-.632,.062],[-.659,.062]],n,pi*1.16)
 turn(wheel,bronze,[[-.634,.04],[-.552,.05],[-.52,.077],[-.52,.036],[-.634,.036]],n)
 const vane=new T.Shape()
 const steps=fine?14:6
 for(const side of [1,-1])for(let j=0;j<=steps;j++){
  const t=side===1?j/steps:1-j/steps
  const r=.056+t*.093,a=.17*t+.85*t*t+side*.0045/r
  const u=-r*Math.sin(a),v=r*Math.cos(a)
  if(!j&&side===1)vane.moveTo(u,v)
  else vane.lineTo(u,v)
 }
 vane.closePath()
 const blade=new T.ExtrudeGeometry(vane,{depth:.074,bevelEnabled:false}).rotateY(pi/2)
 for(let i=0;i<6;i++)mesh(wheel,bronze,blade,-.598).rotation.x=i*tau/6
 // Keep the spinning assembly intact when the station batches static meshes.
 consolidate(wheel)
 wheel.traverse(o=>{if(o.isMesh)o.userData.moving=true})
 return wheel
}

export function centrifugal(casing,rotor,bearing,{fine=true}={}){
 const body=group(casing,0,height),hub=group(rotor,0,height),rear=group(bearing,0,height)
 const n=fine?60:24
 // Volute, coaxial suction bell and a short rising discharge neck.
 const wall=[
  [-.956,.083],[-.804,.083],[-.771,.088],[-.735,.109],[-.698,.168,.28],
  [-.665,.187,.58],[-.62,.202,.82],[-.574,.207,1],[-.539,.205,.93],
  [-.503,.195,.62],[-.474,.18],[-.471,.204],[-.437,.204],[-.437,.16],
  [-.477,.16],[-.514,.173,.59],[-.571,.18,.97],[-.623,.177,.77],
  [-.688,.144,.2],[-.713,.095],[-.772,.067],[-.956,.067]
 ]
 mesh(body,blue,volute([...wall,wall[0]],n))
 mesh(body,blue,new T.RingGeometry(.065,.08,n),centre,1.069-height,0).rotation.x=-pi/2
 ring(body,blue,centre,.422,.003,.08,.006,'y',n/2)
 ring(body,blue,-.788,0,0,.086,.006,'x',n/2)
 ring(body,blue,-.659,0,0,.194,.01,'x',n/2)
 if(fine){
  // Cast fillets tie the nozzles back to the pressure casing.
  for(let i=0;i<6;i++){
   const rib=group(body)
   rib.rotation.x=i*tau/6
   rod(rib,blue,[-.8,.078,0],[-.667,.181,0],.012,10)
  }
  for(const s of [-1,1])rod(body,blue,[centre+s*.108,.18,.062],[centre+s*.067,.361,.013],.013,10)
 }
 turn(body,graphite,[[-.437,.16],[-.437,.202],[-.435,.202],[-.435,.16]],n)
 for(const s of [-1,1]){
  // Both mounting pads terminate on the same y=.326 skid datum.
  box(body,blue,centre,-.267,s*.184,.206,.034,.124,fine?.008:0)
  box(body,blue,centre,-.204,s*.166,.103,.117,.069,fine?.012:0)
  if(fine){
   for(const dx of [-.035,.035])rod(body,blue,[centre+dx,-.254,s*.22],[centre+dx,-.11,s*.167],.015,10)
   for(const dx of [-.078,.078])bolt(body,centre+dx,-.25,s*.189,.013)
  }
 }

 // Rotor and retaining nut. Axisymmetric components do not need updates.
 cyl(hub,stainless,-.409,0,0,.036,.488,'x',n/2)
 cyl(hub,chrome,-.64,0,0,.043,.022,'x',6)
 const wheel=runner(hub,fine,n)

 // Cover, seal glands and the bearing carrier share the same through bore.
 turn(rear,blue,[[-.435,.041],[-.435,.204],[-.41,.204],[-.401,.19],[-.401,.152],[-.385,.12],[-.383,.041]],n)
 turn(rear,blue,[[-.321,.04],[-.321,.098],[-.31,.106],[-.257,.099],[-.242,.093],[-.242,.04]],n)
 turn(rear,zinc,[[-.388,.039],[-.388,.077],[-.375,.077],[-.365,.068],[-.365,.039]],n/2)
 turn(rear,graphite,[[-.365,.039],[-.365,.061],[-.349,.061],[-.349,.039]],n/2)
 turn(rear,chrome,[[-.349,.039],[-.349,.049],[-.32,.049],[-.32,.039]],n/2)
 for(let j=0;j<4;j++){
  const rib=group(rear)
  rib.rotation.x=pi/4+j*pi/2
  box(rib,blue,-.349,.092,0,.118,.039,.036,fine?.006:0).rotation.z=-.24
 }
 for(let i=0;i<(fine?12:6);i++){
  const phi=(i+.5)*tau/(fine?12:6)
  const y=.18*Math.cos(phi),z=.18*Math.sin(phi)
  cyl(rear,stainless,-.393,y,z,.014,.021,'x',6)
  if(fine)cyl(rear,zinc,-.399,y,z,.019,.006,'x',14)
 }
 if(fine){
  ring(rear,blue,-.308,0,0,.104,.005,'x',32)
  ring(rear,dark,-.246,0,0,.054,.004,'x',32)
  cyl(rear,bronze,-.278,.107,0,.021,.028,'y',6)
  cyl(rear,zinc,-.278,.124,0,.022,.009,'y',18)
  cyl(rear,bronze,-.282,0,.103,.028,.026,'z',20)
  cyl(rear,dark,-.282,0,.118,.019,.005,'z',20)
  ring(rear,chrome,-.282,0,.121,.019,.003,'z',18)
 }
 return u=>{wheel.rotation.x=-u*12*pi}
}
