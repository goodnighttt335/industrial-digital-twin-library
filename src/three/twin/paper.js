import {precise} from './precision.js'
import {V,group,b,cy,pi,clamp,ring,rod,pipe,roll,motor,panel,rail,feet,belt,arcShell,ink,navy,blue,trim,white,steel,alu,dark,safety,gold,green,kraft,pulp,wet,water} from './kit.js'
const frac=t=>t-Math.floor(t)
export const paperNotes=[
 '拆去捆扎物的废纸落入槽内。转子带动浆水循环，使纸张解离成纤维悬浮液。',
 '看筛鼓和锥形除渣器。不同分离环节排出杂物，合格浆向网部输送。',
 '流浆箱将浆料铺到运行的成形网上。水向下流入白水盘，纤维留在网上形成湿纸页。',
 '压辊夹区脱水，纸幅随后与烘缸接触。颜色变化表示水分逐段减少。',
 '纸幅随卷筒转动逐层累积。末段切换到复卷示意，母卷逐渐变小，两只窄卷同步增大。省略换轴和穿纸。'
]
// Cross-section of five dryer cans: internal common tangents, then circular contact arcs.
export function dryingPath(){
 const R=.410,dx=.663,dy=.60
 const hubs=Array.from({length:5},(_,i)=>[-.819+i*dx,1.01+(i%2)*dy,i%2?-1:1])
 const turn=Math.asin(2*R/Math.hypot(dx,dy))-Math.atan2(dy,dx)
 const path=[[-1.16,1.42]]
 for(let i=0;i<5;i++){
  const [x,y,s]=hubs[i],start=i?turn*s:0,end=i===4?0:-turn*s
  for(let j=0;j<=12;j++){
   const a=start+(end-start)*j/12
   path.push([x-s*R*Math.sin(a),y+s*R*Math.cos(a)])
  }
 }
 path.push([2.30,1.42])
 return {path,hubs}
}
export function paper(index,f,m){
 const anim=[],add=fn=>anim.push(fn),dir=[-1,1]
 const H=1.42
 function line(points,c=steel){
  pipe(f,c,points,.116)
  for(let i=1;i<points.length;i++){
   const a=V(...points[i-1]),z=V(...points[i]),len=a.distanceTo(z)
   if(len<.32)continue
   const flange=cy(f,navy,...a.clone().lerp(z,.21).toArray(),.153,.055)
   flange.quaternion.setFromUnitVectors(V(0,1,0),z.clone().sub(a).normalize())
   const dot=cy(m,'#00c6b6',...points[i],.132,.162)
   dot.quaternion.copy(flange.quaternion)
   add(t=>dot.position.lerpVectors(a,z,frac(t*1.2/len)))
  }
 }
 function drive(x,y,r,sign=-1,len=1.7,col=steel){
  let o=roll(m,x,y,r,len,col)
  for(let j of dir){
   b(f,blue,x,y/2,j*(len/2+.182),.14,y,.12)
   b(f,ink,x,y,j*(len/2+.182),.23,.23,.1,.025)
   for(const s of dir){
    cy(f,steel,x+s*.082,y+.081,j*(len/2+.237),.016,.025,'z',1,6)
    cy(f,steel,x+s*.082,y-.081,j*(len/2+.237),.016,.025,'z',1,6)
   }
   cy(f,alu,x,y,j*(len/2+.24),.072,.05,'z')
  }
  add(t=>o.rotation.z=t*sign*1.2/r)
 }
 function sheet(x1,x2,col,y=H){
  b(f,col,(x1+x2)/2,y,0,x2-x1,.035,1.39)
  const count=Math.max(1,Math.floor((x2-x1)/.37))
  for(let i=0;i<count;i++){
   let mark=b(m,col===wet?'#bd9162':'#ebbf80',0,y+.02,(i%4-1.5)*.27,.075,.005,.007)
   add(t=>mark.position.x=x1+.04+frac((i/count)+t*1.2/(x2-x1))*(x2-x1-.08))
  }
 }
 function platform(x,w,h,z=-1.15){
  feet(f,x,z,w,.48,h);rail(f,x-w/2,h+.04,z-.21,w)
 }
 function waterDrops(x,y,depth,w){
  for(let j=0;j<16;j++){
   let drop=cy(m,water,x+((j*13%17)/17-.5)*w,y,(j%5-2)*.25,.016,.115)
   add(t=>drop.position.y=y-depth*frac(t*1.8+j*.177))
  }
 }
 if(index===0){
  const x=.96,ax=group(f,x,0,0)
  feet(ax,0,0,1.83,1.85,.51)
  cy(ax,steel,0,.85,0,.98,.57,'y',.58)
  arcShell(ax,alu,0,1.72,0,.98,1.19,1.09,4.104)
  for(let y of [1.16,2.34])ring(ax,y>2?blue:ink,0,y,0,.99,.053)
  for(let j=0;j<9;j++){
   const a=1.1+j*.51
   b(ax,navy,Math.sin(a),1.75,Math.cos(a),.07,1.15,.062).rotation.y=a
  }
  for(let i=0;i<=30;i++){
   const a=1.1+i*.136,x=Math.sin(a),z=Math.cos(a)
   for(const y of [1.22,2.405])cy(ax,steel,x,y,z,.021,.047,'y',1,6)
  }
  for(let a of [1.34,2.36,3.38,4.4]){
   const leg=group(ax);leg.rotation.y=a
   b(leg,steel,0,1.22,1.013,.136,.076,.119)
   b(leg,ink,0,.898,1.01,.093,.604,.09)
   b(leg,steel,0,.576,1.01,.196,.042,.19)
  }
  const swirl=group(m,x,1.41,0)
  cy(swirl,pulp,0,-.14,0,.967,.284)
  cy(swirl,steel,0,.07,0,.23,.22,'y',1.4)
  if(precise){
   cy(swirl,ink,0,.182,0,.19,.025)
   cy(swirl,alu,0,.199,0,.117,.024)
   for(let j=0;j<8;j++)cy(swirl,alu,.154*Math.cos(j*pi/4),.205,.154*Math.sin(j*pi/4),.016,.022,'y',1,6)
   for(let j=0;j<9;j++){
    const g=group(ax);g.rotation.y=1.1+j*.51
    b(g,steel,0,1.657,1.035,.107,.137,.016)
    for(const s of dir)cy(g,ink,0,1.657+s*.044,1.052,.014,.018,'z',1,6)
   }
  }
  for(let i=0;i<5;i++){
   let g=group(swirl);g.rotation.y=i*2*pi/5
   b(g,navy,.41,.051,0,.48,.092,.12).rotation.y=.34
  }
  for(let i=0;i<39;i++){
   const a=i*2.4,r=.38+(i%11)*.046
   const o=b(swirl,[kraft,white,wet,'#f5dca1'][i%4],Math.cos(a)*r,.013+i%3*.015,Math.sin(a)*r,.094,.025,.057);o.rotation.y=i
  }
  add(t=>swirl.rotation.y=t*2.27)
  motor(ax,0,.38,.92,.225)
  const load=group(f,-1.08,2.05,0);load.rotation.z=.46
  b(load,ink,0,0,0,2.95,.19,1.13,.05)
  for(let s of dir){
   b(load,blue,0,.01,.59*s,2.98,.29,.07,.02)
   for(let j=0;j<10;j++)cy(load,alu,j*.3-1.36,.01,.633*s,.047,.035,'z')
   for(let j=0;j<10;j++)cy(load,dark,j*.3-1.36,.01,.664*s,.025,.027,'z',1,6)
   b(load,steel,0,-.139,.61*s,2.98,.02,.119)
   b(load,steel,0,.14,.61*s,2.98,.02,.119)
   rod(f,ink,[-2.1,0,.43*s],[-2.1,1.5,.43*s],.082)
   rod(f,ink,[-2.1,.22,.43*s],[-.35,2.31,.43*s],.055)
  }
  for(let j=0;j<13;j++){
   const bar=b(m,steel,0,0,0,.06,.045,1.1)
   add(t=>{const a=frac(t*.31+j/13)*2.87-1.435;bar.position.set(-1.14+a*.896,2.16+a*.444,0);bar.rotation.z=.46})
  }
  for(let k=0;k<2;k++){
   const bale=group(m)
   for(let j=0;j<8;j++)b(bale,[kraft,'#e6c28c',white,'#a57542'][j%4],0,.03+j*.058,0,.67-j%3*.025,.055,.795,.011).rotation.y=.08*Math.sin(j)
   add(t=>{
    let u=frac(t*.233+k/2),a=Math.min(1,u/.70)*2.58-1.18,q=clamp((u-.70)/.30)
    bale.position.set(-1.16+.896*a+q*.81,2.196+.444*a-1.54*q*q,0)
    bale.rotation.z=.46-1.88*q
    bale.scale.setScalar(1-clamp((q-.69)/.31))
   })
  }
  platform(.96,2.24,1.76,-1.3)
  pipe(f,water,[[2.08,0,-.75],[2.08,2.73,-.75],[1.33,2.73,-.52],[1.33,2.45,-.52]],.066)
  cy(m,water,1.33,1.97,-.52,.041,1.02)
  line([[1.63,.83,0],[2.3,.83,0]])
  panel(f,-.26,1.05,.73)
  b(f,ink,-.26,.47,.66,.06,.92,.07)
 }else if(index===1){
  line([[-2.3,.83,0],[-1.95,.83,0],[-1.95,1.61,0],[-1.47,1.61,0]])
  const x=-.77,p=group(f,x,0,0)
  feet(p,0,0,1.56,1.7,.55)
  cy(p,blue,0,.78,0,.75,.36)
  arcShell(p,steel,0,1.54,0,.71,1.2)
  cy(p,alu,0,2.19,0,.72,.23,'y',.74)
  for(let h of [.99,2.11,2.32]){
   ring(p,ink,0,h,0,.727,.043)
   for(let j=0;j<14;j++)cy(p,steel,.73*Math.sin(j*pi/7),h+.035,.73*Math.cos(j*pi/7),.032,.071,'y',1,6)
  }
  motor(p,0,2.668,0,.261,'y')
  let drum=group(m,x,1.55,0)
  cy(drum,wet,0,0,0,.51,1.08)
  for(let i=0;i<32;i++)cy(drum,alu,.524*Math.cos(i*pi/16),0,.524*Math.sin(i*pi/16),.022,1.085)
  add(t=>drum.rotation.y=-2.8*t)
  line([[-.1,1.77,0],[.24,1.77,0],[.24,2.49,0],[1.49,2.49,0]])
  for(let j=0;j<3;j++){
   const pos=.57+j*.49
   cy(f,alu,pos,1.66,0,.21,1.12,'y',.24)
   cy(f,blue,pos,2.21,0,.22,.35)
   cy(f,navy,pos,2.41,0,.12,.21)
   cy(f,steel,pos,1.02,0,.061,.39)
   ring(f,gold,pos,2,0,.206,.027)
   const reject=cy(m,kraft,pos,.72,0,.032,.086)
   add(t=>reject.position.y=.84-.38*frac(t*1.2+j/3))
  }
  b(f,ink,1.065,.32,0,1.58,.53,.72,.04)
  for(let j of dir)b(f,blue,1.07+j*.78,1.09,-.37,.08,2.18,.11)
  b(f,navy,1.07,1.97,-.28,1.68,.12,.17)
  platform(.04,3.55,1.43)
  line([[1.56,2.27,0],[2,2.27,0],[2,1.29,0],[2.3,1.29,0]])
  b(f,ink,-.68,.457,.822,.08,.837,.151)
  panel(f,-.68,.62,.95)
 }else if(index===2){
  line([[-2.3,1.29,0],[-1.96,1.29,0],[-1.96,1.65,0],[-1.52,1.65,0]])
  feet(f,-1.27,0,.84,1.89,1.26)
  b(f,navy,-1.26,1.64,0,.74,.65,1.84,.07)
  b(f,alu,-1.26,2,0,.78,.108,1.94)
  b(f,steel,-.88,1.66,0,.47,.18,1.52).rotation.z=-.32
  for(let k=-4;k<=4;k++)cy(f,blue,-1.09,2.11,k*.175,.04,.16)
  platform(.42,3.34,1.01,-1.36)
  b(f,blue,.62,.36,0,3.2,.29,1.82,.06)
  b(f,water,.62,.51,0,3.06,.035,1.7)
  pipe(f,blue,[[.25,.29,.81],[.25,.29,1.11],[-1.87,.29,1.11],[-1.87,.29,-.8],[-1.87,1.46,-.8],[-1.5,1.46,-.8]],.08)
  for(let i=0;i<8;i++)drive(-.69+.388*i,1.224,.156,-1,1.54,i%2?steel:ink)
  b(f,green,.69,1.392,0,3.13,.023,1.512);b(f,green,.69,1.04,0,3.13,.023,1.512)
  sheet(-.91,.21,pulp);sheet(.21,2.3,wet)
  waterDrops(.67,1.02,.49,2.88)
  b(f,ink,1.97,.375,1.068,.083,.734,.088)
  panel(f,1.97,.75,1.09)
 }else if(index===3){
  platform(.11,3.92,1.28,-1.37)
  for(let j of dir)drive(-1.72,H+j*.4,.38,j,1.72,ink)
  b(f,blue,-1.72,2.38,0,.92,.125,2.16)
  for(let s of dir)cy(f,steel,-1.72,2.55,s*.88,.125,.35)
  b(f,navy,-1.72,.265,0,.92,.32,1.67,.045)
  waterDrops(-1.72,.64,.24,.77)
  sheet(-2.3,-1.16,wet)
  const {path,hubs}=dryingPath()
  let L=0,arcs=[]
  for(let [x,y,s] of hubs){
   drive(x,y,.392,-s,1.77,s>0?alu:steel)
   if(s>0)for(let side of dir)b(f,navy,x,.16,side*1.12,.74,.22,.21,.022)
  }
  for(let j=1;j<path.length;j++){
   const [x,y]=path[j-1],[xx,yy]=path[j],a=Math.atan2(yy-y,xx-x),length=Math.hypot(xx-x,yy-y)
   b(f,x<-.11?'#ab7947':x<1.29?'#bf8854':'#d39d61',(x+xx)/2,(y+yy)/2,0,length+.0013,.035,1.39).rotation.z=a
   arcs.push({x,y,start:L,end:L+length,a})
   L+=length
  }
  for(let j=0;j<16;j++){
   const mark=b(m,'#ebbf80',0,0,(j%5-2)*.245,.042,.009,.016)
   add(t=>{
    const u=(1.2*t+j*L/16)%L
    const {x,y,start,a}=arcs.find(e=>e.end>u)||arcs[0]
    mark.position.x=x+(u-start)*Math.cos(a)-.018*Math.sin(a)
    mark.position.y=y+(u-start)*Math.sin(a)+.018*Math.cos(a)
    mark.rotation.z=a
   })
  }
  pipe(f,steel,[[-.72,.41,1.18],[1.98,.41,1.18],[1.98,.41,-1]],.045)
  for(let j=0;j<10;j++){
   let v=b(m,'#fbfcff',-.65+j*.266,2.41,.2,.027,.2,.026)
   add(t=>{let a=frac(t*.71+j*.34);v.position.y=2.09+.55*a;v.scale.y=.16*Math.sin(a*pi);v.position.x=-.65+j*.266+.092*Math.sin(a*6)})
  }
 }else{
  sheet(-2.3,.08,'#d49c60')
  const joint=b(m,'#d49c60',.23,H,0,.302,.035,1.39)
  drive(-1.79,H-.264,.245);drive(-.85,H+.218,.199,1)
  const reel=group(m,.38,2.1,0),wrap=group(reel)
  cy(wrap,kraft,0,0,0,1,1.58,'z',1,80)
  for(let s of dir){
   cy(wrap,'#dfb67d',0,0,.799*s,1,.022,'z',1,80)
   for(let i=0;i<18;i++)ring(wrap,'#c8945d',0,0,s*.813,.2+i*.045,.005,'z')
   cy(reel,ink,0,0,s*.85,.144,.13,'z')
   cy(reel,steel,0,0,s*1.14,.09,.53,'z')
   b(f,blue,.38,1.42,s*1.252,.34,2.67,.24,.044)
   b(f,ink,.38,2.1,s*1.38,.13,1.04,.024)
   b(f,navy,.38,.21,1.25*s,1.85,.26,.54,.044)
  }
  b(wrap,'#e7bd85',0,.999,0,.045,.012,1.584)
  for(let j of dir)drive(.38+j*.46,.97,.415,-1,1.68,ink)
  b(f,'#556b81',2.96,-.194,0,1.35,.203,3.76,.042)
  b(f,'#d7e3ed',2.96,-.053,0,1.35,.101,3.736,.037)
  for(let j of dir)b(f,white,2.96,.005,1.641*j,1.35,.008,.037)
  drive(1.588,H-.174,.156,-1,1.629,steel)
  const splitter=roll(m,1.588,H+.165,.144,.045,steel)
  b(f,navy,1.588,1.909,0,.147,.123,1.993)
  b(f,ink,1.588,1.754,0,.05,.3,.042)
  for(let s of dir){
   b(f,blue,2.65,1.202,s*.977,.25,2.404,.183,.034)
   b(f,ink,2.65,1.83,s*1.077,.114,1.003,.04)
   b(f,navy,2.65,.112,s*.99,.818,.194,.369)
   rod(f,steel,[1.588,0,s*.978],[1.588,1.901,s*.978],.056)
  }
  const bands=group(m),split=group(m,2.65,H+.18,0),daughters=group(split)
  cy(split,steel,0,0,0,.079,2.077,'z')
  b(bands,'#d49c60',.985,H,0,1.211,.035,1.39)
  for(let s of dir){
   b(bands,'#d49c60',2.12,H,s*.36,1.062,.035,.675)
   cy(daughters,kraft,0,0,s*.36,1,.673,'z',1,64)
   for(let j=1;j<=9;j++)ring(daughters,'#e8bf88',0,0,s*.699,j*.099,.012,'z')
  }
  add(t=>{
   const q=clamp((t-21.45)/3.55),initial=Math.sqrt(.28+.0225*21.45),r=Math.sqrt(.28+.0225*Math.min(t,21.45)-.445*q)
   wrap.scale.set(r,r,1);reel.position.y=H+.018+r
   reel.rotation.z=(Math.sqrt(.28+.0225*Math.min(t,21.45))-Math.sqrt(.28))*2.4/.0225+(initial-r)*2.4*3.55/.445
   joint.visible=t<21.45;bands.visible=!joint.visible
   const r2=Math.sqrt(.024+.445*q)
   daughters.scale.set(r2,r2,1);split.position.y=H+.018+r2
   split.rotation.z=(r2-Math.sqrt(.024))*2.4*3.55/.445
   splitter.rotation.z=q*3.55*1.2/.144
  })
  panel(f,1.03,1.16,1.37);b(f,ink,1.03,.6,1.34,.08,1,.08)
  platform(.15,3.16,.71,-1.59)
 }
 return t=>anim.forEach(fn=>fn(index===4?t:Math.min(t,21.45)))
}
