import {spreadCell} from './spread.js'
import {plan} from './routes.js'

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
 roll:['辊筒与轴端','筒面与工件接触，辊轴通过两端支承传递载荷。','观察端面的径向标记，可以辨认辊筒转动方向。'],
 guard:['安全护栏与围挡','立柱与横杆界定设备检修与操作安全边界，防止人员误触运动区域。','沿着底座边缘对照立柱间距与横杆高度。'],
 piping:['工艺管路与支架','管道连接设备进出口与跨单元支路，将原料、中间流或副产引导至对应位置。','跟随管线走向分辨来料端、出料端与旁路连接。'],
 manifold:['阀门与管汇组','集中布置支路管段、法兰和启闭手轮，用于切换流向或隔离检修段。','留意手轮位置与两侧法兰连接，模型不表达实时开度。'],
 flange:['法兰连接与紧固件','法兰盘与环向螺栓将相邻管段或筒体压紧密封，方便检修时拆装隔离。','查看螺栓排布与密封垫面位置。'],
 gauge:['液位与压力仪表','表盘与取压管安装在容器或管线节点，提供现场目视状态参考。','指针与刻度为示意，不对应真实标定数值。'],
 filter:['过滤与膜组件壳体','筒式壳体容纳滤芯或膜元件，使来料在承压腔体内完成固液或组分分离。','留意上下法兰端盖及压差仪表位置。'],
 fillhead:['灌装与计量执行头','垂向伸出的执行头对准容器口部，在节拍同步下完成定量注入。','观察执行头与下方输送位之间的对中关系。'],
 bearing:['轴承支承座','轴承座固定在机架两侧，承托回转轴端并传递径向载荷。','沿轴线对照两侧支座同轴度与端盖螺栓。'],
 gantry:['门架横梁与滑轨','双立柱与顶梁组成封闭门架，上方导轨为横移或执行组件提供刚性基准。','查看立柱脚板、加强梁与滑轨的装配层级。'],
 press:['压制执行与导向柱','压头沿导向柱作直线往复运动，把载荷均匀传递给模具或工件。','对照导柱布置与下模承台支撑位置。'],
 sensor:['光电检测与扫描头','探头架设在物料通道上方或侧边，用于识别在位状态、尺寸或外观特征。','核对检测窗口与物料通过高度的对准关系。'],
 head:['运动执行与作业头','滑台与主轴组件沿横梁定位，对工位下方工件执行取放、贴装或加工动作。','区分固定门架、横移滑台与末端执行件三层运动。'],
 shell:['炉壳加强与护带','环向加强圈包覆在炉体或高温筒体外围，约束热膨胀并提升壳体刚度。','对照筒体接缝与加强圈的径向分布。']
}

const archetypes=[
 ['screen sorter', '筛分分选主机', '利用筛孔或特征差异将混合来料分为合格流与回流/杂质流。'],
 ['mill shred thresher opener', '破碎研磨主机', '通过辊压、冲击或剪切作用减小物料粒度，为后续分离或成型创造条件。'],
 ['tank vat mixer', '槽罐与调质主体', '构成容器腔体，用于物料接收、暂存、混合调质或温度/成分缓冲。'],
 ['filter membrane', '分离过滤主体', '借助多孔介质或膜元件拦截悬浮物或区分不同组分流向。'],
 ['silo bin rack store farm', '料仓与仓储单元', '承托并暂存成批原料或半成品，衔接前后工位的节拍差。'],
 ['column tower', '塔器与蒸馏主体', '竖向塔体提供气液接触与分层传质空间，外部管线完成进出料循环。'],
 ['furnace blast converter arc kiln coke ladle electro cast', '高温熔炼与窑炉主体', '耐热炉体与炉壳围成高温反应或熔化空间，配套风口、倾动或出料通道。'],
 ['oven dryer cooler bath', '热工与温控腔体', '封闭腔体提供加热、干燥、冷却或浸渍环境，维持工艺所需的温湿度条件。'],
 ['press stamp mold extrude blister', '成形压制主机', '通过施压模腔或挤出通道改变坯料外形与密实度，形成目标规格工件。'],
 ['lathe millhead saw edge polish cut cutter slicer', '切削加工主机', '机头与刀具相对工件进给，完成切断、切削、修边或表面光整。'],
 ['roller draw spinner coat card', '辊压牵伸主机', '通过多组平行辊筒施加张力或压力，连续改变带材、纤维或片材厚度与组织。'],
 ['loom sew knit tuft iron last', '纺织与鞋服成形主机', '执行织造、缝合、针织、整烫或套楦等柔性材料成形动作。'],
 ['fill pack bag strap fold bind stack stuff', '灌装与包装主机', '完成计量装填、折叠封合、捆扎或码垛封装，衔接成品下线。'],
 ['scale scan inspect test probe count', '计量与检测主机', '在输送节点采集质量、计数、尺寸或外观信息，支撑批次核对与分流。'],
 ['weld spray assemble join place builder print stencil', '装配与涂装作业主机', '驱动末端执行器对准工件完成焊接、喷涂、涂印、接合或精准装配。'],
 ['lift crane quay dock magnet', '起重与物流移载主机', '承接大型构件或托盘单元的升降、横移与转运，保障产线节拍衔接。'],
 ['bench table feed creel rod wind wire', '供料与成型基准台', '提供稳定进料导引、卷绕或支撑基准，保障物料平顺进入下游核心单元。'],
 ['cycle', '循环工艺主机', '承载工位内的周期性动作与状态切换，衔接上下游物料交接。']
]
const coreByMachine=new Map()
for(const [keys,name,desc] of archetypes){
 for(const k of keys.split(' '))coreByMachine.set(k,[name,desc])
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

function makeLook(info,extra){
 const parts=[]
 if(extra)parts.push(extra)
 if(info.step&&info.input&&info.output){
  parts.push('工序「'+info.step+'」：'+info.input+' → '+info.output+(info.side?'（分流：'+info.side+'）':'')+'。')
 }
 if(info.observation)parts.push('现场核对：'+info.observation)
 return parts.join(' ')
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
  const idx=Number((info.key||'').split('-')[1])-1
  const spec=plan[key]?.[idx]
  const core=coreByMachine.get(spec?.machine)||[info.title+'主体','构成当前工位的主体结构，与周边管路、机架及执行件协同完成工序转换。']
  const flow='在本工位执行「'+info.step+'」工序，接收'+info.input+'并交出'+info.output+(info.side?'，同时分离或暂存'+info.side:'')+'。'
  spreadCell(cell,(row,dir)=>{
   const role=shared[row.role]
   let entry
   if(role){
    entry=[role[0],role[1],makeLook(info,role[2])]
   }else if(row.moving){
    entry=['动作执行与物料流','工位内的运动部件与受控物料，用于示意原料经过处理后向下游转移的动态过程。',makeLook(info,flow)]
   }else{
    entry=[core[0],core[1],makeLook(info,flow)]
   }
   add(entry,row.o,row.o.isInstancedMesh?row.i:undefined)
   if(!zones.has(row.o))zones.set(row.o,[])
   zones.get(row.o)[row.i]=dir.clone()
  })
  cell.zones=zones
 }
 const order=cell.guides?.map(g=>g[0])
 const values=[...parts.values()]
 return order?values.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name)):values
}
