import * as T from 'three'
import {assembly} from '../exchanger/model.js'
import {precise} from '../twin/precision.js'
import {pi,tau,V,tankFinish,group,mesh,box,cyl,ring,rod,shell,cap,pipe,flange,bolt,ladder,rail,deck,label,dial,skid,pump,valve,manway,consolidate,stainless as ss,chrome,zinc,graphite,white,blue,bronze,dark,yellow,red,floor,oxide} from './hardware.js'
export const data=[
 ['01','接收计量','TK–101','原油接收与计量','原油','原油进料','罐内库存变化','跟踪来料、库存与出罐交接。液面变化为示意，计量边界以罐号和批次为准。'],
 ['02','馏分分离','C–201','常减压蒸馏系统','原油进料','分路馏分','气体、其他馏分与渣油','馏分在不同高度引出。此处只追踪一支进入后续转化的馏分，其他出口独立记账。'],
 ['03','组分转化','R–301','催化裂化装置','分路馏分','候选油品组分','联产气体和重组分','反应器和再生器之间循环的是催化剂。转化产物仍需分离，此处省略后续分馏装置。'],
 ['04','组分处理','E–204','换热与精制系统','候选油品组分','待调合组分','副产物流','换热器只交换热量。处理由后续单元完成，中间样与成品放行记录分开。'],
 ['05','成品调合','MX–501','在线调合与成品罐','待调合组分','放行油品','其他合格组分补入','示例组分与其他合格组分在管汇汇合。调合后仍需检验，未放行的罐批不计为成品。']
]
const H=[4.97,7.18,6.38,5.14,4.24]
const paint=[0xc57f37,0xffb352,0xf29538,0xffd669,0xf6d577]
const colors=paint.map(c=>new T.MeshStandardMaterial({color:c,metalness:.18,roughness:.29}))
const signal=[0xffbe48,0x50e5fc,0xff7949].map(color=>new T.MeshBasicMaterial({color,toneMapped:false}))
const dotGeom=new T.SphereGeometry(1,12,8)
const band=new T.CylinderGeometry(1,1,1,20,1,true)
const axis=V(0,1,0)
const markers=[0xf5a01b,0x13b8cf,0xe74727].map(color=>new T.MeshStandardMaterial({
 color,metalness:.12,roughness:.31,emissive:color,emissiveIntensity:.14,side:T.DoubleSide
}))
export function station(index,rich=true){
 const root=group(),parts=[],windows=[],dynamics=[],paths=[],slices=[]
 const info=data[index]
 function part(title,desc,travel=[0,0,0],inside=false){
  const g=group(root);g.name=title;g.userData.part=parts.length
  parts.push({g,title,desc,inside,travel:V(...travel)});return g
 }
 function tracer(p,route,tone=0,r=.075,number=4){
  const c=pipe(p,tone===1?zinc:ss,route,r)
  const dots=group(p)
  for(let i=0;i<number;i++){
   const o=precise?mesh(dots,markers[tone],band):mesh(dots,signal[tone],dotGeom)
   if(precise)o.scale.set(r*1.09,r*1.37,r*1.09)
   else o.scale.setScalar(r*1.41)
   o.userData.moving=true;o.castShadow=false
  }
  paths.push({dots,c,tone})
 }
 function cut(p,x,y,z,r,h,m,a=-.82,b=.79){
  shell(p,m,x,y,z,r,h,b,tau+a-b)
  const q=group(p);shell(q,m,x,y,z,r,h,a,b-a);windows.push(q)
  const trim=group(p)
  for(let t of [a,b])box(trim,bronze,x+Math.sin(t)*(r-.016),y+h/2,z+Math.cos(t)*(r-.016),.012,h,.036).rotation.y=t
  slices.push(trim)
 }
 function tank(p,q,rim,x,z,r,h,id,before){
  cyl(p,floor,x,.094,z,r+.154,.188,'y',96)
  cyl(p,graphite,x,.222,z,r+.044,.092,'y',96)
  cut(p,x,.244,z,r,h,tankFinish(),-.63,.87)
  for(let i=0;i<8;i++){
   const y=.25+h*i/8
   // The coated shell carries its own weld profile. Full rings would
   // otherwise remain suspended in the opening of the cutaway.
   if(!precise||!i)ring(p,i?zinc:graphite,x,y,z,r,.008,'y',112)
   for(let k=0;k<12;k++){
    const a=(k+i%2*.5)*tau/12
    if(Math.cos(a)<.57)rod(p,zinc,[x+r*Math.sin(a),y,z+r*Math.cos(a)],[x+r*Math.sin(a),y+h/8,z+r*Math.cos(a)],.004,6)
   }
  }
  for(let j=0;j<32;j++)bolt(p,x+(r+.056)*Math.cos(j*tau/32),.194,z+(r+.056)*Math.sin(j*tau/32),.028)
  const top=.244+h
  cyl(rim,ss,x,top+.142,z,.143,.279,'y',96,r/.143)
  for(let j=0;j<16;j++)rod(rim,zinc,[x,top+.302,z],[x+r*Math.sin(j*pi/8),top+.013,z+r*Math.cos(j*pi/8)],.016)
  ring(rim,graphite,x,top,z,r,.04)
  rail(rim,x,top,z,r-.035,.396)
  cyl(rim,blue,x,top+.386,z,.145,.208)
  flange(rim,x,top+.487,z,.132)
  for(const s of [-1,1]){
   cyl(rim,ss,x+.624*r*s,top+.261,z,.087,.282)
   cyl(rim,blue,x+.624*r*s,top+.417,z,.153,.064)
  }
  const fluid=precise?new T.MeshStandardMaterial({color:before?0x321910:0xd69836,roughness:.27,metalness:0,envMapIntensity:.18}):
   before?new T.MeshStandardMaterial({color:0x522b18,roughness:.27}):colors[4]
  const oil=cyl(q,fluid,x,1,z,r-.045,1,'y',88)
  oil.userData.moving=true
  dynamics.push(u=>{oil.scale.y=h*(before?.68-.278*u:.22+.51*u);oil.position.y=.245+oil.scale.y/2})
  const a=1.04
  const g=group(p,x,0,z);g.rotation.y=a
  label(g,id,0,h*.72,r+.027,.782,.277)
  manway(g,0,.681,r-.105,.174)
 }
 function tower(p,access,x,z,r,h,id,color=ss,from=.71){
  cyl(p,floor,x,.131,z,r+.192,.262)
  cyl(p,blue,x,from/2+.097,z,r*.997,from-.194)
  ring(p,graphite,x,.29,z,r+.051,.048)
  for(let k=0;k<16;k++){
   const a=k*tau/16
   bolt(p,x+(r+.052)*Math.cos(a),.336,z+(r+.052)*Math.sin(a),.028)
  }
  cut(p,x,from,z,r,h-from,color,-.5,.95)
  cap(p,color,x,h,z,r,.51*r)
  ring(p,zinc,x,h,z,r,.023);ring(p,zinc,x,from,z,r,.032)
  const levels=Math.floor((h-from)/1.31)
  for(let j=0;j<=levels;j++){
   const y=from+(h-from)/(levels+1)*(j+.72)
   ring(p,zinc,x,y,z,r,.013)
   if(j%2===0||j===levels)deck(access,x,y,z,r)
   const loc=group(p,x,y-.305,z);loc.rotation.y=-.773
   manway(loc,0,0,r-.078,.088)
  }
  ladder(access,x-r-.194,.252,z-.12,h-.12)
  for(let j=0;j<levels;j++)rod(access,graphite,[x-r+.063,1.12+j*1.21,z-.08],[x-r-.205,1.12+j*1.21,z-.26],.027)
  for(const j of [-1,1]){
   const a=x+j*(r+.327)
   pipe(access,ss,[[x+j*r*.84,h-.34,z-.145],[a,h-.34,z-.145],[a,.496,z-.145],[a,.496,z+.345]],.051)
   for(let k=0;k<4;k++)flange(access,a,.739+k*(h-1.39)/4,z-.145,.051,'y',6)
  }
  label(p,id,0+x,from-.22,z+r+.017,.636,.213)
 }
 function gauge(p,x,y,z,h){
  box(p,blue,x,y+h/2,z,.208,h,.07)
  box(p,white,x,y+h/2,z+.044,.172,h-.056,.019)
  for(let i=0;i<40;i++)box(p,graphite,x+.043,y+.045+i*(h-.116)/39,z+.056,i%5?.039:.082,.01,.009)
  box(p,red,x-.052,y+h*.32,z+.063,.028,h*.577,.017)
  for(let j of [0,1])pipe(p,ss,[[x,y+j*h,z],[x,y+j*h,z-.272]],.029)
 }
 function foot(p,x,z,h,w=.12){
  box(p,graphite,x,h*.5,z,w,h,w)
  box(p,zinc,x,.049,z,w*2.46,.098,w*2.46,.012)
  for(let j of [-1,1])bolt(p,x+j*w*.87,.099,z,.022)
 }
 function drum(p,x,y,z,r,l){
  cyl(p,ss,x,y,z,r,l,'x',72)
  for(const j of [-1,1]){
   cap(p,ss,x+j*l/2,y,z,r,r*.39).rotation.z=-j*pi/2
   ring(p,zinc,x+j*l/2,y,z,r,.014,'x')
   const u=x+j*l*.32
   box(p,blue,u,y/2,z,.14,y-.05,r*1.28)
   box(p,graphite,u,.056,z,.372,.112,r*1.78)
   ring(p,graphite,u,y,z,r,.023,'x')
  }
  manway(p,x,y,z+r-.061,.096)
 }
 // Each unit shares a common transfer header across the front of the installation.
 const transfer=part('交接管廊','沿琥珀色标记观察示例流股。管廊位置用于说明工序交接，省略公用工程和其他支路。',[0,0,.66])
 for(let n=0;n<3;n++){
  const z=2.013+n*.184,y=.452-n*.078
  if(!n)tracer(transfer,[[-3.5,y,z],[3.5,y,z]],0,.079,7)
  else pipe(transfer,n===1?zinc:graphite,[[-3.5,y,z],[3.5,y,z]],.055)
  for(let j=-1;j<=1;j++)flange(transfer,j*2.222+.34,y,z,n?.055:.079,'x',6)
 }
 for(let x of [-3,-1.03,1.03,3]){
  box(transfer,blue,x,.119,2.195,.126,.238,.719)
  for(let j=0;j<3;j++)box(transfer,zinc,x,.272-j*.04,2.013+j*.184,.113,.189-j*.079,.104)
 }
 if(index===0){
  const wall=part('原油储罐','罐体筒节由多圈钢板拼成。罐壁开窗便于观察罐内库存变化。')
  const oil=part('库存液面','原油出罐时示意液面下降。动画没有标定体积和密度。',[0,0,0],true)
  const roof=part('罐顶与护栏','锥顶、加强筋、顶部接管及环形护栏组成罐顶结构。',[0,1.01,0])
  const stair=part('盘梯与液位标尺','阶梯沿外壁上升。外置刻度用于定位仪表，实际交接依靠经核验的记录。',[-.71,0,0])
  const meter=part('计量管段','流量仪表与管段相连。原油交接与后续产量应分开统计。',[.71,0,0])
  const drive=part('输送泵组','底座承托泵和电机，中间的黄色罩壳覆盖联轴器。',[.36,0,.53])
  tank(wall,oil,roof,-1.088,-.51,1.762,3.61,'TK-101',true)
  const x=-1.088,z=-.51
  const pts=[[],[]]
  for(let i=0;i<=38;i++){
   const a=-.78-i*.071,y=.146+i*.0978
   const step=group(stair,x,y,z);step.rotation.y=a
   box(step,graphite,0,0,1.963,.166,.043,.369)
   box(step,ss,0,.019,1.963,.133,.021,.364)
   if(i%2===0)rod(step,yellow,[0,0,2.13],[0,.384,2.13],.016)
   pts[0].push(V(x+2.13*Math.sin(a),y+.384,z+2.13*Math.cos(a)))
   pts[1].push(V(x+2.13*Math.sin(a),y+.192,z+2.13*Math.cos(a)))
  }
  for(const a of pts)mesh(stair,yellow,new T.TubeGeometry(new T.CatmullRomCurve3(a),88,.017,10))
  gauge(stair,-2.14,.346,.992,3.05)
  pump(drive,1.875,.992)
  // Tie both metering branches into the visible transfer spool.
  for(const j of [-1,1]){
   const z=-.961+j*.287
   pipe(meter,zinc,[[.64,.585,z],[.428,.585,z],[.428,.585,-.507]],.077)
   flange(meter,.802,.585,z,.077,'x')
  }
  pipe(meter,ss,[[2.93,.585,.459],[2.93,.585,.992],[2.938,.829,.992]],.077)
  for(let u of [1.113,2.524])for(let j of [-1,1])box(meter,graphite,u,.408,-.961+j*.287,.083,.225,.128)
  for(let i=0;i<6;i++){
   const a=-.78-i*.426,y=.146+i*.5868
   const bracket=group(stair,x,y,z);bracket.rotation.y=a
   rod(bracket,graphite,[0,-.181,1.731],[0,-.034,2.104],.022)
  }
  tracer(meter,[[.535,.705,.064],[.756,.705,.064],[.756,.61,.992],[.856,.61,.992]],0,.08,2)
  tracer(meter,[[1.371,1.069,.992],[1.371,1.53,.992],[2.938,1.53,.992],[2.938,.452,.992],[2.938,.452,2.013]],0,.08)
  valve(meter,1.78,1.53,.992);dial(meter,2.71,1.53,.992)
  cyl(meter,blue,2.344,1.53,.992,.138,.42,'x')
  for(const j of [-1,1])flange(meter,2.344+j*.214,1.53,.992,.099,'x')
  cyl(meter,ss,2.344,1.795,.992,.038,.275)
  cyl(meter,blue,2.344,1.965,.992,.15,.218,'z')
  label(meter,'FT-101',2.344,1.967,1.113,.247,.091)
  for(let a of [1.27,2.827])foot(meter,a,.93,1.473,.075)
  skid(meter,1.963,-.961,2.15,1.224)
  for(let i of [-1,1]){
   const z=-.961+i*.287
   pipe(meter,ss,[[.64,.585,z],[2.93,.585,z],[2.93,.585,.459]],.077)
   valve(meter,1.428,.585,z)
   for(let x of [1.97,2.48])flange(meter,x,.585,z,.086,'x')
   box(meter,blue,2.217,.585,z,.349,.35,.31,.04)
  }
 }else if(index===1){
  const c=part('常压塔壳体','不同馏分由不同位置引出。这里只连接代表性流股。')
  const trays=part('塔盘与降液通道','塔盘分层布置。上下交错的通道用于表现液相逐层流下的关系。',[0,0,1.58],true)
  const vac=part('减压塔','较宽的塔身容纳内部构件，承担另一段馏分分离。',[.774,0,0])
  const platforms=part('检修平台与护笼','环形平台、斜撑、栏杆和爬梯围绕塔身分层布置。',[-.47,.36,0])
  const separator=part('卧式回流罐','顶部引出的物流进入后续冷凝和收集环节，冷凝设备在这里省略。',[0,0,.83])
  const side=part('侧线引出管','青色标记显示分路，琥珀色显示继续跟踪的流股。',[.32,0,.55])
  tower(c,platforms,-1.225,-.477,.701,6.383,'C-201')
  tower(vac,platforms,1.332,-.594,.904,4.73,'C-202',zinc)
  for(let [x,z,r,h] of [[-1.225,-.477,.701,6.383],[1.332,-.594,.904,4.73]]){
   for(let i=0;i<(h>5?16:10);i++){
    const y=1.03+i*.328
    cyl(trays,i%2?zinc:ss,x,y,z,r-.047,.038,'y',64)
    ring(trays,chrome,x,y,z,r-.057,.023)
    box(trays,bronze,x+(i%2?1:-1)*r*.638,y-.158,z,.043,.304,r*1.24)
    for(let j=-2;j<=2;j++)cyl(trays,graphite,x+j*.171,y+.051,z+.131,.047,.064,'y',12)
   }
  }
  tracer(side,[[-2.96,.452,2.013],[-2.96,.452,-.477],[-2.96,2.26,-.477],[-1.92,2.26,-.477]],0,.092)
  tracer(side,[[-.552,1.014,-.477],[.07,1.014,-.477],[.07,1.41,-.594],[.493,1.41,-.594]],0,.075,2)
  for(let n=0;n<3;n++){
   const y=5.55-n*1.047
   tracer(side,[[-1.674,y,.027],[-2.31,y,.688],[-2.55-.234*n,y,.688],[-2.55-.234*n,.87,.688],[-2.55-.234*n,.87,1.77]],1,.055,4)
   flange(side,-2.55-.234*n,1.53,.688,.069)
  }
  tracer(side,[[2.21,3.12,-.594],[2.849,3.12,-.594],[2.849,.452,-.594],[2.849,.452,2.013]],0,.082)
  drum(separator,.13,.793,1.242,.432,3.094)
  pipe(side,ss,[[-1.225,6.692,-.477],[-1.225,7.013,-.477],[-1.225,7.013,-1.901],[.062,7.013,-1.901],[.062,1.65,-1.901],[.062,1.65,1.242],[.062,1.199,1.242]],.071)
  dial(separator,1.19,1.193,1.242)
  for(let y of [1.44,3.4,5.62]){
   rod(side,graphite,[-1.225,y,-1.12],[-1.225,y,-1.94],.043)
   rod(side,graphite,[-1.225,y,-1.94],[.094,y,-1.94],.043)
   rod(side,graphite,[-1.225,y-.472,-1.11],[-1.225,y,-1.94],.025)
  }
  for(let y of [1.519,2.753])box(side,graphite,-2.673,y,.752,1.016,.067,.088)
  foot(side,-2.344,.752,2.794,.081)
 }else if(index===2){
  const react=part('反应沉降器','顶部空间用于气固分离。剖视可见内部旋风分离构件。')
  const regen=part('再生器','与反应器配对的另一只容器，循环物料在两者间交接。',[.95,0,0])
  const cyclones=part('旋风分离构件','筒锥形构件和下部料腿表示气固分离路径。',[0,1.22,0],true)
  const beds=part('内部料层','颗粒层的起伏用于说明循环关系，不表示装置工况。',[0,0,1.24],true)
  const circulation=part('提升管与循环管','橙红色指示催化剂的循环方向。该回路与油品流股分开显示。',[0,0,.779])
  const access=part('钢结构与平台','不同高度的平台服务两侧容器，底部钢架支撑架空设备。',[-.44,0,0])
  for(let n=0;n<2;n++){
   const x=n?1.38:-1.28,z=-.369,r=n?.942:.779,h=n?5.02:5.883,y=n?1.17:2.063,p=n?regen:react
   cut(p,x,y,z,r,h-y,n?zinc:ss,-.947,.716)
   cap(p,ss,x,h,z,r,r*.49)
   cyl(p,graphite,x,y-.257,z,r,.519,'y',80,.369)
   for(let i=0;i<6;i++)ring(p,ss,x,y+(h-y)*i/5,z,r,.02)
   for(let j of [-1,1])for(let k of [-1,1]){
    foot(access,x+j*r*.65,z+k*r*.65,y)
    rod(access,zinc,[x+j*r*.65,.16,z+k*r*.65],[x-j*r*.65,y-.044,z+k*r*.65],.035)
   }
   for(let Y of [y+.093,h-.578])deck(access,x,Y,z,r)
   ladder(access,x-r-.183,.221,z-.172,h-.428)
   label(p,n?'RG-302':'R-301',x,y-.126,z+r-.024,.597,.195)
   for(let k=0;k<4;k++){
    const u=x+(k%2?1:-1)*r*.383,v=z+(k<2?1:-1)*r*.334
    cyl(cyclones,ss,u,h-.497,v,.219,.68)
    cyl(cyclones,bronze,u,h-1.027,v,.22,.42,'y',40,.292)
    cyl(cyclones,ss,u,h-1.586,v,.064,.724)
    box(cyclones,graphite,u+.12,h-.398,v+.133,.262,.16,.157)
    cyl(cyclones,graphite,u,h-.14,v,.107,.252)
   }
   const mat=cyl(beds,oxide,x,y+.294,z,r-.052,.555,'y',72)
   mat.userData.moving=true;dynamics.push(t=>{mat.scale.y=.55+.054*Math.sin(t*17+n);mat.position.y=y+mat.scale.y/2})
   for(let j=0;j<106;j++){
    const a=j*2.399,R=Math.sqrt((j+.3)/106)*(r-.107)
    cyl(beds,j%3?oxide:bronze,x+R*Math.cos(a),y+.576,z+R*Math.sin(a),.051,.096,'y',7)
   }
   pipe(p,ss,[[x,h+.346,z],[x,h+.767,z],[x,h+.767,-1.93],[x,1.031,-1.93]],.093)
  }
  for(const x of [-2.74,2.965]){
   const z=x<0?1.63:-1.77
   foot(access,x+.181,z,3.97,.086)
   for(let y of [1.24,2.528,3.87]){
    box(access,graphite,x+.106,y,z,.321,.058,.082)
    ring(access,chrome,x,y,z,x<0?.124:.093,.015)
   }
  }
  tracer(circulation,[[-1.28,1.548,-.369],[-1.28,.963,-.369],[-.48,.963,1.216],[.889,1.954,1.216],[.889,1.954,.36]],2,.138,6)
  tracer(circulation,[[1.38,.669,-.369],[1.38,.477,-.369],[1.38,.477,1.63],[-2.74,.477,1.63],[-2.74,4.25,1.63],[-1.681,4.25,.213]],2,.122,8)
  for(let y of [1,2.55,3.82])flange(circulation,-2.74,y,1.63,.122)
  tracer(circulation,[[-3.16,.452,2.013],[-3.16,.892,2.013],[-2.74,.892,1.63]],0,.076,2)
  tracer(circulation,[[-.651,5.578,-.412],[.071,5.578,-.412],[.071,5.578,-1.771],[2.965,5.578,-1.771],[2.965,.452,-1.771],[2.965,.452,2.013]],0,.089,7)
 }else if(index===3){
  const hot=part('E-204 管壳式换热器','管内与管外的流体通过管壁换热。进入专机可拆分管箱、管束与紧固件。',[0,0,1.094])
  const reactor=part('精制反应器','精制单元的代表容器。这里展示结构层次，不模拟反应条件。')
  const internals=part('分配与承托构件','内部多层承托件把床层分区，顶部为分配空间。',[0,.89,0],true)
  const receiver=part('分离容器','分离后的物流分别交接，待调合组分继续进入下一站。',[.81,0,0])
  const piping=part('换热与交接管线','观察换热器与后续单元的先后关系。青色为另一侧换热介质。',[-.48,0,.27])
  const access=part('平台与梯架','环形护栏、护笼和立管支架可单独观察。',[0,.519,-.32])
  tower(reactor,access,-1.145,-.92,.794,4.666,'R-401')
  tower(receiver,access,1.412,-.874,.625,3.385,'V-402',white)
  for(let i=0;i<3;i++){
   const y=1.06+i*1.071
   cyl(internals,graphite,-1.145,y,-.92,.737,.081)
   cyl(internals,oxide,-1.145,y+.38,-.92,.723,.64)
   for(let j=-3;j<=3;j++)box(internals,ss,-1.145+j*.154,y+.738,-.92,.059,.068,.99)
   ring(internals,chrome,-1.145,y+.704,-.92,.724,.032)
  }
  const hx=assembly(true);hx.root.scale.setScalar(.502);hx.root.position.set(0,.829,1.126);hot.add(hx.root)
  windows.push(hx.windowPanel);slices.push(hx.lip)
  tracer(piping,[[-2.998,.452,2.013],[-2.998,.452,1.126],[-2.998,.829,1.126],[-2.151,.829,1.126]],0,.08,2)
  tracer(piping,[[2.151,.829,1.126],[2.962,.829,1.126],[2.962,.829,-1.935],[-2.596,.829,-1.935],[-2.596,4.094,-1.935],[-2.596,4.094,-.92],[-1.909,4.094,-.92]],0,.08,8)
  tracer(piping,[[-.422,1.118,-.92],[.19,1.118,-.92],[.19,2.872,-.92],[.857,2.872,-.92]],0,.083,3)
  tracer(piping,[[2.01,1.042,-.874],[2.614,1.042,-.874],[2.614,.452,-.874],[2.614,.452,2.013]],0,.08,3)
  tracer(piping,[[-2.977,1.748,.442],[-1.152,1.748,.442],[-1.152,1.748,1.126],[-1.152,1.492,1.126]],1,.069,3)
  pipe(piping,zinc,[[1.152,.166,1.126],[1.152,.166,1.77],[2.99,.166,1.77]],.062)
  for(let x of [-2.788,2.791])foot(piping,x,1.126,.751)
  for(let y of [1.71,3.456])flange(piping,-2.596,y,-1.935,.082)
 }else{
  const body=part('成品储罐','接收调合后的油品。进入罐内并不等于已检验放行。')
  const inventory=part('罐内组分','液面上升表示库存增加，颜色只用于区分交接状态。',[0,0,0],true)
  const tops=part('罐顶与附件','罐顶和周边护栏可以分离查看。',[0,.831,0])
  const header=part('多路计量管汇','不同来源的组分在独立支路计量后汇合，青色表示补充组分。',[-.746,0,.31])
  const mix=part('管内混合单元','交替排列的导流元件改变流体分布，图中颜色不代表实测混合均匀度。',[0,0,.715])
  const access=part('梯架与取样标识','仪表和取样标识对应特定罐批，放行需依据实际质量记录。',[.382,0,.433])
  tank(body,inventory,tops,1.419,-.498,1.333,2.856,'TK-502',false)
  ladder(access,2.729,.233,.053,3.151)
  gauge(access,2.333,.469,.545,2.42)
  skid(header,-1.634,-.726,2.717,2.647)
  for(let j=0;j<3;j++){
   const y=.725+j*.65,z=-.639
   tracer(header,[[-3.19,y,z],[-.332,y,z]],j===0?0:1,.088,4)
   valve(header,-2.403,y,z)
   cyl(header,blue,-1.293,y,z,.147,.58,'x')
   for(let k of [-1,1])flange(header,-1.293+k*.31,y,z,.106,'x')
   dial(header,-1.282,y+.14,z)
   for(let x of [-2.84,-.688])box(header,graphite,x,y-.109,z-.155,.096,.092,.414)
   label(header,'FT-50'+(j+1),-1.293,y,z+.151,.457,.139)
  }
  for(let y of [1.375,2.025]){
   flange(header,-3.168,y,-.639,.094,'x')
   cyl(header,graphite,-3.225,y,-.639,.141,.026,'x')
  }
  for(let x of [-2.84,-.688])foot(header,x,-.94,2.4)
  tracer(header,[[-.332,2.109,-.639],[-.332,.723,-.639],[-.332,.723,.518],[-2.957,.723,.518],[-2.957,.723,1.364],[-2.436,.723,1.364]],0,.092)
  pipe(header,ss,[[-3.19,.725,-.639],[-3.19,.725,2.013],[-3.19,.452,2.013]],.082)
  const m=orientMixer(mix)
  function orientMixer(p){const g=group(p,-2.435,.723,1.364);g.rotation.z=-pi/2;return g}
  cut(m,0,0,0,.245,2.739,ss,-1.39,.736)
  for(let i=0;i<9;i++){
   const v=box(m,i%2?bronze:zinc,0,.174+i*.298,0,.435,.238,.034,.009)
   v.rotation.y=i*pi/2;v.rotateX((i%2?1:-1)*.632)
  }
  for(let x of [-2.44,.308]){
   flange(mix,x,.723,1.364,.188,'x',14)
   foot(mix,x,1.364,.475)
  }
  tracer(mix,[[.308,.723,1.364],[1.049,.723,1.364],[1.049,.723,.706]],0,.091,2)
  pipe(mix,ss,[[1.966,.559,.682],[1.966,.559,1.328],[3.131,.559,1.328],[3.131,.452,2.013]],.083)
  valve(mix,2.527,.559,1.328)
  label(access,'MX-501',-1.024,.373,1.429,.656,.185)
  box(access,graphite,-1.024,.222,1.355,.044,.446,.065)
 }
 // Preserve live meshes, clip panels and the nested exchanger's selectable geometry.
 if(rich)for(const {g} of parts){
  if(index===3&&g===parts[1].g)continue
  const separate=[...windows,...slices].filter(o=>g.getObjectById(o.id))
  const slots=separate.map(o=>[o,o.parent])
  slots.forEach(([o])=>o.removeFromParent());consolidate(g)
  slots.forEach(([o,p])=>p.add(o))
 }
 function pose(cut,spread){
  for(const o of windows)o.visible=!cut
  for(const o of slices)o.visible=cut
  for(const a of parts)a.g.position.copy(a.travel).multiplyScalar(spread)
 }
 function tick(u,show=true){
  for(const fn of dynamics)fn(u)
  for(const {dots,c,tone} of paths){
   dots.visible=show
   if(show)dots.children.forEach((o,i)=>{
    const t=(i/dots.children.length+u*(tone===2?1.42:1))%1
    o.position.copy(c.getPointAt(t))
    if(o.geometry===band)o.quaternion.setFromUnitVectors(axis,c.getTangentAt(t))
   })
  }
 }
 pose(true,0);tick(.35)
 return {root,parts,info,height:H[index],pose,tick}
}
