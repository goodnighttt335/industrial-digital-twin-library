import {dairy} from './dairy.js'
import {dedicated} from './special.js'
import {manifold,smt,liftProfile,joint,gantry,pressKit,optics,furnaceBands,trough,vents,rotary,turning,screenDrive,vessel,filterUnit,fillHead,hopperRibs,support,extrusion,bolt} from './detail.js'
import {group,b,cy,pi,clamp,smooth,ring,rod,pipe,roll,motor,panel,rail,feet,belt,arcShell,ink,navy,blue,trim,white,steel,alu,dark,safety,gold,green,kraft,pulp,wet,water} from './kit.js'
import {sample,tint} from './materials.js'
import * as T from 'three'
const both=[-1,1]
export function buildMachine({machine:k,input,output,variant,code},f,m){
 if(code?.startsWith("14a-"))return dairy(code,f,m)
 const custom=dedicated(code,f,m,input,output)
 if(custom&&!custom.extra)return custom
 const fn=[],on=a=>fn.push(a),inSet=(...a)=>a.includes(k),h=.89
 const source=tint[input]||steel,color=tint[output]||blue
 let display=false,note='',hasBelt=false,gap=.8
 function bench(){if(hasBelt)return;hasBelt=true;belt(f,0,h,0,4.16,1.42)}
 function spin(g,axis='y',rate=2){on((u,a,t)=>g.rotation[axis]=rate*t);return g}
 function fence(x,w,y=1.04){feet(f,x,-1.12,w,.56,y);rail(f,x-w/2,y+.06,-1.34,w)}
 function portal(x=0,width=1.55,H=2.53){
  for(let j of both){
   b(f,navy,x,(H+.12)/2,j*.91,.293,H-.12,.212,.031)
   b(f,ink,x,.09,j*.91,.62,.18,.47)
   b(f,steel,x+.135,H/2,j*.91,.04,H-.38,.083)
  }
  gantry(f,x,H)
  b(f,blue,x,H,0,.49,.236,2.155,.041)
  b(f,alu,x,H-.125,0,.39,.064,width)
 }
 function drum(x,y,r,dir=-1,len=1.44,col=alu,z=0){
  const g=roll(m,x,y,r,len,col,z)
  for(let j of both){
   b(f,navy,x,y/2,z+j*(len/2+.163),.128,y,.116)
   if(j>0)support(f,x,y,z+len/2+.218,r)
   b(f,dark,x,y,z+j*(len/2+.172),.211,.213,.081,.029)
  }
  spin(g,'z',dir*1.1/r);return g
 }
 function vat(x,y,z,r,H,col,agitate=false){
  const q=group(f,x,y,z);q.userData.mechanism='tank';vessel(q,r,H,agitate)
  cy(q,steel,0,.14,0,r,.28,'y',.74)
  arcShell(q,alu,0,H/2,0,r,H)
  for(let t of [.04,H-.033])ring(q,navy,0,t,0,r,.037)
  const fluid=cy(m,col,x,y+.166,z,r*.96,.6);fluid.userData.mechanism='fluid'
  on((u,a)=>{fluid.scale.y=.32*H+.43*H*a;fluid.position.y=y+fluid.scale.y*.5})
  if(agitate){
   b(q,blue,0,H+.05,0,r*2+.15,.121,.29);motor(q,0,H+.351,0,.184,'y')
   const g=group(m,x,y+H*.58,z);g.userData.mechanism='agitator'
   cy(g,ink,0,0,0,.048,H)
   for(let j=0;j<3;j++)b(g,navy,0,(j-1)*.19,0,r*1.64,.103,.081).rotation.y=j*pi/3
   spin(g,'y',3.3)
  }
 }
 function pipeflow(x,y,z,w,c){
  rod(f,steel,[x,y,z],[x+w,y,z],.074)
  const mark=cy(m,c,x,y,z,.087,.18,'x')
  on((u,a,t)=>mark.position.x=x+(t*.76%1)*w)
 }
 function hopper(x,y,z,r){
  const hopperBody=group(f);hopperBody.userData.mechanism='hopper'
  hopperRibs(hopperBody,x,y,z,r)
  cy(hopperBody,steel,x,y,z,r,.57,'y',.297,12)
  cy(hopperBody,alu,x,y+.369,z,r,.18,'y',1,12)
  cy(hopperBody,source,x,y+.461,z,r*.94,.012)
  ring(hopperBody,navy,x,y+.455,z,r,.027)
 }
 if(inSet('store','farm','column','tower','blast','silo','bag','feed','tank','membrane','filter','vat','mixer','spinner','extrude','fill','mill','screen','sorter','shred','thresher','opener','drum','kiln','lathe','furnace','coke','arc','ladle','electro','converter','cast','cooler','bath','rack','bin','creel','spin','wind','loom','wire','rod','roller','coat','draw','builder','print','join','inspect','edge','polish','card'))display=true
 if(inSet('store','farm','column','tower')){
  const tower=inSet('column','tower')
  const layout=variant==='finishing'?[[-1.42,2.9,.319],[-.56,2.53,.315]]:
    k==='column'?[[-1.32,2.82,.366],[-.15,3.91,.415],[.958,1.845,.264]]:
    k==='tower'?[[-1.58,3.64,.26],[-.656,2.58,.344],[.362,2.27,.33],[1.367,3.01,.329]]:
    k==='farm'?[[-1.133,1.405,.668],[.423,1.824,.659]]:[[-.9,2.08,.787],[.86,2.08,.787]]
  const count=layout.length
  if(variant==='finishing'){
   for(const x of [.287,1.855])for(const z of [-.85,.156])b(f,ink,x,1.27,z,.086,2.54,.086)
   for(let h of [.415,1.136,1.853,2.573]){
    b(f,navy,1.071,h,-.353,1.707,.086,1.113)
    if(h>2.5){rail(f,.219,h+.04,.193,1.71);continue}
    cy(f,steel,1.071,h+.303,-.32,.229,1.624,'x')
    for(let sign of both){
     cy(f,ink,1.071+.714*sign,h+.303,-.32,.267,.062,'x')
     cy(f,alu,1.071+.808*sign,h+.303,-.32,.199,.16,'x')
     b(f,steel,1.071+.458*sign,h+.11,-.32,.088,.158,.376)
    }
    pipe(f,alu,[[1.961,h+.303,-.32],[2.12,h+.303,-.32],[2.12,h+.303,-1.14]],.036)
   }
   rod(f,steel,[2.12,.224,-1.14],[2.12,2.156,-1.14],.052)
  }
  for(let n=0;n<3;n++){
   const y=.262+n*.119,z=.414+n*.066
   pipe(f,n===2?steel:ink,[[-2.26,y,z],[2.092,y,z],[2.092,y,-1.31]],.039)
   for(let j=-2;j<=2;j++){
    cy(f,alu,j*.824,y,z,.065,.051,'x')
    cy(f,dark,j*.824+.024,y,z,.065,.009,'x')
   }
  }
  for(let x of [-2.033,-.465,.94,1.823]){
   b(f,ink,x,.335,.593,.059,.67,.068)
   b(f,steel,x,.062,.593,.178,.109,.209)
  }
  for(let j=0;j<count;j++){
   const [x,H,r]=layout[j],z=tower?-.27:-.397
   cy(f,tower?alu:white,x,H/2+.18,z,r,H)
   cy(f,steel,x,H+.266,z,r*.71,.17,'y',1.405)
   if(tower){
    for(let a=0;a<2;a++){
     const dx=(a?1:-1)*(r+.079)
     pipe(f,a?steel:ink,[[x,H+.322-a*.412,z],[x+dx,H+.322-a*.412,z],[x+dx,.214,z],[x+dx,.214,.414]],.029)
     for(let i=0;i<4;i++)cy(f,alu,x+dx,.51+i*(H-.632)/4,z,.048,.056)
    }
   }else{
    for(let a=0;a<20;a++)cy(f,ink,x+Math.sin(a*pi/10)*r,H+.314,z+Math.cos(a*pi/10)*r,.014,.285)
    for(let h of [.318,.463])ring(f,safety,x,H+h,z,r,.014)
    cy(f,ink,x-.166,H+.414,z+.29,.09,.141)
   }
   for(let q=0;q<5;q++)ring(f,steel,x,.22+q*H*.24,z,r,.026)
   cy(f,navy,x,.135,z,r*1.066,.27)
   for(let k=0;k<12;k++){
    const a=k*pi/6
    cy(f,ink,x+Math.sin(a)*r*1.035,.283,z+Math.cos(a)*r*1.035,.017,.044,'y',1,6)
   }
   for(let k=0;k<2;k++){
    const y=.65+k*(H-.78)
    cy(f,steel,x+r*.45,y,z+r,.051,.42,'z')
    cy(f,ink,x+r*.45,y,z+r+.2,.107,.045,'z')
    cy(f,alu,x+r*.45,y,z+r+.227,.08,.026,'z')
    for(let a=0;a<6;a++)cy(f,alu,x+r*.45+.088*Math.cos(a*pi/3),y+.088*Math.sin(a*pi/3),z+r+.23,.012,.026,'z',1,6)
   }
   if(tower){
    for(let k=0;k<3;k++){
     const y=.57+k*(H-.58)/3
     cy(f,ink,x,y,z,r+.094,.048);ring(f,steel,x,y+.024,z,r+.082,.018)
     ring(f,safety,x,y+.262,z,r+.073,.013)
     for(let a=0;a<10;a++)rod(f,safety,[x+Math.sin(a*pi/5)*(r+.073),y,z+Math.cos(a*pi/5)*(r+.073)],[x+Math.sin(a*pi/5)*(r+.073),y+.26,z+Math.cos(a*pi/5)*(r+.073)],.01)
    }
   }
   if(!tower)cy(f,blue,x,1.284,z,r*1.01,.097)
   for(let s of both)rod(f,safety,[x+s*.083,.26,z+r],[x+s*.083,H+.18,z+r],.015)
   for(let i=0;i<H/.136;i++)rod(f,ink,[x-.09,.257+i*.136,z+r],[x+.09,.257+i*.136,z+r],.012)
   pipe(f,steel,[[x,H+.28,z],[x,H+.51,z],[x,H+.51,-1.17],[x,.41,-1.17]],.064)
  }
  fence(0,3.7);pipeflow(-1.95,.666,.597,3.9,green)
  note='沿管线指示环看物料去向。罐组与塔器为外观示意，省略内部过程。'
 }else if(inSet('vat','tank','mixer','filter','membrane')){
  feet(f,0,-.32,3.39,1.44,.48)
  if(inSet('membrane','filter')){
   for(let i=0;i<(k==='filter'?3:5);i++){
    const x=k==='filter'?(i-1)*.908:(i-2)*.581,r=k==='filter'?.372:.172
    filterUnit(f,x,r)
    cy(f,white,x,1.435,-.34,r,1.78)
    for(let v of [.625,2.242])cy(f,navy,x,v,-.34,r+.015,.132)
    for(let v of [.846,2.004])ring(f,steel,x,v,-.34,r,.024)
    cy(f,steel,x,2.43,-.34,.068,.235)
    const w=ring(m,green,x,.91,-.34,r+.02,.029)
    on((u,a,t)=>w.position.y=.807+(t*.6+i*.11)%1*1.25)
   }
   pipeflow(-1.809,2.548,-.34,3.617,water)
   note='指示环沿过滤组件移动。前方对照投入与输出样品，不计算过滤效率。'
  }else{
   vat(-.496,.55,-.31,.731,1.687,color,k!=='tank')
   vat(1.06,.57,-.348,.454,1.209,color,k==='mixer')
   manifold(f)
   pipeflow(-.528,.834,.488,1.713,green)
   pipe(f,steel,[[-1.83,.81,-.6],[-1.83,2.68,-.6],[-.84,2.68,-.6],[-.84,2.23,-.6]],.073)
   note=k==='tank'?'观察暂存容器中的液面和出口方向。':'观察槽内转轴与桨叶，以及投料后的液面示意。'
  }
  fence(-.207,3.24,1.493)
 }else if(inSet('silo','bag','feed','spinner','extrude','fill','mill','shred','opener','thresher')){
  const cut=inSet('mill','shred','opener','thresher')
  const x=cut?-.266:-.835
  feet(f,0,-.268,3.49,1.43,.727)
  if(k==='fill'){
   belt(f,0,.962,-.29,3.51,.822)
   b(f,navy,0,1.693,-.96,2.11,1.408,.254)
   cy(f,alu,0,2.502,-.43,.61,.307)
   for(let j of both){
    cy(f,steel,j*1.26,1.783,-.724,.058,1.684)
    cy(f,ink,j*1.26,1.059,-.724,.095,.175)
    cy(f,steel,j*1.26,1.783,.142,.032,1.684)
    b(f,ink,j*1.26,2.617,-.29,.123,.084,1.013)
    b(f,steel,0,2.624,-.29+j*.431,2.638,.075,.091)
    b(f,ink,0,1.136,-.29+j*.413,3.43,.052,.043)
    for(let i=-2;i<=2;i++)cy(f,steel,i*.733,1.043,-.29+j*.413,.019,.178)
   }
   ring(f,steel,0,2.657,-.43,.597,.025)
   cy(f,ink,0,2.697,-.43,.209,.093)
   cy(f,alu,0,2.753,-.43,.19,.047)
   pipe(f,steel,[[0,2.76,-.43],[0,2.98,-.43],[-1.094,2.98,-.43],[-1.094,2.98,-1.18],[-1.094,.1,-1.18]],.045)
   const head=group(m,0,2.12,-.29)
   b(head,blue,0,.114,0,2.77,.236,.613,.048)
   for(let i=-1;i<=1;i++){
    cy(head,steel,i*.825,.354,-.07,.041,.32)
    cy(head,ink,i*.825,.258,-.07,.071,.048)
    cy(head,alu,i*.825,.013,0,.083,.086)
    cy(head,steel,i*.825,-.114,0,.058,.281)
    fillHead(f,head,m,i,output,on)
   }
   on((u,a)=>head.position.y=2.12-.194*liftProfile(u))
   note='三个容器进位后注液，喷嘴抬起，封盖机构前移、落盖、退回。省略理盖供料。'
  }else{
   hopper(x,2.26,-.308,.645)
   if(cut){
    b(f,ink,x,1.436,-.658,1.83,1.269,.54)
    b(f,blue,x,1.99,-.297,1.905,.169,1.366)
    for(let j of both){
     const g=drum(x+.41*j,1.415,.355,j,1.013,steel,-.236)
     for(let a=-3;a<=3;a++)ring(g,navy,0,0,a*.122,.355,.017,"z")
     for(let i=0;i<10;i++)b(g,ink,Math.sin(i*.628)*.354,Math.cos(i*.628)*.354,0,.065,.074,.873).rotation.z=-i*.628
    }
    motor(f,1.254,1.193,-.234,.291)
    note='看两组转动部件与出料口，粒度或纤维状态在前方样品位对照。'
   }else if(k==='extrude'){
    extrusion(f)
    cy(f,blue,-.129,1.374,-.317,.344,2.45,'x')
    cy(f,steel,x,1.799,-.303,.175,.511)
    for(let j=0;j<8;j++)cy(f,steel,-.828+j*.24,1.374,-.317,.369,.103,'x')
    motor(f,-1.53,1.374,-.319,.241,'x')
    b(f,navy,1.189,1.374,-.317,.225,.78,.876)
    const w=output==='pipe'?cy(m,navy,1.3,1.374,-.317,.109,1,'x'):b(m,trim,1.3,1.374,-.317,1,.062,.679)
    on(u=>{let L=.153+.635*u;w.position.x=1.3+L/2;w.scale[output==='pipe'?'y':'x']=L})
    note='看机头右侧连续成形的材料。前方样品用于辨认成形前后的外观。'
   }else{
    cy(f,alu,x,1.904,-.308,.294,.479);cy(f,blue,x,1.673,-.308,.332,.121)
    b(f,blue,x-.567,1.386,-.762,.147,1.235,.141)
    if(k==='spinner')for(let j=-4;j<=4;j++)cy(f,white,x+j*.058,1.202,-.308,.011,.862)
    else for(let j=0;j<14;j++){
     const o=cy(m,source,x+Math.sin(j)*.117,1.15,-.31+Math.cos(j)*.078,.038,.067)
     on((u,a,t)=>o.position.y=1.59-(t*1.81+j/14)%1*.745)
    }
    b(f,ink,x,.823,-.306,.798,.113,.8)
    b(f,blue,.726,1.152,-.315,1.041,.754,1.065,.084)
    motor(f,.726,1.516,-.252,.207)
    pipe(f,steel,[[.726,1.65,-.659],[.726,2.246,-.659],[1.62,2.246,-.659],[1.62,.84,-.659]])
    note='看上部供料装置与下方接收位置。前面的样品台展示交接状态。'
   }
  }
 }else if(inSet('screen','sorter')){
  feet(f,0,-.237,3.42,1.464,1.025)
  const bed=group(m,0,1.521,-.195);bed.userData.mechanism='screen'
  for(let h of [-.166,.157]){
   for(let j=0;j<18;j++)b(bed,alu,-1.437+j*.17,h,0,.081,.049,1.29)
   for(let j of both)b(bed,blue,0,h+.065,j*.65,3.143,.201,.067)
  }
  for(let j=0;j<41;j++){
   const o=cy(bed,j%9?source:wet,0,.232,Math.sin(j*3.71)*.512,.049,.102)
   on((u,a,t)=>{o.position.x=-1.422+2.86*((t*.39+j*.089)%1);o.position.y=.249-.31*smooth((o.position.x+.45)*1.6)*(j%4?1:0)})
  }
  screenDrive(f,m,bed,on)
  bed.rotation.z=-.112
  on((u,a,t)=>bed.position.x=.043*Math.sin(t*18))
  hopper(-1.19,2.339,-.248,.451)
  for(let j of both)b(f,ink,-1.47,1.62,-.22+j*.475,.076,1.313,.11)
  motor(f,1.03,.68,.296,.218)
  note='筛面往复，颗粒在不同出口分流。示意筛分段，省略逐粒判别。'
 }else if(inSet('drum','kiln','lathe','builder','polish')){
  feet(f,0,-.24,3.68,1.596,.687)
  const cylinder=inSet('drum','kiln')
  const g=group(m,0,1.49,-.19)
  if(cylinder){
   rotary(f,g)
   cy(g,k==='kiln'?ink:alu,0,0,0,.679,2.76,'x')
   for(let i of [-1.09,0,1.09])cy(g,blue,i,0,0,.704,.127,'x')
   for(let j=0;j<12;j++)b(g,steel,0,.668*Math.sin(j*pi/6),.668*Math.cos(j*pi/6),2.58,.027,.035)
   for(let j of both){
    cy(g,ink,j*1.389,0,0,.47,.03,'x')
    b(f,navy,j*1.565,1.362,-.25,.338,1.344,1.126,.063)
   }
   hopper(-1.56,2.254,-.281,.433)
  }else{
   for(let j of both){
    b(f,j<0?navy:blue,j*1.302,1.219,-.266,.572,1.11,1.03,.063)
    cy(f,steel,j*.928,1.49,-.19,.281,.296,'x')
    cy(g,ink,j*.737,0,0,.367,.103,'x')
   }
   cy(g,k==='builder'?dark:input==='log'?wet:alu,0,0,0,k==='builder'?.436:.263,1.407,'x')
   if(k!=="builder")turning(f,g)
   const tool=group(m,0,.92,.284)
   b(tool,blue,0,.014,0,.605,.418,.48);b(tool,ink,0,.361,-.044,.149,.383,.135);b(tool,gold,0,.519,-.138,.075,.083,.184)
   on(u=>tool.position.x=-.581+u*1.16)
  }
  spin(g,'x',cylinder?1.37:4.3);motor(f,-1.185,.763,.533,.168)
  note=cylinder?'筒体在支承座之间转动，样品台显示进出料差别。':'观察工件旋转与工具相对移动。轮廓变化以交接样品表示。'
 }else if(inSet('blast','furnace','arc','converter','ladle','electro','coke','cast','bath','cooler')){
  const hot=!inSet('bath','cooler','electro')
  feet(f,0,-.268,3.837,1.487,.391)
  if(inSet('cast','bath','cooler','electro','coke')){
   trough(f,k)
   b(f,ink,0,.748,-.284,3.66,.608,1.377,.08)
   b(f,hot?'#ef7827':k==='bath'?water:steel,0,1.079,-.284,3.48,.073,1.242)
   if(k==='coke'||k==='electro')for(let j=-3;j<=3;j++){
    b(f,steel,j*.45,1.69,-.393,.318,1.217,.987)
    b(f,navy,j*.45,1.793,.108,.26,.752,.071)
   }
   for(let j=0;j<8;j++){
    const o=b(m,k==='bath'?trim:hot?'#ffc35a':dark,0,1.195,.179,.271,.108,.193)
    on((u,a,t)=>o.position.x=-1.49+((t*.32+j/8)%1)*3.018)
   }
   fence(0,3.58,1.18)
  }else{
   const g=group(m,0,1.482,-.254)
   const hood=k==='blast'?group(m,0,1.482,-.254):g
   if(k==='blast'){
    hood.userData.split=[0,1.32,0,0]
    g.userData.split=[0,.35,0,.21]
   }
   cy(g,steel,0,0,0,.823,1.523,'y',.79)
   cy(g,hot?'#ff8537':alu,0,.776,0,.76,.028)
   furnaceBands(g,f,k,hood)
   for(let j of both){
    ring(g,navy,0,j*.584,0,.787+j*.059,.044)
    const side=k==='blast'?group(f):f
    if(side!==f)side.userData.split=[j*1.12,0,0,.06]
    cy(side,ink,.992*j,1.473,-.254,.191,.503,'x')
    b(side,blue,j*1.311,1.003,-.254,.269,1.393,.526,.032)
   }
   if(k==='blast'||k==='furnace'){
    cy(hood,ink,0,1.203,0,.454,.898,'y',1.81);cy(hood,alu,0,1.777,0,.456,.311)
    for(let j of both)pipe(f,steel,[[j*1.556,.746,-.517],[j*1.556,2.929,-.517],[0,2.929,-.517]],.111)
    ring(hood,safety,0,.932,0,.822,.062);fence(0,3.6,1.938)
    pipeflow(-1.574,.667,.416,3.16,safety)
   }else if(k==='arc'){
    for(let j=-1;j<=1;j++)cy(g,dark,j*.443,1.39,0,.105,1.21)
    b(g,blue,0,1.952,0,1.67,.173,.48)
   }else on((u,a)=>g.rotation.z=-a*.68)
   on((u,a)=>g.children[1].material && (g.children[1].scale.x=.708+.055*a))
  }
  note='示意容器、物料状态与交接方向。热态颜色只作区分，不表示温度或现场操作。'
 }else if(inSet('roller','wind','print','coat','builder','card','wire','inspect','join','edge','rod','draw','loom','spin','creel')){
  const cloth=inSet('loom','spin','creel'),reel=k==='wind'
  const col=oneColor(input)
  feet(f,0,-.23,3.692,1.457,.48)
  if(cloth){
   if(k!=='loom')for(let j=-2;j<=2;j++){
    const g=group(m,j*.669,.604,-.158)
    cy(g,navy,0,.58,0,.078,1.19)
    cy(g,white,0,.578,0,.201,.694)
    for(let j of [-1,1])cy(g,blue,0,.58+j*.361,0,.238,.062)
    for(let n=-5;n<=5;n++)ring(g,'#bcbab1',0,.578+n*.057,0,.2,.005)
    cy(f,ink,j*.669,.568,-.158,.22,.084)
    cy(g,steel,0,1.189,0,.097,.043)
    b(g,gold,0,.96,.174,.028,.019,.087)
    ring(f,alu,j*.56,2.054,-.265,.054,.012,'z')
    spin(g,'y',4)
    rod(f,steel,[j*.669,1.21,.039],[j*.56,2.136,-.291],.012)
   }
   for(let j of both)b(f,ink,j*1.67,1.287,-.597,.119,1.713,.117)
   b(f,navy,0,2.146,-.502,3.54,.145,.537)
   if(k==='loom'){
    const reed=group(m,0,1.685,-.244)
    b(reed,blue,0,0,0,3.14,.133,.105)
    b(reed,ink,0,-.374,0,3.14,.047,.073)
    for(const j of both){
     cy(f,navy,j*1.59,1.68,-.291,.085,.65,'z')
     b(f,ink,j*1.59,.796,.132,.113,.538,.12)
    }
    const clothRoll=group(m,0,.948,.132)
    cy(clothRoll,white,0,0,0,.318,3.064,'x')
    cy(clothRoll,steel,0,0,0,.084,3.33,'x')
    spin(clothRoll,'x',1.1)
    b(f,white,0,1.264,-.142,3.022,.013,.56)
    for(let i=-24;i<=24;i++){
     b(reed,steel,i*.062,-.202,0,.012,.32,.019)
     rod(f,white,[i*.062,2.083,-.399],[i*.062,1.268,-.398],.008)
    }
    cy(f,steel,0,1.26,-.398,.064,3.38,'x')
    on((u,a,t)=>reed.position.z=-.22+.126*Math.sin(t*9))
   }
  }else{
   const R=reel?.581:.343,H=1.465
   for(let j of [-1,1]){
    let x=j*1.084,r=j===1?R:.343
    drum(x,H-r-.019,r,-1,1.273,steel)
    if(!reel||j<0)drum(x,H+r+.019,r,1,1.27,k==='print'?blue:ink)
   }
   if(k==='card'||k==='draw'){
    drum(0,H-.345,.323,-1,1.29,navy)
    for(let j of both)drum(j*.218,H+.19,.166,1,1.27,alu)
    for(let i=-8;i<=8;i++)b(f,white,0,H+.018,i*.061,3.6,.013,.026)
   }
   if(k==='print'||k==='coat'){
    b(f,navy,0,1.091,0,1.031,.246,1.324,.027)
    b(f,k==='print'?ink:wet,0,1.217,0,.964,.024,1.221)
    drum(0,H-.154,.138,-1,1.26,k==='print'?blue:steel)
    drum(0,H+.239,.222,1,1.265,steel)
   }
   if(reel){
    const g=group(m,1.084,H+.474,0)
    cy(g,output==='coil'?steel:white,0,0,0,1,1.145,'z')
    cy(g,ink,0,0,0,.204,1.167,'z')
    for(let j of both)for(let i=1;i<=9;i++)ring(g,output==='coil'?ink:'#b9b5a8',0,0,j*.574,.221+i*.077,.004,'z')
    for(let j of both)b(f,navy,1.084,1.66,j*.839,.195,1.317,.139)
    on((u,a,t)=>{const r=.297+u*.34;g.scale.set(r,r,1);g.position.y=H+.019+r;g.rotation.z=t*2.4})
   }
   b(f,col,reel?-.342:0,H,0,reel?2.878:3.644,.029,k==='rod'?.2:1.078)
   for(let i=0;i<9;i++){
    const bar=b(m,gold,0,H+.018,.059,.048,.008,.081)
    on((u,a,t)=>bar.position.x=-1.751+(t*.41+i/9)%1*(reel?2.791:3.53))
   }
  }
  note=cloth?'观察纱线卷装或牵引机构，前方样件表示交接形态。':'对向旋转的辊面带动物料前进。样件表示本工段进出料。'
 }else if(k==='bin'){
  feet(f,0,-.319,3.52,1.36,.637)
  for(let j of both){
   b(f,blue,j*1.59,1.342,-.352,.162,1.427,1.325)
   b(f,steel,0,1.342,-.361+j*.629,3.17,1.36,.08)
  }
  for(let j of both){
   b(f,ink,0,2.091,-.347+j*.632,3.29,.078,.087)
   for(let i=-3;i<=3;i++){
    b(f,navy,i*.435,1.354,-.361+j*.69,.046,1.34,.051)
    for(let h of [.781,1.941])bolt(f,i*.435,h,-.361+j*.723)
   }
  }
  let fill=b(m,source,0,1.612,-.347,2.981,.054,1.123)
  let feed=b(m,navy,0,2.23,-.347,.736,.267,1.139)
  const carriage=group(m,0,2.23,-.347)
  for(let j of both)for(let s of both)cy(carriage,steel,s*.234,-.028,j*.625,.073,.091,'z')
  on(u=>{carriage.position.x=feed.position.x=2.233*u-1.116;fill.scale.y=.41+u*.893;fill.position.y=.714+fill.scale.y/2})
  note='看柜内暂存面和上方布料方向，进柜、出柜批次按现场记录核对。'
 }else if(k!=='rack'){
  bench()
  const press=inSet('press','stamp','last','iron','mold','blister','stencil','ram')
  const tool=inSet('cut','saw','slicer','cutter','millhead','tuft','sew','knit','stuff','bind')
  if(inSet('table','scale')){
   for(const j of both)for(const s of both){
    cy(f,navy,s*.683,.706,j*.809,.094,.164)
    cy(f,steel,s*.683,.815,j*.809,.062,.077)
    b(f,alu,s*.683,.862,j*.749,.141,.057,.242)
   }
   b(f,steel,0,.905,0,1.565,.051,1.422)
   const indicator=b(m,green,.01,1.294,-.826,1,.076,.027)
   b(f,ink,0,1.297,-.877,.916,.274,.076)
   b(f,steel,0,.967,-.883,.078,.525,.079)
   on((u,a)=>indicator.scale.x=.106+.6*a)
  }else if(inSet('oven','dryer','spray')){
   vents(f,m,on,k)
   b(f,white,0,2.269,0,2.733,.369,1.932,.062)
   b(f,ink,0,1.498,-.853,2.6,1.273,.129)
   for(let j of both){
    b(f,blue,1.28*j,1.531,.867,.141,1.393,.114)
    cy(f,steel,.68*j,2.589,-.349,.203,.313)
    for(let i=0;i<4;i++)b(f,ink,j*.752,2.19+i*.057,.968,.595,.018,.01)
   }
   for(let j=0;j<7;j++){
    const o=cy(m,k==='spray'?water:safety,(j-3)*.33,1.828,-.164,.048,.353)
    on((u,a)=>{o.scale.y=.071+a*.388;o.position.y=2.059-o.scale.y*.5})
   }
  }else if(inSet('weld','assemble','jig','bench')){
   for(let j of both){
    const base=group(f,1.303*j,0,-.83)
    cy(base,ink,0,.573,0,.313,1.152);cy(base,safety,0,1.266,0,.233,.233)
    const arm=group(m,j*1.303,1.386,-.83)
    b(arm,safety,0,.423,0,.239,.932,.269,.068)
    cy(arm,ink,0,.832,0,.173,.346,'z')
    joint(arm,0,.832,.176,.147)
    joint(arm,0,.034,.139,.113)
    pipe(arm,ink,[[.114*j,.017,0],[.216*j,.223,0],[.221*j,.748,0],[.093*j,.896,0]],.024)
    for(let i=0;i<8;i++)bolt(base,.261*Math.sin(pi*i/4),1.164,.261*Math.cos(pi*i/4),.019,'y')
    const elbow=group(arm,0,.841,0)
    rod(elbow,safety,[0,0,0],[-.672*j,0,.604],.113)
    cy(elbow,ink,-.672*j,0,.604,.123,.228)
    cy(elbow,steel,-.672*j,-.218,.604,.047,.296)
    cy(elbow,navy,-.672*j,-.243,.604,.086,.084)
    for(let s of both)b(elbow,steel,-.672*j+.057*s,-.317,.604,.027,.125,.054)
    pipe(elbow,ink,[[0,.12,0],[-.42*j,.185,.386],[-.64*j,.131,.599]],.023)
    on((u,a)=>{arm.rotation.z=j*(.049+.231*a);elbow.rotation.z=j*(.12+.423*a)})
   }
   note='观察工装与执行机构接近、退回。样件在工位中心切换到下一状态，省略具体连接动作。'
  }else if(inSet('crane','lift','quay','dock','magnet')){
   for(let j of both)portal(j*1.44,2,2.761)
   for(let j of both)b(f,safety,0,2.811,j*.53,3.41,.18,.124)
   const g=group(m,0,2.813,0)
   for(let j of both){
    b(f,ink,0,2.918,j*.53,3.434,.039,.067)
    for(let s of both){
     cy(g,steel,s*.259,.192,j*.531,.069,.227,'z')
     cy(g,navy,s*.259,.192,j*.658,.043,.048,'z')
    }
   }
   const winch=roll(g,0,.293,.133,.627,steel)
   on((u,a)=>winch.rotation.z=-a*3.8)
   for(let i=-5;i<=5;i++)ring(g,ink,0,.293,i*.051,.134,.012,'z')
   b(g,ink,0,0,0,.756,.289,1.417)
   let cable=cy(g,steel,0,-.344,0,.028,.628)
   let hook=b(g,k==='magnet'?navy:safety,0,-.72,0,.577,.162,.341)
   on((u,a)=>{g.position.x=-.8+.8*smooth(u*3);cable.scale.y=.22+.509*a;cable.position.y=-cable.scale.y/2-.125;hook.position.y=-cable.scale.y-.19})
   note='吊具在工件上方定位。前后状态为总成或交验对象示意，未模拟载荷。'
  }else if(press){
   for(let j of both){
    portal(j*.734,1.83,2.69)
    cy(f,alu,j*.499,2.213,-.614,.059,.804)
   }
   b(f,blue,0,2.719,0,1.957,.383,1.923,.059)
   cy(f,steel,0,3.061,0,.366,.382)
   const g=group(m)
   b(g,ink,0,0,0,1.267,.14,1.268)
   b(g,safety,0,.103,0,1.328,.087,1.349)
   pressKit(f,g)
   let ram=cy(g,steel,0,.29,0,.177,.439)
   on((u,a)=>{g.position.y=2.135-(1.115-gap)*a;ram.scale.y=2.61-g.position.y;ram.position.y=ram.scale.y/2})
   note='看上模下行与复位。装夹、加热或内部变形由前后样件表示。'
  }else if(k==='place'&&input==='pcb'){
   note='四路卷带供料，吸嘴依次取件、横移、落件，最后送出贴装板。节拍已简化。'
  }else if(tool||k==='place'||k==='stack'){
   portal(-.669);portal(.669)
   for(let s of both)rod(f,steel,[-.87,2.127,s*.444],[.87,2.127,s*.444],.043)
   const g=group(m),slide=group(m,0,2.127,0)
   for(let s of both){
    for(let j of both){
     b(f,navy,s*.669,2.273,j*.444,.13,.418,.139)
     cy(slide,ink,s*.159,0,j*.444,.077,.117,'x')
    }
    cy(slide,steel,s*.146,-.112,0,.033,.451)
   }
   b(slide,ink,0,0,0,.338,.09,.891)
   b(g,blue,0,0,0,.471,.303,.977,.047)
   for(let j of both){
    b(slide,ink,0,.034,j*.448,.305,.152,.135)
    for(let s of both)bolt(slide,s*.109,.033,j*.523)
   }
   if(k==='saw'||k==='slicer'){
    const blade=roll(g,0,-.408,.356,.073,alu);spin(blade,'z',-5)
    for(let i=0;i<36;i++)b(blade,steel,.356*Math.cos(i*pi/18),.356*Math.sin(i*pi/18),0,.031,.029,.051).rotation.z=i*pi/18+.45
   }else if(k==='cut'||k==='cutter')b(g,steel,0,-.39,0,.063,.677,.946)
   else if(inSet('place','stack')){
    for(let j of both){cy(g,steel,0,-.432,j*.232,.059,.618);cy(g,dark,0,-.771,j*.232,.121,.08)}
    if(k==='stack')b(g,alu,0,-.84,0,.603,.033,.655)
   }else{
    cy(g,navy,0,-.37,0,.118,.443)
    for(let i=0;i<5;i++)cy(g,steel,0,-.246-i*.046,0,.128,.018)
    cy(g,ink,0,-.585,0,.092,.098,'y',.67,8)
    cy(g,steel,0,-.668,0,.041,.224)
   }
   on((u,a)=>{g.position.set(slide.position.x=-.549+1.098*smooth((u-.32)/.36),2.153-(.409-Math.min(.4,gap))*a,0)})
   note='看移动头在导轨上定位。加工前后的样件按教学节拍切换，未模拟实际刀路。'
  }else if(inSet('scan','count','probe','test','cycle','pack','strap','fold')){
   const inspect=inSet('scan','count','probe','test','cycle')
   portal(0,1.536,2.222)
   for(let j of both)b(f,steel,0,1.556,j*.776,.137,1.095,.107)
   const scan=group(m)
   b(scan,ink,0,2.032,0,.469,.164,.46)
   optics(f,scan,inspect)
   if(inspect){
    cy(scan,blue,0,1.868,0,.092,.167)
    b(scan,green,0,1.778,0,.144,.033,.53)
    if(k==='cycle'||k==='test'){
     for(let j=-1;j<=1;j++)b(f,white,j*.409,1.339,-1.179,.378,1.18,.358,.019)
    }
    on((u,a)=>scan.position.x=.59*Math.sin((u-.5)*6)*a)
   }else for(let j of both){
    const flap=b(m,safety,0,1.177,j*.678,.487,.503,.062)
    on((u,a)=>flap.position.z=j*(.678-.213*a))
   }
   note=inspect?'观察样件进入检查区域。模型没有采集检测值，也不判断合格与否。':'观察导向与收拢机构，工位内切换包装前后样件。'
  }else throw Error('缺少机构 '+k)
 }
 if(k==='rack'){
  for(let j of both){
   rod(f,steel,[-1.391,.459,-1.036],[1.391,1.262+j*.788,-1.036],.027)
   if(j===1)rod(f,steel,[1.391,.459,-1.036],[-1.391,2.05,-1.036],.027)
   for(let z of [-1.034,.489])b(f,ink,j*1.391,.054,z,.289,.097,.284)
   for(let i=0;i<3;i++)bolt(f,j*1.39,.446+i*.792,.556,.026)
  }
  for(let j of both)for(let z of [-1.034,.489])b(f,blue,j*1.391,1.268,z,.12,2.49,.112)
  for(let i=0;i<3;i++){
   b(f,safety,0,.446+i*.792,-.271,2.888,.098,1.628)
   const item=sample(m,output);item.scale.setScalar(.664)
   on((u,a)=>item.position.set(i===1?-.81+1.62*u:0,.505+i*.792,-.227))
  }
  note='样件在周转架上暂存或交接，货位变化与加工状态分开表示。'
 }
 const a=sample(m,input),d=sample(m,output)
 if(k==='place'&&input==='pcb'){
  d.visible=false
  a.scale.setScalar(.779)
  on(u=>a.position.set(1.391*(smooth((u-.81)/.19)+smooth(u/.19)-1),.936,0))
  smt(f,m,on,a)
 }else if(display){
  for(let j of both){
   const o=j===1?d:a
   o.position.set(j*.867,.448,1.017);o.scale.setScalar(.658)
   b(f,ink,j*.867,.221,1.017,1.218,.427,.701,.041)
   const strip=b(m,j>0?green:safety,j*.867,.372,1.375,1.118,.043,.039)
   on(u=>strip.scale.x=1.114*(j>0?.19+.81*u:1-.81*u))
  }
 }else{
  a.scale.setScalar(.779);d.scale.setScalar(.779)
  gap=Math.max(new T.Box3().setFromObject(a).max.y,new T.Box3().setFromObject(d).max.y)
  on(u=>{
   const x=-1.391+1.391*smooth(u/.369)+1.391*smooth((u-.631)/.369)
   a.position.set(x,h+.046,0);d.position.copy(a.position);a.visible=u<.502;d.visible=!a.visible
  })
 }
 panel(f,1.673,1.243,.85)
 b(f,ink,1.673,.488,.807,.089,.961,.081)
 b(f,ink,1.673,.054,.807,.293,.108,.277)
 if(custom?.extra)note+=custom.extra
 return {note:note||'工件在接收区停留，随后送到下一处交接点。',display,tick:u=>{
  const a=smooth((u-.297)/.177)*smooth((.723-u)/.177)
  fn.forEach(anim=>anim(u,a,u*5))
 }}
}
function oneColor(id){return tint[id]||({strip:'#df7238',slab:'#d95831',card:kraft,plank:pulp,foil:steel,rubber:dark,cloth:blue})[id]||white}
