import {spreadCell} from './spread.js'
const shared={
 hopper:['进料斗','上部宽口接住来料，下部收窄的斗壁将散料汇向出口。','沿锥形斗壁向下看，出口正对下游机构。'],
 screen:['筛床与筛面','物料沿倾斜的筛面移动，能通过筛孔的部分落向下层，留在上方的部分继续前行。','看振动时两层筛面的相对高度和颗粒去向。动画只演示筛分，不模拟逐粒判定。'],
 spring:['筛床弹簧','弹簧支承振动筛床，允许筛床与固定机架产生相对运动。','观察各角点弹簧上端随筛床运动、下端靠近支座的关系。'],
 tank:['容器与液位标尺','罐壁围成物料空间，外部刻度帮助识别液面高度。','对照剖面与罐外标尺，液位变化只表示模型内的存量趋势。'],
 fluid:['罐内物料','动画用液面位置表现容器内存量变化。','液面上升表示流入多于流出，画面未标定实际体积。'],
 agitator:['搅拌轴与叶片','竖轴带动叶片转动，将轴上的机械运动传给槽内物料。','观察叶片与罐壁的距离，区分转动件和静止容器。'],
 rollerBed:['辊道与支承梁','一排平行辊筒托住工件，支承梁保持各辊的相对位置。','对照辊轴与输送方向，两者通常垂直。'],
 feedRack:['导向辊架','两侧支承固定各根导辊的位置，让经过的材料有连续支点。','沿材料路径观察辊间距及两侧支承。'],
 valve:['手轮阀与法兰','手轮经阀杆带动内部启闭件，阀体与两侧管段通过法兰相接。','识别手轮、阀杆和法兰。模型没有给出真实开度。'],
 magazine:['叠料仓','四周导向件约束叠放工件，底板承托待取料堆。','从侧面可见单件厚度与料堆高度的区别。'],
 bin:['周转料箱','箱底承重，围板限制散件在周转时向外移动。','比较箱内物料与下一段接收位置。'],
 bench:['工作台面','台面为工装提供安装基准，横梁将载荷传给支腿。','比较横梁、台面与上方作业机构的位置。'],
 reel:['卷料与卷芯','卷筒绕轴转动，卷料以层叠方式收放。','端面的同心环用于表现卷层，可沿外缘观察材料离开或进入卷筒的位置。'],
 motor:['驱动电机','电机通过输出轴向工作机构传递旋转运动。外壳的纵向凸筋增加散热面积。','看端盖、风罩与接线盒的位置。电机外壳固定，实际传递转动的是轴。'],
 frame:['承载机架','支腿把上部装置的重量传给底座，横向承台为安装件提供支撑。','从脚板和紧固件向上看，展开后这组支承仍留在安装位置。'],
 panel:['操作终端与信号灯','面板汇集设备状态和操作入口，顶部信号灯便于从远处辨认状态。','显示曲线和指示灯为教学图形，不代表现场读数。'],
 belt:['带式输送组件','连续带面支承移动的物料，端部回转件改变带的运行方向。','对照两端轴承位置和带面走向，观察物料从哪一端交给下一机构。'],
 roll:['辊筒与轴端','筒面与工件接触，辊轴通过两端支承传递载荷。','观察端面的径向标记，可以辨认辊筒转动方向。']
}
const stack=[
 ['机座与支承','机座承托横梁和叠台，为各运动轴提供共同的安装基准。'],
 ['横移模组','导轨约束取片头的横移路径，连接供料位与叠台。'],
 ['左取片头','从左侧料位拾取极片，在叠台上方交接。'],
 ['右取片头','与左取片头交替动作，将另一侧极片送至叠台。'],
 ['隔膜放卷','卷料经导向后进入叠放区，隔开相邻极片。'],
 ['叠台','承接极片，配合横移动作形成隔膜折返。'],
 ['极片料位','左右料位分别暂存待取极片，取片头从这里起始。'],
 ['操作面板','供操作人员观察设备状态。模型仅展示面板位置。']
]
function furnace([x,y,z]){
 if(y>1)return ['炉顶与炉喉','炉料由上部进入炉身。展开后可观察锥形过渡段和炉口加强环。']
 if(y===0)return ['两侧支座','支座与底架相接，承托模型中的炉体组件。横向移开后可看到连接端面。']
 if(x||z)return ['环列风口','沿炉体下部圆周分布，用于将热风引入炉内。展开时沿各自径向移出。']
 return ['炉身与加强环','炉身围成炉料下行、气体上行的空间。外圈加强结构环绕筒体。']
}
export function stationParts(cell,key,info){
 const parts=new Map()
 function add([name,desc,look],o,i){
  if(!parts.has(name))parts.set(name,{name,desc,look,items:[]})
  parts.get(name).items.push({o,i})
 }
 for(const root of [cell.f,cell.m])root.traverse(o=>{
  const {split,dir,idx,guide}=o.userData
  const data=guide||(split&&key==='31a'?furnace(split):dir&&stack[idx])
  if(data)o.traverse(m=>{if(m.isMesh)add(data,m)})
 })
 if(!parts.size){
  const zones=new Map()
  const incoming=info.input
  const flow=info.title+'在“'+info.step+'”工序接收'+incoming+'，交出'+info.output+'。'+(info.side?'另有分流或暂存项：'+info.side+'。':'')
  spreadCell(cell,(row,dir)=>{
   const {x,y,z}=dir
   const side=y>1?'上部':x<0?'左侧':x>0?'右侧':z>0?'前侧':z<0?'后侧':y===0?'底部':'中心'
   const area=side+'结构'
   const role=shared[row.role]
   const desc=role?[role[0],role[1],role[2]+' 本站工序为'+info.step+'。']:[area,flow,'工位核对 · '+(info.observation||'核对上下游交接物料。')+'（仅按位置标注）']
   add(desc,row.o,row.o.isInstancedMesh?row.i:undefined)
   if(!zones.has(row.o))zones.set(row.o,[])
   zones.get(row.o)[row.i]=dir.clone()
  })
  cell.zones=zones
 }
 const order=cell.guides?.map(g=>g[0])
 const values=[...parts.values()]
 return order?values.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name)):values
}
