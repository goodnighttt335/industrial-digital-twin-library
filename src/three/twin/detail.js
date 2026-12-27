import {precise} from './precision.js'
import * as T from 'three'
import {mesh,group,b,cy,ring,rod,pipe,mat,pi,steel,alu,ink,navy,blue,dark,safety,white,gold,green,smooth,mechanism} from './kit.js'
const sides=[-1,1],glass=new T.MeshStandardMaterial({color:0xc3ecf5,roughness:.18,metalness:.18,transparent:true,opacity:.28,depthWrite:false})
export function bolt(p,x,y,z,r=.018,axis='z'){
 cy(p,ink,x,y,z,r*1.46,.009,axis,1,12)
 cy(p,alu,x,y+(axis==='y'?.009:0),z+(axis==='z'?.009:0),r,.024,axis,1,6)
}
function socket(p,x,y,z,r){
 cy(p,navy,x,y,z,r,.05,'z')
 ring(p,steel,x,y,z+.026,r*.72,r*.07,'z')
 cy(p,ink,x,y,z+.04,r*.45,.036,'z')
 for(let i=0;i<6;i++)bolt(p,x+Math.sin(i*pi/3)*r*.83,y+Math.cos(i*pi/3)*r*.83,z+.027,r*.08)
}
export function dial(p,x,y,z,r=.11){
 const _r=group(p);_r.userData.mechanism='gauge';p=_r
 cy(p,steel,x,y,z,r,.085,'z')
 cy(p,white,x,y,z+.045,r*.9,.01,'z')
 ring(p,ink,x,y,z+.05,r*.92,.009,'z')
 for(let i=-5;i<=5;i++){
  const a=i*.41
  b(p,ink,x+r*.74*Math.sin(a),y+r*.74*Math.cos(a),z+.053,.006,r*.16,.006).rotation.z=-a
 }
 if(precise){
  ring(p,alu,x,y,z+.058,r*.956,.005,'z')
  for(let i=-19;i<=19;i++){
   if(i%4===0)continue
   const a=i*.1025
   b(p,ink,x+r*.793*Math.sin(a),y+r*.793*Math.cos(a),z+.055,.002,r*.07,.004).rotation.z=-a
  }
 }
 rod(p,'#b53220',[x,y,z+.061],[x+r*.45,y+r*.39,z+.061],.007)
 cy(p,ink,x,y,z+.062,.014,.012,'z')
}
export function flange(p,x,y,z,r,axis='y'){
 if(!mechanism(p)){const _r=group(p);_r.userData.mechanism='flange';p=_r}
 const g=group(p,x,y,z)
 if(axis==='x')g.rotation.z=pi/2
 if(axis==='z')g.rotation.x=pi/2
 for(let j of sides)cy(g,steel,0,j*.023,0,r,.038)
 cy(g,ink,0,0,0,r*.97,.009)
 for(let i=0;i<8;i++){
  const a=i*pi/4
  const x=r*.79*Math.sin(a),z=r*.79*Math.cos(a)
  cy(g,ink,x,0,z,r*.089,.118,'y',1,6)
  if(precise)for(const s of sides){
   cy(g,alu,x,s*.045,z,r*.131,.006,'y',1,16)
   cy(g,steel,x,s*.053,z,r*.104,.011,'y',1,6)
  }
 }
}
export function vessel(q,r,H,mixed){
 for(const y of [.08,H-.079]){
  ring(q,steel,0,y,0,r+.02,.017)
  for(let j=0;j<16;j++)cy(q,ink,Math.sin(j*pi/8)*(r+.016),y,Math.cos(j*pi/8)*(r+.016),.018,.058,'y',1,6)
 }
 const x=-r*.5,z=r*.91
 for(const y of [.22,H-.22]){
  cy(q,steel,x,y,z,.06,.32,'z');cy(q,ink,x,y,z+.16,.051,.025,'z',1,6)
 }
 cy(q,steel,x,.5*H,z+.105,.037,H-.44)
 b(q,white,x,H*.5,z+.146,.084,H-.44,.016)
 for(let i=0;i<=16;i++)b(q,ink,x-.012,.22+(H-.44)*i/16,z+.157,i%4?.032:.062,.009,.009)
 if(mixed){
  cy(q,ink,0,H+.151,0,.162,.105)
  for(let s of sides)for(let t of sides)bolt(q,s*r*.88,H+.115,t*.086,.021,'y')
 }
 const dx=.48*r
 pipe(q,alu,[[dx,H-.26,r*.84],[dx,H+.07,r*.84],[dx,H+.07,r*1.03]],.024)
 dial(q,dx,H+.07,r*1.07,.092)
}
export function filterUnit(f,x,r){
 const _r=group(f);_r.userData.mechanism='filter';f=_r
 cy(f,steel,x,2.335,-.34,r*.91,.13,'y',1.11)
 flange(f,x,2.273,-.34,r+.051)
 cy(f,steel,x,2.46,-.34,.061,.18)
 cy(f,steel,x,2.462,-.34+r*.69,.031,r*1.38,'z')
 dial(f,x,2.462,-.34+r*1.42,.086)
 for(const s of sides)cy(f,steel,x+s*r,1.422,-.34,.019,1.596)
}
export const liftProfile=u=>smooth((u-.24)/.117)*smooth((.631-u)/.099)
export function fillHead(f,head,m,i,output,on){
 const _r=group(f);_r.userData.mechanism='fillhead';f=_r
 const x=i*.825,bucket=output==='bucket',soap=output==='detergent',r=bucket?.297:soap?.206:.166
 const tint=bucket?'#d8ded6':soap?'#45ab91':'#268cb5'
 const g=group(m,x,.963,-.29),h=bucket?.48:.56
 const wall=cy(g,glass,0,h*.5,0,r,h)
 wall.castShadow=false
 for(const y of [.018,.054,h-.042,h])ring(g,steel,0,y,0,r,.009)
 const mouth=bucket?r+.012:.088
 const cap=group(g),chuck=group(m,x,0,0)
 cy(cap,bucket?steel:navy,0,0,0,mouth,bucket?.021:.053)
 ring(cap,bucket?ink:blue,0,-.014,0,mouth,.006)
 b(cap,gold,0,.028,mouth*.52,.013,.004,mouth*.722)
 if(!bucket)for(let j=0;j<22;j++)cy(cap,blue,mouth*Math.sin(j*pi/11),0,mouth*Math.cos(j*pi/11),.004,.038,'y',1,6)
 cy(chuck,ink,0,.046,0,mouth*.95,.029)
 cy(chuck,alu,0,.071,0,.052,.023)
 b(chuck,steel,0,.085,-.276,.071,.021,.597)
 b(f,ink,x,1.691,-.861,.156,.389,.105,.022)
 for(let j of sides)cy(f,steel,x+j*.061,1.698,-.794,.016,.363)
 if(i===0){
  b(f,steel,0,1.668,-.873,2.06,.516,.065)
  for(let j of sides)b(f,navy,j*1.023,1.686,-.864,.091,.612,.142)
 }
 if(!bucket){
  cy(g,glass,0,h+.047,0,.078,.094,'y',r/.078)
  cy(g,glass,0,h+.12,0,.078,.053)
  ring(g,alu,0,h+.15,0,.077,.008)
 }
 const liquid=cy(g,tint,0,0,0,r*.94,1),stream=cy(m,tint,x,0,-.29,.018,1)
 const neck=bucket?.28:.075
 cy(head,steel,x,-.251,0,.028,neck)
 for(let j of [-.187,-.075,.012])cy(head,ink,x,j,0,.067,.021)
 for(let s of sides)bolt(head,x+s*.132,.112,.31)
 pipe(f,steel,[[x,2.676,-.36],[x,2.865,-.36],...(x?[[0,2.865,-.36]]:[])],.025)
 cy(f,steel,x,2.584,-.36,.065,.185)
 on((u,a)=>{
  const cover=smooth((u-.641)/.075),seat=smooth((u-.716)/.047),turn=smooth((u-.758)/.062)
  const capY=h+(bucket?.019:.171)+.043*(1-seat)
  cap.visible=u>.641
  cap.position.set(0,capY,-.483*(1-cover))
  cap.rotation.y=bucket?0:turn*2*pi
  chuck.position.set(x,.963+capY+.033*smooth((u-.817)/.024),-.773+.483*(cover-smooth((u-.839)/.05)))
  const fraction=smooth((u-.36)/.17),height=.012+fraction*h*.88
  liquid.position.y=height/2;liquid.scale.y=height
  const top=2.12-.194*liftProfile(u)-.251-neck*.5,low=.963+height
  stream.visible=u>.36&&u<.53
  stream.position.y=(low+top)*.5;stream.scale.y=Math.max(.001,top-low)
  g.position.x=(i*.825)+3.08*(smooth((u-.89)/.11)-1+smooth(u/.238))
  g.visible=Math.abs(g.position.x)<1.72-r
  if(!g.visible)g.position.x=0
 })
}
export function hopperRibs(p,x,y,z,r){
 for(let i=0;i<12;i++){
  const a=pi*(i+.5)/6,c=Math.cos(a),s=Math.sin(a)
  rod(p,ink,[x+c*r*.297,y-.285,z+s*r*.297],[x+c*r*.97,y+.285,z+s*r*.97],.014)
  bolt(p,x+c*r*.965,y+.46,z+s*r*.965,.014,'y')
 }
 cy(p,navy,x,y-.289,z,r*.354,.084,'y',1,12)
}
export function support(p,x,y,z,r){
 if(!mechanism(p)){const _r=group(p);_r.userData.mechanism='bearing';p=_r}
 socket(p,x,y,z,.107)
 for(let j of sides){
  b(p,steel,x+j*.066,y*.5,z-.066,.022,y-.13,.144)
  bolt(p,x+j*.064,.143,z+.019)
 }
}
export function extrusion(f){
 for(let i=0;i<8;i++){
  const x=-.828+i*.24
  b(f,navy,x,1.374,.056,.106,.143,.069)
  bolt(f,x,1.374,.092)
  rod(f,ink,[x,1.308,.057],[x,.91,.132],.013)
 }
 b(f,ink,.012,.875,.136,1.905,.094,.098)
 flange(f,1.312,1.374,-.317,.353,'x')
}

export function screenDrive(f,m,bed,on){
 for(const i of sides)for(const j of sides){
  const x=i*1.17,z=j*.648,len=.243-x*Math.sin(.112)
  b(f,navy,x,1.103,z-.195,.317,.067,.211)
  b(bed,ink,x,-.14,z,.302,.064,.178)
  const wire=new T.CatmullRomCurve3(Array.from({length:81},(_,k)=>new T.Vector3(.062*Math.sin(k*pi/8),k*len/80,.062*Math.cos(k*pi/8))))
  const spring=mesh(m,steel,new T.TubeGeometry(wire,96,.012,6),x,1.132,z-.195)
  spring.userData.mechanism='spring'
  on((u,a,t)=>spring.rotation.z=-(.043*Math.sin(t*18)-.016)/len)
  for(let h of [-.166,.157])for(let l=0;l<5;l++)bolt(bed,i*(.13+.301*l),h+.066,j*.69)
 }
 for(let h of [-.166,.157])for(let l=-4;l<=4;l++)b(bed,ink,0,h-.029,l*.143,3.01,.018,.018)
 b(bed,navy,0,.07,.686,.456,.518,.063,.024)
 socket(bed,0,.07,.726,.195)
 const drive=group(bed,0,.07,.796)
 cy(drive,steel,0,.051,0,.102,.036,'z')
 cy(drive,gold,0,0,.028,.043,.034,'z',1,6)
 on((u,a,t)=>drive.rotation.z=t*18)
}
export function rotary(f,g){
 for(const i of sides){
  const x=i*1.09
  for(const j of sides){
   cy(g,steel,x+j*.067,0,0,.721,.024,'x')
   cy(f,ink,x,.897,-.19+j*.545,.099,.259,'x')
   b(f,navy,x,.781,-.19+j*.545,.287,.12,.198)
  }
 }
 for(let i=0;i<60;i++){
  const a=pi*i/30
  b(g,steel,0,.713*Math.sin(a),.713*Math.cos(a),.117,.039,.042).rotation.x=-a
 }
}
export function turning(f,g){
 for(const i of sides){
  for(let j=0;j<3;j++){
   const a=j*2*pi/3
   b(g,steel,i*.677,.32*Math.sin(a),.32*Math.cos(a),.12,.092,.102).rotation.x=-a
  }
  b(f,steel,0,.776,i*.146,2.087,.092,.063)
  b(f,ink,i*1.07,.863,.517,.131,.194,.157)
 }
 cy(f,steel,0,.863,.517,.05,2.19,'x')
 for(let j=-23;j<=23;j++)ring(f,ink,j*.042,.863,.517,.05,.007,'x')
}
export function furnaceBands(g,f,k,hood=g){
 if(!mechanism(g)){const _r=group(g);_r.userData.mechanism='shell';g=_r}
 for(let i=0;i<16;i++){
  const a=i*pi/8,s=Math.sin(a),c=Math.cos(a)
  rod(g,ink,[.678*s,-.61,.678*c],[.818*s,.625,.818*c],.024)
  for(let j of sides)cy(g,steel,.821*s,.729+j*.052,.821*c,.017,.028,'y',1,6)
 }
 cy(g,navy,0,.733,0,.859,.071)
 ring(g,steel,0,.776,0,.811,.037)
 for(let j of sides){
  const side=k==='blast'?group(f):f
  if(side!==f)side.userData.split=[j*1.12,0,0,.06]
  b(side,ink,j*1.311,.479,-.254,.444,.107,.67)
  for(let h of [.605,1.473])socket(side,j*1.311,h,.028,.113)
  cy(side,steel,j*1.124,1.473,-.254,.24,.069,'x')
  if(k==='blast'||k==='furnace'){
   for(let y of [1.13,2.14,2.814])cy(f,navy,j*1.556,y,-.517,.158,.057)
   for(let i=0;i<5;i++)ring(hood,steel,0,1.645+i*.051,0,.46,.013)
  }
 }
 if(k==='arc')for(let j=-1;j<=1;j++){
  cy(g,'#b07245',j*.443,1.786,0,.14,.125)
  pipe(g,ink,[[j*.443,1.786,0],[j*.443,1.786,-.482],[j*.443,1.332,-.629]],.047)
 }
}
export function trough(f,k){
 for(let j of sides){
  b(f,steel,0,1.069,-.284+j*.675,3.697,.082,.098)
  for(let n=-4;n<=4;n++){
   b(f,navy,n*.396,.741,-.284+j*.706,.061,.635,.074)
   for(let h of [.536,.941])bolt(f,n*.396,h,-.284+j*.751)
  }
 }
 if(k==='electro'||k==='coke'){
  for(let n=-3;n<=3;n++){
   b(f,k==='electro'?'#bc7b53':ink,n*.45,2.337,-.393,.158,.092,1.248)
   for(let j of sides)bolt(f,n*.45,2.389,-.393+j*.556,.024,'y')
  }
 }else{
  for(let i=-5;i<=5;i++){
   cy(f,steel,i*.305,1.158,-.608,.108,.51,'z')
   b(f,navy,i*.305,1.076,-.342,.228,.269,.08)
   socket(f,i*.305,1.158,-.301,.086)
  }
  for(let j of sides)pipe(f,steel,[[1.56*j,.804,.391],[1.56*j,.804,.628],[1.56*j,.121,.628]],.051)
 }
}
export function vents(f,m,on,k){
 for(let j of sides){
  const x=j*.68
  cy(f,ink,x,2.744,-.349,.236,.033)
  ring(f,steel,x,2.781,-.349,.206,.012)
  const fan=group(m,x,2.771,-.349)
  for(let a=0;a<6;a++){
   const q=group(fan);q.rotation.y=pi*a/3
   b(q,alu,.105,0,0,.143,.018,.072,.008).rotation.x=.27
  }
  on((u,a,t)=>fan.rotation.y=t*5)
  for(let a=-2;a<=2;a++)b(f,ink,x+a*.058,2.807,-.349,.012,.011,.4)
  b(f,steel,j*1.277,1.48,.951,.074,.955,.061)
  for(let h of [1.111,1.889])bolt(f,j*1.277,h,.992)
  if(k!=='spray')for(let i=0;i<5;i++)b(f,alu,j*1.241,1.912,-.625+i*.31,.042,.326,.276)
 }
 b(f,ink,0,2.103,0,2.4,.086,.598)
}
export function joint(p,x,y,z,r){
 socket(p,x,y,z,r)
 cy(p,steel,x,y,z+.064,r*.32,.023,'z',1,8)
}
export function gantry(f,x,H){
 const _r=group(f);_r.userData.mechanism='gantry';f=_r
 for(let j of sides){
  const z=j*.91
  for(let s of sides){
   bolt(f,x+s*.223,.189,z,.029,'y')
   b(f,steel,x+s*.148,.32,z,.039,.29,.173)
   b(f,ink,x+s*.103,H-.311,z+j*.111,.029,H*.157,.027)
   for(let h of [.28,H-.194,H])bolt(f,x+s*.093,h,z+j*(h===H?.178:.114))
  }
  b(f,steel,x,H-.117,z,.339,.036,.289)
 }
}
export function pressKit(f,g){
 const _r=group(f);_r.userData.mechanism='press';f=_r
 for(let j of sides){
  cy(f,navy,0,3.064+j*.181,0,.421,.074)
  for(let s of sides){
   cy(f,steel,j*.572,1.792,s*.587,.034,1.625)
   cy(g,navy,j*.572,.136,s*.587,.074,.224)
   ring(g,alu,j*.572,.248,s*.587,.058,.008)
  }
  pipe(f,steel,[[j*.34,3.089,0],[j*.698,3.089,0],[j*.698,2.872,0]],.031)
 }
 for(let i=0;i<12;i++)bolt(f,.379*Math.sin(pi*i/6),3.291,.379*Math.cos(pi*i/6),.018,'y')
 for(let i=-3;i<=3;i++){
  b(f,navy,i*.17,2.728,.97,.091,.192,.019)
  bolt(g,i*.181,.103,.681,.017)
 }
}
export function optics(f,scan,inspect){
 const _r=group(f);_r.userData.mechanism='sensor';f=_r
 for(let j of sides){
  b(f,navy,0,2.132,j*.281,1.88,.102,.079)
  b(f,steel,0,2.089,j*.281,1.852,.031,.084)
  b(scan,blue,0,2.028,j*.273,.269,.124,.087)
  for(let s of sides)bolt(scan,s*.081,2.029,j*.324)
  if(inspect){
   cy(scan,steel,0,1.842+j*.039,0,.111,.018)
   b(scan,alu,j*.16,1.887,0,.042,.039,.375)
   b(scan,white,j*.16,1.862,0,.033,.017,.352)
  }else{
   cy(f,ink,0,1.19,j*.899,.102,.33,'z')
   cy(f,steel,0,1.19,j*1.069,.06,.044,'z')
  }
 }
 if(inspect){
  cy(scan,ink,0,1.756,0,.092,.048)
  cy(scan,'#17605b',0,1.726,0,.068,.024)
 }
}
export function manifold(f){
 const _r=group(f);_r.userData.mechanism='manifold';f=_r
 for(let x of [-.528,1.185]){
  pipe(f,steel,[[x,.834,.488],[x,.834,-.22]],.074)
  flange(f,x,.834,.386,.107,'z')
 }
 for(let x of [-.264,.678])flange(f,x,.834,.488,.113,'x')
 cy(f,navy,.212,.834,.488,.121,.191,'x',1,8)
 cy(f,steel,.212,.982,.488,.029,.206)
 ring(f,'#973728',.212,1.093,.488,.153,.018)
 for(let i=0;i<3;i++)b(f,ink,.212,1.093,.488,.291,.021,.022).rotation.y=i*pi/3
 pipe(f,steel,[[-1.83,.81,-.6],[-1.83,.81,-1.195],[-1.83,.025,-1.195]],.073)
 flange(f,-1.83,.167,-1.195,.118)
 flange(f,-1.83,1.807,-.6,.109)
}
export function smt(f,m,on,pcb){
 const _r=group(f);_r.userData.mechanism='head';f=_r
 const bridge=group(m),slide=group(bridge),spindle=group(slide)
 for(const s of sides){
  b(f,navy,s*.79,1.141,-.685,.126,2.27,.152)
  b(f,navy,s*.79,1.141,1.066,.126,2.27,.152)
  b(f,blue,s*.79,2.282,.21,.247,.154,2.085,.029)
  b(f,steel,s*.79,2.37,.21,.088,.033,2.028)
  b(bridge,ink,s*.79,2.422,0,.196,.092,.307)
  b(bridge,steel,0,2.464,s*.117,1.498,.066,.041)
  for(let j of sides)b(f,ink,j*1.811,.897,s*.377,.079,.157,.091)
  b(f,alu,0,.952,s*.377,3.782,.074,.056)
  for(let j=-3;j<=3;j++)bolt(f,j*.58,.995,s*.377,.012,'y')
 }
 b(bridge,navy,0,2.456,0,1.773,.151,.212,.017)
 b(slide,blue,0,2.226,0,.351,.404,.329,.029)
 cy(slide,steel,0,2.566,0,.11,.223)
 cy(slide,ink,0,2.694,0,.126,.053)
 cy(slide,navy,0,1.901,0,.122,.328)
 cy(spindle,steel,0,.481,0,.06,.861)
 cy(spindle,ink,0,.127,0,.079,.132)
 cy(spindle,alu,0,.038,0,.031,.079)
 b(f,navy,0,.973,1.129,1.045,.146,.717)
 b(f,navy,0,.985,1.517,1.054,.12,.166)
 for(let s of sides)b(f,ink,s*.441,.479,1.327,.079,.954,.089)
 for(let i=0;i<4;i++){
  const x=(-.433+i*.277)*.779,z=(i%2?.115:-.12)*.779
  const reel=group(m,x,.648,1.579)
  cy(reel,ink,0,0,0,.289,.146,'x')
  for(let s of sides){
   cy(reel,steel,s*.081,0,0,.319,.012,'x')
   for(let j=0;j<6;j++)cy(reel,navy,s*.09,.192*Math.sin(j*pi/3),.192*Math.cos(j*pi/3),.074,.012,'x')
  }
  cy(reel,navy,0,0,0,.075,.217,'x')
  b(f,ink,x,1.053,1.159,.194,.036,.708)
  rod(f,steel,[x,.929,1.579],[x,1.052,1.422],.021)
  for(let n=0;n<7;n++)cy(f,alu,x+.085,1.075,.849+n*.093,.008,.008)
  const chip=group(m)
  b(chip,dark,0,0,0,.148,.075,.237,.011)
  for(const s of sides)for(let n=-3;n<=3;n++)b(chip,alu,s*.08,-.028,n*.03,.026,.022,.013)
  cy(chip,white,-.047,.04,-.091,.011,.006)
  on(u=>{
   const v=(u-.196)/.15-i,lift=smooth((v-.14)/.16)-smooth((v-.55)/.16)
   const travel=smooth((v-.29)/.27)
   reel.rotation.x=-smooth((v-.2)/.6)*.68
   chip.position.set(x+(v>.71?pcb.position.x:0),1.109-.045*travel+.364*lift,.988+(z-.988)*travel)
   if(v>=0&&v<1||i===0&&v<0||i===3&&v>=1){
    const back=smooth((v-.835)/.165)
    slide.position.x=x+(i===3?0:.277*.779*back)
    bridge.position.z=.988+(z-.988)*(travel-back)
    spindle.position.y=1.147-.045*travel+.364*lift+.32*(1-smooth(v/.14)+smooth((v-.71)/.125))
   }
  })
 }
 cy(f,steel,0,.648,1.579,.031,1.038,'x')
 for(let s of sides)b(f,navy,s*.491,.802,1.577,.048,.392,.098)
}
