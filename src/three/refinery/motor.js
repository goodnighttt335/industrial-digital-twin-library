import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pi,tau,group,mesh,cowlFinish,box,cyl,ring,label,blue,graphite,dark,zinc,chrome,stainless} from './hardware.js'

// All three groups share one mounting datum. The wheel stays on the shaft
// when the cowl is pulled to the right. Dimensions are illustrative.
export function motor(body,fan,boxGroup,{fine=true,tag='M-101'}={}){
 const y=.61,N=fine?40:20
 const drive=group(body,0,y),cover=group(fan,0,y)
 const shaft=(parent,material,x,r,length,n=N)=>cyl(parent,material,x,0,0,r,length,'x',n)
 function radial(parent,angle){
  const g=group(parent)
  g.rotation.x=angle
  return g
 }
 function profile(parent,material,points,segments=N){
  const pts=points.map(([a,r])=>new T.Vector2(r,a))
  mesh(parent,material,new T.LatheGeometry(pts,segments)).rotation.z=-pi/2
 }

 // Cast frame, stepped drive end, shaft and end shields.
 shaft(drive,chrome,.0075,.036,.145)
 shaft(drive,blue,.391,.225,.544)
 for(const sign of [-1,1]){
  const x=sign<0?.119:.663
  const steps=fine?[[0,.227],[.006,.24],[.022,.24],[.028,.232],[.03,.207],[.049,.187],[.057,.133],[.06,.104],[.068,.104],[.068,.056]]:[[0,.231],[.034,.231],[.063,.126],[.064,.056]]
  const points=steps.map(([offset,r])=>[x+sign*offset,r])
  profile(drive,blue,sign<0?points.reverse():points)
  shaft(drive,graphite,x+sign*.071,.058,.016,24)
  if(fine){
   shaft(drive,zinc,x,.228,.004)
   for(let k=0;k<8;k++){
    const q=radial(drive,tau*(k+.5)/8)
    box(q,blue,x+sign*.041,.148,0,.028,.117,.013)
    cyl(q,zinc,x+sign*.03,.219,0,.015,.006,'x',12)
    cyl(q,stainless,x+sign*.039,.219,0,.012,.014,'x',6)
   }
  }
 }
 // Interrupt the ribs at the terminal pedestal and the identification plate.
 const count=fine?40:22
 const shape=new T.Shape()
 shape.moveTo(.119,.22)
 for(const [x,r] of [[.119,.237],[.144,.261],[.625,.261],[.662,.241],[.662,.22]])shape.lineTo(x,r)
 const rib=new T.ExtrudeGeometry(shape,{depth:.009,bevelEnabled:false}).translate(0,0,-.0045)
 for(let k=0;k<count;k++){
  const a=k*tau/count
  if(Math.cos(a)>.91||Math.sin(a)>.97)continue
  mesh(drive,blue,rib).rotation.x=a
 }
 box(drive,blue,.365,0,.239,.254,.104,.047,fine?.006:0)
 label(drive,tag,.365,0,.271,.212,.071)
 for(const side of [-1,1]){
  box(body,blue,.383,.344,side*.18,.525,.036,.146,fine?.006:0)
  for(const x of [.184,.582]){
   box(body,blue,x,.411,side*.136,.056,.138,.047).rotation.x=-side*.36
   if(fine){
    const z=side*.209
    cyl(body,zinc,x,.365,z,.028,.006,'y',12)
    cyl(body,stainless,x,.379,z,.021,.023,'y',6)
    cyl(body,graphite,x,.395,z,.012,.01,'y',10)
   }
  }
  if(fine)box(body,blue,.383,.38,side*.148,.406,.043,.025)
 }
 box(body,blue,.321,.834,0,.242,.078,.203,fine?.009:0)
 if(fine){
  cyl(body,blue,.547,.84,0,.048,.055,'y',18)
  ring(body,zinc,.547,.899,0,.039,.011,'z',20)
 }

 // Split lid, gasket and two capped glands on the accessible side.
 const term=group(boxGroup,.321,.873,0)
 box(term,graphite,0,.003,0,.213,.006,.182)
 box(term,blue,0,.069,0,.246,.126,.208,fine?.014:0)
 box(term,dark,0,.133,0,.246,.007,.204)
 box(term,blue,0,.151,0,.258,.031,.218,fine?.007:0)
 if(fine){
  box(term,blue,0,.167,0,.168,.008,.136,.004)
  for(const x of [-.102,.102])for(const z of [-.081,.081])
   cyl(term,chrome,x,.171,z,.012,.011,'y',6)
 }
 for(const x of [-.061,.061]){
  cyl(term,zinc,x,.067,.118,.038,.032,'z',6)
  if(fine){
   cyl(term,chrome,x,.067,.147,.029,.027,'z',18)
   cyl(term,stainless,x,.067,.167,.036,.022,'z',6)
   cyl(term,dark,x,.067,.181,.022,.009,'z',16)
  }
 }

 // Merge the pitched blades into one rotor. Its rotation is driven by the
 // common animation clock, never by wall time or an independent frame loop.
 shaft(drive,chrome,.778,.029,.08,20)
 shaft(drive,graphite,.791,.058,.069,20)
 shaft(drive,chrome,.831,.021,.013,6)
 const blades=Array.from({length:9},(_,k)=>new T.BoxGeometry(.062,.144,.012)
  .rotateY(-.52).translate(.792,.122,0).rotateX(k*tau/9))
 const rotor=mesh(drive,zinc,mergeGeometries(blades))
 blades.forEach(g=>g.dispose())
 rotor.userData.moving=true

 // Open cowl and real grille gaps, so the wheel remains visible end-on.
 const coating=cowlFinish()
 profile(cover,coating,[[.642,.265],[.692,.265],[.837,.254],[.887,.235],[.903,.22],
  [.909,.2],[.909,.192],[.896,.192],[.881,.223],[.83,.244],[.683,.255],[.642,.255],[.642,.265]],fine?56:24)
 shaft(cover,coating,.914,.047,.026,24)
 if(fine)shaft(cover,zinc,.929,.032,.008,18)
 const bands=fine?7:3
 for(let k=1;k<=bands;k++){
  const r=.043+.157*k/(bands+1)
  profile(cover,coating,[[.897,r+.004],[.911,r+.004],[.911,r-.004],[.897,r-.004],[.897,r+.004]])
 }
 for(let i=0;i<8;i++){
  const q=radial(cover,i*tau/8)
  box(q,coating,.902,.12,0,.017,.167,.01)
  if(i%2){
   box(q,coating,.682,.249,0,.041,.031,.042)
   if(fine)cyl(q,stainless,.682,.271,0,.012,.011,'y',6)
  }
 }
 return u=>{rotor.rotation.x=-u*12*pi}
}
