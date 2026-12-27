import * as T from 'three'
import {group,mesh,cyl,box,ring,bolt,label,consolidate,pi,tau,blue,chrome,stainless,zinc,graphite,bronze,dark,yellow,floor} from './hardware.js'
import {portFlange} from './fittings.js'
import {motor} from './motor.js'
import {centrifugal} from './centrifugal.js'

// Dimensions are illustrative. The common X axis has y=.61 and z=0 above the skid.
// The two support planes terminate at the same height as the cast mounting feet.
function foundation(p,fine,tag){
 box(p,floor,0,.074,0,2.04,.148,.864,fine?.026:0)
 box(p,graphite,0,.158,0,1.966,.02,.792)
 for(const s of [-1,1]){
  const z=s*.306
  box(p,blue,0,.183,z,1.97,.03,.154)
  box(p,blue,0,.236,z,1.914,.094,.026)
  box(p,blue,0,.286,z,1.95,.025,.15)
  for(const x of [-.899,.89]){
   cyl(p,zinc,x,.224,z+s*.041,.023,.149,'y',12)
   bolt(p,x,.2985,z+s*.041,.026)
  }
  if(fine)for(const x of [-.726,-.397,.15,.595]){
   box(p,blue,x,.236,z,.018,.082,.145)
   box(p,zinc,x,.301,z,.084,.005,.118)
  }
 }
 for(const x of [-.569,.392]){
  box(p,graphite,x,.312,0,x<0?.537:.817,.028,.692,.006)
  for(const s of [-1,1])box(p,blue,x,.233,s*.108,.061,.084,.375)
 }
 box(p,graphite,-.113,.271,0,.236,.055,.64)
 box(p,zinc,-.113,.312,0,.204,.028,.52)
 label(p,tag,0,.075,.435,.256,.079)
}

function journal(p,fine){
 const g=group(p,-.224,.61),hub=group(g),cage=group(g)
 for(const [a,b] of [[.036,.051],[.079,.094]]){
  const profile=[[a,-.018],[b,-.018],[b,.018],[a,.018],[a,-.018]].map(([x,y])=>new T.Vector2(x,y))
  mesh(a<.05?hub:g,stainless,new T.LatheGeometry(profile,fine?40:20)).rotation.z=-pi/2
 }
 ring(cage,bronze,0,0,0,.065,.004,'x',24)
 const sphere=new T.SphereGeometry(.014,fine?10:6,fine?7:4)
 for(let i=0;i<11;i++)mesh(cage,chrome,sphere,0,.065*Math.sin(i*tau/11),.065*Math.cos(i*tau/11))
 consolidate(cage)
 for(const moving of [hub,cage])moving.traverse(o=>{if(o.isMesh)o.userData.moving=true})
 return u=>{hub.rotation.x=-u*12*pi;cage.rotation.x=hub.rotation.x*.39}
}

// Two interleaved jaws with an elastomer spider, behind a separate slotted cover.
function coupling(p,fine){
 const g=group(p,-.115,.61)
 for(const sign of [-1,1]){
  cyl(g,zinc,sign*.061,0,0,.067,.05,'x',fine?28:14)
  cyl(g,chrome,sign*.033,0,0,.095,.022,'x',fine?32:16)
  for(let i=0;i<3;i++){
   const q=group(g)
   q.rotation.x=(i*2+(sign<0?1:0))*pi/3
   box(q,stainless,0,.067,0,.045,.044,.038,fine?.004:0)
   const h=group(g)
   h.rotation.x=q.rotation.x+pi/6
   box(h,dark,0,.062,0,.042,.054,.032,fine?.006:0)
  }
 }
 cyl(g,dark,0,0,0,.049,.044,'x',20)
 consolidate(g)
 g.traverse(o=>{if(o.isMesh)o.userData.moving=true})
 return u=>{g.rotation.x=-u*12*pi}
}
function shield(p,fine){
 const g=group(p,-.115,.61)
 const radius=.132,n=fine?10:3
 const skin=(x,width,start,sweep)=>{
  const geom=new T.CylinderGeometry(radius,radius,width,fine?30:16,1,true,start,sweep)
  mesh(g,yellow,geom,x).rotation.z=-pi/2
 }
 // Local cylinder +X maps to -Y. Leave the lower half open between the side cheeks.
 for(const s of [-1,1]){
  skin(s*.083,.034,pi,pi)
  box(g,yellow,0,-.091,s*.131,.2,.186,.01)
  box(g,yellow,0,-.23,s*.129,.076,.099,.012)
  box(g,yellow,0,-.278,s*.163,.119,.012,.085)
  bolt(g,0,-.272,s*.18,.012)
  if(fine)for(const x of [-.071,.071]){
   cyl(g,zinc,x,-.129,s*.139,.011,.008,'z',6)
   box(g,graphite,x,-.066,s*.136,.009,.067,.002)
  }
 }
 skin(0,.132,pi,.38)
 skin(0,.132,tau-.38,.38)
 for(let i=0;i<n;i++)skin(0,.132,pi+.38+i*(pi-.76)/n,(pi-.76)/n*.62)
}

// One factory feeds the line, the isolated station and the pump close-up.
// Keep semantic parts and shaft datums identical in both quality modes.
export function pumpTrain(part,x,z,{fine=true,tag='P-101',motorTag='M-101'}={}){
 const groups=[]
 function mount(title,desc,travel,look,delay=0){
  const g=part(title,desc,travel)
  g.userData.look=look
  g.userData.delay=delay
  groups.push(g)
  return group(g,x,0,z)
 }
 const row=(dx,dy=0)=>[dx,.44+dy,1.03]
 const bed=mount('泵组底座','泵脚与电机底脚分别落在两块安装板上。横梁将载荷传给两侧纵梁和基础。',[0,0,.32],'看安装板下方的腹板与加劲肋，找出两组底脚的支撑面。')
 const volute=mount('蜗壳与泵脚','液体沿轴线进入叶轮中心，在叶轮外缘流进逐渐扩大的蜗形通道，最后由上方接管引出。',row(-1.23),'从左侧吸入口沿蜗壳外缘找到顶部出口。')
 const wheel=mount('叶轮与泵轴','电机通过联轴器带动泵轴。弯曲叶片将机械能传给液体，叶轮前盖局部剖开以露出流道。',row(-.72),'从吸入口方向观察叶片之间的弯曲流道。转速仅作示意。',.06)
 const bearing=mount('轴承架与轴封','泵轴穿过后盖。轴承架支撑轴系，轴封位于旋转轴和固定壳体交界处，限制介质沿轴向外泄漏。',row(-.31),'在泵后盖和支架之间找出围绕轴的密封环。',.08)
 const races=mount('滚动轴承','滚珠沿内外圈之间的滚道运动。轴带动内圈旋转，外圈由轴承架定位。',row(-.125,.23),'观察内圈的轴孔、滚珠和保持架。此处省略端部密封盖。',.12)
 const spider=mount('弹性联轴器','两侧爪盘分别连接泵轴和电机轴。爪间的弹性件传递扭矩并缓和冲击。',row(.145),'银色爪盘之间的深色材料是弹性件。黄色防护罩不随轴转动。',.11)
 const guard=mount('联轴器护罩','罩壳固定在底座上，隔开旋转部件与周围空间。弧形顶板带通风槽。',row(.145,.645),'沿两侧支脚找到底座上的固定螺栓。')
 const body=mount('驱动电机','卧式电机通过轴端输出扭矩。铸造机座上的纵向散热筋增大了换热面积。',row(.43),'沿电机轴向左看，联轴器与泵轴在同一轴线上。',.04)
 const cover=mount('风扇护罩','格栅允许空气进入，同时隔开电机尾部的旋转风扇。叶片留在轴端，护罩向外分开。',row(.89),'从尾端观察固定格栅与风扇的间隙。')
 const terminal=mount('电机接线盒','接线盒为绕组引线提供封闭空间。侧面两个带密封帽的进线口与盒盖分开成形。',row(.43,.54),'观察盖板固定螺钉和进线接头。模型未展示实际接线。')
 foundation(bed,fine,tag)
 const roll=journal(races,fine)
 shield(guard,fine)
 const spin=coupling(spider,fine),drive=motor(body,cover,terminal,{fine,tag:motorTag})
 const pump=centrifugal(volute,wheel,bearing,{fine})
 portFlange(volute,-.956,.61,0,.083,'x',1,true,fine)
 portFlange(volute,-.56,1.069,0,.08,'y',-1,true,fine)
 return {groups,overview:[volute.parent,body.parent],origin:[x,0,z],intake:[x-.956,.61,z],outlet:[x-.56,1.069,z],
  tick(u){spin(u);drive(u);pump(u);roll(u)}}
}
