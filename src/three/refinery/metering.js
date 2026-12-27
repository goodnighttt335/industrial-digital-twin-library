import {box,bolt,cyl,dial,flange,group,label,pipe,ring,skid,valve,stainless as ss,blue,chrome,dark,graphite,zinc} from './hardware.js'
import {gate,joint,portFlange,pressure} from './fittings.js'
import {reducer} from './reducer.js'
import {cabinet} from './electrical.js'
import {platform} from './platform.js'

// Pair the two pipe runs with the actual ports of the train. No fluid simulation:
// a moving band identifies the illustrated transfer, not pressure or flow rate.
export function metering(part,tracer,train,fine){
 const connect=fine?joint:flange,stop=fine?gate:valve,indicator=fine?pressure:dial
 const inlet=part('罐底吸入管','吸入管从罐体下部接到泵的轴向入口。观察管道拐向泵轴的弯头和吸入口法兰。',[-.29,.18,.18])
 const outlet=part('排出管与支撑','泵的顶部出口经弯头转入计量段，末端向下接入前侧交接总管。支架承托管重。',[.14,.82,-.28])
 const block=part('隔离闸阀','手轮连接阀杆，阀盖通过螺柱压紧在阀体上。闸阀用于隔离流路，不能根据手轮位置推断流量。',[.12,1.49,.09])
 const meter=part('流量仪表','FT-101 是这条示意管线的流量变送器。下方测量管与上方信号转换部件属于同一仪表。',[.44,1.39,.08])
 const gauge=part('出口压力表','铜色接头连通取压口与表壳。表盘表示相对量程，指针位置没有对应的现场读数。',[.93,1.2,.16])
 const [sx,sy,sz]=train.intake,[dx,dy,dz]=train.outlet
 const top=1.53,end=3.12
 const path=[[.352,sy,.162],[.68,sy,.162],[.68,sy,sz],train.intake]
 tracer(inlet,path,0,.083,2,.48)
 portFlange(inlet,sx,sy,sz,.083,'x',-1,false,fine)
 cyl(inlet,blue,.525,sy,.162,.124,.082,'x',24)
 tracer(outlet,[train.outlet,[dx,top,dz],[end,top,dz],[end,.452,dz],[end,.452,2.013]],0,.08)
 portFlange(outlet,dx,dy,dz,.08,'y',1,false,fine)
 connect(outlet,end,.862,dz,.08,'y')
 stop(block,1.79,top,dz,.08)
 indicator(gauge,2.747,top,dz)
 const x=2.32
 cyl(meter,blue,x,top,dz,.126,.383,'x')
 for(const sign of [-1,1]){
  connect(meter,x+sign*.211,top,dz,.093,'x')
  if(fine)ring(meter,zinc,x+sign*.126,top,dz,.128,.005,'x',32)
 }
 cyl(meter,ss,x,1.771,dz,.038,.275)
 cyl(meter,graphite,x,1.742,dz,.056,.036,'y',8)
 cyl(meter,blue,x,1.942,dz,.149,.218,'z')
 ring(meter,chrome,x,1.942,dz+.108,.143,.006,'z',36)
 label(meter,'FT-101',x,1.942,dz+.116,.218,.081)
 // Rear-offset T supports keep the working face and the motor fan clear.
 for(const u of [1.532,2.923]){
  const z=dz-.507
  box(outlet,blue,u,.71,z,.07,1.42,.068)
  box(outlet,zinc,u,.042,z,.178,.084,.186,.01)
  box(outlet,graphite,u,1.416,z+.266,.084,.072,.624)
  ring(outlet,zinc,u,top,dz,.083,.007,'x',28)
  for(const j of [-1,1])bolt(outlet,u+.058*j,.084,z,.014)
 }

 // Parallel secondary branches share a single return collector, without
 // laying two cylinders on top of each other along the last straight run.
 const rack=part('并联计量支路','后方两条支路共用汇管。沿两侧法兰找到各自的测量段，支路读数没有参与动画中的物料衡算。',[.27,.32,-.68])
 const gearbox=part('蜗轮减速箱','手轮轴上的螺旋蜗杆与横置蜗轮啮合，转动方向改变后通过竖轴传到蝶阀。此处展示静态传动关系。',[.04,.87,-.76])
 const lid=part('减速箱上盖','上盖封闭蜗轮箱，周边螺钉把上下箱体连接起来。移开上盖可以看到蜗杆和蜗轮。',[.07,1.39,-.84])
 const walk=part('格栅检修平台','检修踏步连接地面与格栅工作面。纵横梁把平台载荷经立柱传给底板，黄栏杆围住临空侧。',[.29,.21,-.1])
 const cabinetPart=part('仪表接线柜','底部进线接头把仪表电缆引入柜体。沿线夹和封闭线槽观察走线，柜面仪表仅示意，不接入控制系统。',[.34,.18,-1.27])
 const y=.656,front=-.674,back=-1.248,rx=3.12
 skid(rack,1.963,-.961,2.15,1.224)
 pipe(rack,ss,[[.363,y,-.961],[.81,y,-.961]],.078)
 pipe(rack,ss,[[.81,y,back],[.81,y,front]],.076)
 pipe(rack,ss,[[rx,y,back],[rx,y,dz]],.077)
 for(const z of [back,front]){
  pipe(rack,ss,[[.81,y,z],[rx,y,z]],.077)
  for(const px of [.81,rx])cyl(rack,zinc,px,y,z,.086,.137,'z',24)
  if(z===front){
   cyl(rack,blue,1.45,y,z,.139,.116,'x',24)
   for(const d of [-1,1])connect(rack,1.45+d*.091,y,z,.082,'x')
   cyl(rack,zinc,1.45,y+.13,z,.045,.16,'y',16)
   reducer(gearbox,lid,1.45,y+.192,z,{fine})
  }else stop(rack,1.45,y,z,.071)
  for(const px of [1.936,2.48])connect(rack,px,y,z,.086,'x')
  cyl(rack,blue,2.208,y,z,.155,.423,'x')
  cyl(rack,ss,2.208,y+.147,z,.058,.121)
  box(rack,blue,2.208,y+.244,z,.225,.143,.16,.017)
  box(rack,dark,2.208,y+.245,z+.081,.141,.064,.01)
  for(const u of [1.12,2.77]){
   box(rack,graphite,u,.4,z,.073,.384,.106)
   box(rack,zinc,u,.566,z,.112,.028,.166)
   ring(rack,ss,u,y,z,.08,.006,'x',20)
  }
 }
 platform(walk,1.85,-.02,{fine})
 cabinet(cabinetPart,2.25,-1.86,{fine,ductEnd:.287})
 return {inlet,block,meter,gauge,rack,gearbox,walk,cabinetPart}
}
