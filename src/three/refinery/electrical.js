import * as T from 'three'
import {
 group,mesh,box,cyl,ring,rod,label,V,pi,
 stainless,zinc,chrome,graphite,dark,red,yellow,white
} from './hardware.js'

// Static instrument faces have no measured scale or connection to a controller.
function indicator(p,x,fine){
 const g=group(p,x,1.304,.181)
 cyl(g,dark,0,0,0,.105,.04,'z',fine?30:16)
 cyl(g,white,0,0,.022,.09,.008,'z',fine?30:16)
 if(fine){
  ring(g,chrome,0,0,.026,.094,.009,'z',28)
  for(let n=-8;n<=8;n++){
   const a=n*pi/11
   box(g,graphite,.073*Math.sin(a),.073*Math.cos(a),.027,.004,n%4?.009:.019,.002).rotation.z=-a
  }
 }
 rod(g,red,[-.009,-.011,.03],[.037,.043,.03],.0036,7)
 cyl(g,graphite,0,0,.03,.01,.007,'z',10)
}

// Both ends of each cable have a vertical tangent as they enter the glands.
function harness(p,fine,end){
 const depth=end-.014
 box(p,zinc,0,.061,.014+depth/2,.393,.122,depth,.006)
 box(p,graphite,0,.124,.014+depth/2,.389,.005,depth)
 box(p,stainless,0,.132,.014+depth/2,.406,.013,depth,.004)
 for(const s of [-1,1]){
  box(p,stainless,s*.199,.111,.014+depth/2,.008,.043,depth)
  if(fine)for(const z of [.04,end-.026])cyl(p,chrome,s*.174,.142,z,.011,.008,'y',6)
 }
 const rail=group(p,0,.245,.083)
 box(rail,zinc,0,0,0,.714,.056,.026)
 if(fine)for(const s of [-1,1])box(rail,chrome,0,s*.025,.014,.712,.006,.019)
 for(const pos of [-1.5,-.5,.5,1.5]){
  const x=pos*.146,to=pos*.082
  cyl(p,chrome,x,.569,.04,.041,.019,'y',6)
  cyl(p,zinc,x,.54,.04,.029,.044,'y',12)
  cyl(p,dark,x,.509,.04,.023,.02,'y',10)
  if(fine){
   cyl(p,stainless,x,.526,.04,.035,.023,'y',6)
   cyl(p,yellow,x,.482,.04,.018,.019,'y',10)
  }
  const c=new T.CubicBezierCurve3(V(x,.511,.04),V(x,.319,.04),V(to,.366,.131),V(to,.139,.131))
  mesh(p,dark,new T.TubeGeometry(c,fine?16:8,.016,fine?10:6))
  cyl(p,graphite,to,.151,.131,.026,.03,'y',fine?14:8)
  if(fine){
   cyl(p,stainless,to,.146,.131,.031,.014,'y',6)
   const collar=c.getPoint(.8)
   cyl(p,zinc,collar.x,collar.y,collar.z,.021,.021,'y',12)
   box(p,graphite,collar.x,collar.y,.103,.036,.024,.026)
  }
 }
}

// Free-standing instrument cabinet. Local +Z is the front, the base sits at y=0.
export function cabinet(parent,x,z,{fine=true,tag='JB-101',ductEnd=.38}={}){
 const p=group(parent,x,0,z)
 for(const s of [-1,1]){
  const u=.354*s
  box(p,zinc,u,.017,0,.167,.034,.373,fine?.005:0)
  box(p,graphite,u,.309,0,.087,.55,.171)
  box(p,stainless,u,.306,.084,.094,.546,.014)
  if(fine)for(const k of [-1,1]){
   const v=.137*k
   cyl(p,chrome,u,.039,v,.029,.01,'y',12)
   cyl(p,graphite,u,.057,v,.021,.029,'y',6)
   cyl(p,zinc,u,.075,v,.012,.01,'y',9)
  }
 }
 box(p,zinc,0,.596,0,.846,.042,.326,.006)
 harness(p,fine,ductEnd)

 // Folded enclosure, seam, flush door and overhanging drip lip.
 box(p,stainless,0,1.189,-.034,.888,1.158,.373,fine?.013:0)
 box(p,dark,0,1.19,.155,.871,1.135,.014)
 box(p,stainless,0,1.19,.173,.854,1.12,.027,fine?.007:0)
 box(p,zinc,0,1.776,-.005,.947,.028,.469,fine?.006:0)
 box(p,stainless,0,1.755,.221,.947,.04,.016)
 box(p,stainless,0,1.797,-.005,.924,.017,.454,.006)
 label(p,tag,0,1.601,.2,.271,.085)
 for(const s of [-1,1]){
  indicator(p,.146*s,fine)
  const u=.147*s
  cyl(p,graphite,u,1.092,.198,.041,.028,'z',16)
  cyl(p,s<0?yellow:red,u,1.092,.219,.029,.02,'z',16)
  if(fine)ring(p,chrome,u,1.092,.213,.034,.004,'z',16)
 }
 for(const y of [.803,1.557]){
  box(p,zinc,-.408,y,.194,.066,.109,.016)
  cyl(p,graphite,-.436,y,.192,.017,.158,'y',12)
  if(fine)for(const side of [-1,1]){
   cyl(p,stainless,-.436,y+side*.053,.192,.024,.044,'y',14)
   cyl(p,chrome,-.397,y+side*.031,.206,.009,.009,'z',6)
  }
 }
 box(p,graphite,.353,1.185,.195,.067,.226,.022,.009)
 box(p,zinc,.353,1.18,.212,.046,.181,.024,.008)
 cyl(p,chrome,.353,1.238,.227,.018,.012,'z',14)
 if(fine)box(p,dark,.353,1.238,.234,.004,.02,.003)
 // Downturned louvres cast shadows on their recessed dark slots.
 for(let i=0;i<(fine?6:3);i++){
  const y=.749+i*(fine?.037:.068)
  box(p,graphite,0,y,.188,.456,.018,.005)
  box(p,zinc,0,y+.008,.199,.464,.008,.03).rotation.x=.45
 }
 if(fine)for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const y=1.37+i*.044
   box(p,graphite,.445*s,y,-.037,.005,.02,.186)
   box(p,zinc,.456*s,y+.009,-.037,.03,.009,.198).rotation.z=-s*.5
  }
  box(p,zinc,.443*s,1.19,-.191,.006,1.132,.017)
 }
 return p
}
