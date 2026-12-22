import {group,b,cy,pi,clamp,smooth,ring,rod,pipe,roll,motor,panel,rail,feet,belt,arcShell,ink,navy,blue,trim,white,steel,alu,dark,safety,gold,green,kraft,pulp,wet,water} from './kit.js'
import {sample} from './materials.js'
const notes=[
 '从落料后的单张板料开始，观察压机合模与冲压件交接。随后按车身齐套逻辑示意，省略其他冲压件来料。',
 '两侧机械臂向夹具靠拢。地板、侧围和顶部在此组合成示意白车身，省略焊点和焊接参数。',
 '车身进入喷涂区，漆色沿车身变化。涂装前处理、分层喷涂和固化过程从略。',
 '线边架按示例车序备件，配套件靠近装配区，实车还需匹配零件版本与装车记录。',
 '观察车身升起后，底盘和轮组从下方进入，与车身合装。此处压缩了多道总装工序。',
 '观察检验门架与完整车辆。通过检测区仅表示完成演示路线，不代表实车检验合格。'
]
const both=[-1,1],H=.715
export function xfer(t){
 const i=Math.floor(t),f=t-i
 return i+(f<.3?-1+smooth((f+.3)/.6):f>.7?smooth((f-.7)/.6):0)
}
import {joint,bolt} from './detail.js'
export function car(index,f,m){
 const fn=[],add=x=>fn.push(x)
 feet(f,0,0,4.43,1.41,H-.194)
 for(let sign of both){
  b(f,navy,0,H-.093,sign*.798,4.599,.161,.118)
  for(let i=0;i<11;i++)cy(f,alu,i*.412-2.06,H-.089,sign*.869,.038,.031,'z')
 }
 for(let j=-6;j<=6;j++){
  const g=roll(m,j*.354,H-.096,.096,1.38,steel)
  add((a,u)=>g.rotation.z=-u*5)
 }
 function post(x,z,height){
  b(f,ink,x,height*.5,z,.197,height,.176,.022)
  b(f,steel,x,.075,z,.393,.142,.382)
  b(f,safety,x,.38,z,.212,.32,.187)
 }
 function arm(x,z){
  const pos=group(f,x,0,z)
  b(pos,navy,0,.476,0,.546,.93,.397,.047)
  cy(pos,ink,0,.956,0,.216,.192)
  const d=Math.sign(z),shoulder=group(m,x,1.057,z)
  b(shoulder,safety,0,.526,0,.238,1.147,.264,.068)
  cy(shoulder,ink,0,.965,0,.189,.317,'x')
  for(const s of both){
   const hub=group(shoulder,s*.161,.965,0)
   hub.rotation.y=Math.PI*s/2
   joint(hub,0,0,0,.161)
   for(let j of both)bolt(pos,s*.182,.95,j*.122,.017,'y')
  }
  const elbow=group(shoulder,0,.965,0)
  b(elbow,safety,0,0,-d*.438,.222,.229,.914,.069)
  cy(elbow,ink,0,0,-d*.849,.136,.281,'x')
  cy(elbow,steel,0,-.176,-d*.849,.065,.301)
  for(const s of both){
   b(elbow,ink,s*.057,-.317,-d*.849,.036,.142,.071)
   cy(elbow,steel,s*.139,0,-d*.849,.083,.046,'x')
  }
  add((a,u)=>{shoulder.rotation.x=d*(.279-a*.28);elbow.rotation.x=-d*(.169+a*.357)})
 }
 if(index===0){
  for(let sign of both)for(let z of both)post(1.297*sign,1.178*z,2.83)
  b(f,blue,0,2.858,0,2.976,.511,2.718,.071)
  cy(f,navy,0,3.235,0,.499,.361)
  const stamp=group(m)
  b(stamp,safety,0,.099,0,2.17,.193,1.779,.036)
  b(stamp,ink,0,-.029,0,2.091,.138,1.63)
  const ram=cy(stamp,steel,0,.42,0,.261,.819)
  for(let j=-4;j<=4;j++)b(f,ink,j*.161,2.865,1.366,.068,.237,.024)
  add(a=>{stamp.position.y=2.138-.902*a;ram.scale.y=2.731-stamp.position.y;ram.position.y=ram.scale.y/2})
 }else if(index===1){
  for(let s of both)for(let k of both)arm(.679*s,1.511*k)
  for(let s of both)b(f,safety,0,.152,s*1.54,3.837,.193,.392)
 }else if(index===2){
  for(let s of both)for(let k of both)post(s*1.449,k*1.121,2.466)
  b(f,alu,0,2.455,0,3.386,.35,2.536,.046)
  b(f,navy,0,2.354,1.269,3.19,.094,.028)
  for(let s of both){cy(f,steel,s*.835,2.778,-.366,.278,.398);ring(f,ink,s*.835,2.968,-.366,.28,.03)}
  b(f,steel,0,1.56,-1.071,2.798,1.61,.084)
  const head=group(m)
  b(head,blue,0,2.119,0,.189,.242,1.878)
  for(let j=-2;j<=2;j++){
   cy(head,ink,0,1.932,j*.357,.048,.136)
   for(let i=0;i<4;i++){
    const droplet=cy(head,blue,.042*Math.sin(i*4),1.8,j*.357,.015,.036)
    add((a,u)=>{droplet.visible=a>.28;droplet.position.y=1.87-((i/4+u*9)%1)*.221})
   }
  }
  add((a,u)=>head.position.x=-1.153+2.306*smooth((u-.298)/.417))
 }else if(index===3){
  for(let s of both)post(s*1.707,-1.369,2.772)
  for(let j=0;j<3;j++){
   const y=.575+.81*j
   b(f,safety,0,y,-1.372,3.52,.124,.752)
   for(let s=-1;s<=1;s++){
    let item=sample(m,j===0?'tire':j===1?'harness':'motor');item.scale.setScalar(.691)
    item.position.set(1.107*s,y+.072,-1.362)
    if(!s&&j===1)add(a=>item.position.z=-1.362+a*.426)
   }
  }
  rail(f,-1.766,.012,1.423,3.516)
 }else if(index===4){
  for(let k of both){
   for(let s of both){post(1.491*k,1.217*s,2.835);b(f,blue,1.491*k,1.64,1.217*s,.211,2.34,.219)}
   b(f,safety,1.491*k,2.808,0,.28,.262,2.833)
   const lift=group(m,0,.938,1.018*k)
   b(lift,blue,0,0,0,3.31,.179,.18)
   for(let s of both)b(lift,ink,.375*s,.002,-.243*k,.139,.121,.579)
   add((a,u)=>lift.position.y=.793+.631*a)
  }
  for(let k of both)b(f,ink,0,2.862,k*1.267,3.184,.188,.2)
 }else{
  for(let j of both){
   post(0,1.25*j,2.431);b(f,blue,0,1.721,1.25*j,.511,1.42,.274)
   b(f,green,0,1.717,1.409*j,.051,1.132,.071)
   b(f,white,0,1.218,j*.991,.338,.563,.366)
  }
  b(f,ink,0,2.445,0,.552,.232,2.784,.044)
  for(let i=-2;i<=2;i++)cy(f,steel,0,2.254,i*.435,.084,.213)
  const scan=b(m,green,0,1.913,0,.034,.019,1.622)
  add((a,u)=>scan.position.x=1.241*Math.sin(u*2*pi))
 }
 panel(f,1.912,1.079,1.528);b(f,ink,1.912,.422,1.512,.078,.811,.077)
 return {note:notes[index],tick:u=>fn.forEach(fn=>fn(smooth((u-.295)/.177)*smooth((.716-u)/.177),u))}
}
export function body(parent){
 const vehicle=group(parent),car=group(vehicle),panels=[]
 function skin(x,y,z,w,h,d){
  const p=b(car,white,x,y,z,w,h,d,.039)
  p.material=p.material.clone();p.material.userData.owned=true;panels.push(p)
  return p
 }
 const chassis=group(vehicle),parts=group(vehicle),glass=group(vehicle)
 skin(0,.322,0,2.405,.185,1.093)
 skin(-.883,.451,0,.733,.178,1.116)
 skin(.889,.451,0,.655,.192,1.123)
 skin(-.069,.932,0,1.097,.069,.962)
 b(chassis,dark,0,.221,0,2.088,.088,.827)
 for(let j of both){
  skin(0,.456,j*.516,2.25,.168,.076)
  for(let k of both){
   rod(car,steel,[.787*k,.503,j*.491],[.519*k-.067,.912,.447*j],.043)
   cy(chassis,dark,k*.794,.239,j*.514,.228,.177,'z')
   cy(chassis,alu,k*.794,.239,j*.514,.144,.193,'z')
   cy(chassis,ink,k*.794,.239,j*.514,.072,.203,'z')
   b(glass,white,k*1.227,.427,j*.367,.032,.079,.26)
  }
  b(glass,ink,-.027,.718,j*.464,1.129,.312,.034,.016)
  b(glass,ink,.657*j-.031,.718,0,.046,.464,.849).rotation.z=j*.57
 }
 b(parts,alu,0,.148,0,2.368,.12,1.093)
 const skid=group(vehicle)
 for(let j of both){
  b(skid,steel,j*.375,.113,0,.115,.226,1.09)
  b(skid,navy,0,.011,j*.389,1.186,.038,.082)
 }
 const sides=both.map(j=>b(parts,steel,0,.259,j*.508,2.304,.29,.054))
 const whiteColor=panels[0].material.color.clone(),blueColor=whiteColor.clone().set(blue)
 return t=>{
  vehicle.position.set((Math.max(-.21,Math.min(5.21,xfer(t)))-2.5)*4.6,H+.011,0)
  parts.visible=t<1.548;car.visible=!parts.visible
  sides.forEach(s=>s.visible=t>.509)
  for(const panel of panels)panel.material.color.copy(whiteColor).lerp(blueColor,smooth((t-2.44-panel.position.x*.153)/.112))
  const a=smooth((t-4.295)/.177)*smooth((4.716-t)/.177)
  skid.visible=t>=1.548&&t<4.377
  car.position.y=a*.631
  glass.visible=t>4.7
  chassis.visible=t>4.376
  chassis.position.z=-1.765*(1-smooth((t-4.376)/.143))
 }
}
