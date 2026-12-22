// Single clock. Geometry values are illustrative scene units, not process settings.
export const phases=[
 ['换位铺膜','叠台换到另一侧，隔膜覆盖上一层。吸头在各自的料仓上方下降。',4],
 ['取片抬升','本轮吸头带起单张色片，另一侧保持等待。',2],
 ['横移对位','横移只在吸头抬起后发生。观察滑座与叠台的中心线。',1],
 ['下降放片','吸头把色片落到膜面上，落片后才增加已放片数。',5],
 ['抬头返回','色片留在叠台上，空吸头先抬起再返回料仓。',1]
]
export const gates=[0,1,2,3.5,4.5,6]
export const parts=[
 ['机架与防护','支承横梁与工作台。透明面板用来提示观察边界，隐藏外罩能看清运动。'],
 ['横移模组','两套滑座分居左右，各自把吸头从料仓送至叠台上方。'],
 ['左取片头','蓝色吸头对应左侧负极片示意。吸附时色片跟随吸头移动。'],
 ['右取片头','橙色吸头对应右侧正极片示意。两侧轮流动作。'],
 ['隔膜导向','浅色带材从中心导辊引向往复叠台，覆盖交替放置的两类色片。'],
 ['往复叠台','叠台带着已经放下的层组一起移动，计数每次只增加一张。'],
 ['左右料仓','蓝橙两边各有两张教学色片。料仓的颜色只为区分来源。'],
 ['操作屏与塔灯','灯色取自当前教学状态。绿为运行，黄为暂停或等待，红为演练锁定。'],
 ['独立电柜','打开柜门后查看导轨、模块和端子。这里展示功能关系，没有实际接线。'],
 ['电源模块','示意柜内功能单元的供电角色。'],
 ['逻辑单元','本地规则计算条件与结果，各个视图读取同一份状态。'],
 ['输入输出模块','蓝色区域表示观察到的条件，橙色区域表示动画输出。'],
 ['端子排','用整齐排列的端子表示柜内与外部元件的分界。']
]
export const initial=()=>({t:0,run:false,manual:false,door:false,stop:false,latch:false,emptyL:false,emptyR:false,lost:false})
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function pose(t){
 t=Math.max(0,Math.min(24,t))
 const i=Math.min(3,Math.floor(t/6)),u=t-i*6,d=i%2===0?-1:1
 const phase=Math.min(4,gates.filter(v=>v<=u).length-1)
 const table=d*.41*(2*ease(u)-1)
 const feed=1.082-.018*Math.floor(i/2),target=1.065+.024*i
 const x=d*(1.14-.73*(ease((u-2)/1.5)-ease((u-5)/1)))
 const y=1.43-(1.43-feed)*(ease(u)-ease(u-1))-(1.43-target)*(ease(u-3.5)-ease((u-4.5)/.5))
 const count=i+Number(u>=4.5)
 const hold=u>=1&&u<4.5
 const sheets=Array.from({length:4},(_,j)=>{
  if(j<count)return {j,x:table,y:1.065+.024*j,host:'stack'}
  if(j===i&&hold)return {j,x,y,host:'head'}
  return {j,x:(j%2?1:-1)*1.14,y:1.082-.018*Math.floor(j/2),host:'feed'}
 })
 return {i,u,d,phase,x,y,table,sheets,count,hold,done:t>=24}
}
export function signals(s){
 const p=pose(s.t), need=p.u<1 && !p.done
 const stock=!need||!(p.d<0?s.emptyL:s.emptyR)
 const clear=!s.latch&&!s.door&&!s.stop
 const ok=clear && stock && !(s.lost&&p.hold) && !p.done
 const moving=ok&&s.run
 const reason=s.stop?'急停演练中，请先解除':s.door?'防护门处于打开状态':s.latch?'演练锁定，需复位':p.done?'四张示意片已放完':!stock?(p.d<0?'左料仓缺片':'右料仓缺片'):s.lost&&p.hold?'吸附反馈缺失，时间冻结':moving?'运行中':s.manual?'单步模式':'已暂停'
 const code=[!s.door,!s.stop,!s.emptyL,!s.emptyR,!s.lost,!s.latch,stock,clear,ok,moving,moving&&p.phase===0,moving&&p.phase===2,p.hold&&!s.lost,p.d<0&&p.hold&&!s.lost,p.d>0&&p.hold&&!s.lost,moving&&p.phase===3,p.done]
 return {...p,need,clear,ok,reason,moving,code,red:!clear,stock}
}
// Source IDs are internal positions. A row with parents carries its own phase predicate if needed.
export const tags=[
 ['I01','门已闭合',0,[]],['I02','急停已解除',7,[]],['I03','左仓未报缺片',6,[]],['I04','右仓未报缺片',6,[]],
 ['I05','吸附反馈正常',2,[]],['I06','复位有效',10,[]],
 ['M01','当前供料满足',6,[2,3]],['M02','演练未锁定',10,[0,1,5]],['M03','可继续',10,[4,6,7,16]],['M04','正在运行',7,[8]],
 ['Q01','叠台换位',5,[9]],['Q02','滑座送料',1,[9]],['Q03','持片反馈',11,[4]],['Q04','左头持片',2,[12]],['Q05','右头持片',3,[12]],['Q06','下放中',5,[9]],['D01','四片完成',5,[]]
]
export const rules=[
 '模拟门关闭','急停未按下','未设置左侧缺片','未设置右侧缺片','未设置反馈缺失','未锁定，或已复位',
 '取片前检查本轮料仓，其余阶段不追溯库存','门闭合且急停解除且未锁定','未结束、未锁定、本轮供料满足，持片期间还需反馈正常',
 '可继续且动画处于播放状态','正在运行且处于换位阶段','正在运行且处于送料阶段','当前为持片区间且反馈正常','持片反馈有效且轮到左侧','持片反馈有效且轮到右侧','正在运行且处于下放阶段','已放片数等于 4'
]
export function command(s,op,amount=0){
 const v={...s}
 if(op==='reset'){
  if(!s.stop&&!s.door)Object.assign(v,{t:0,run:false,latch:false})
 }else if(op==='tick'||op==='step'){
  const p=signals(s)
  if(p.ok&&(op==='tick'?s.run:s.manual)){
   const next=p.i*6+gates[p.phase+1]
   v.t=op==='step'?next:Math.min(next,s.t+Math.max(0,amount))
  }
 }else if(op==='seek'){
  if(!s.latch&&!s.door&&!s.stop){v.t=Math.min(24,Math.max(0,amount));v.run=false}
 }else if(op==='start')v.run=!s.manual&&signals(s).ok
 else if(op==='pause')v.run=false
 else if(['manual','door','stop','emptyL','emptyR','lost'].includes(op)){
  v[op]=!s[op]
  if(op==='manual')v.run=false
  if(v.door||v.stop)v.latch=true
 }
 if(!signals(v).ok)v.run=false
 return v
}
