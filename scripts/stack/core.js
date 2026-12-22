import {pose,phases} from '../station-sim.js'
export const stages=phases.map(x=>x[0])
export const defaults=['RUN & FEED','RUN & VAC','RUN & VAC & UP','RUN & VAC & AT','RUN & LAND']
export const modes=['换位铺膜','取片抬升','横移对位','下降放片','空头返回']
export const faults=[
 ['左仓缺片信号','A01','FEED',6,'左侧供料确认消失，轮到负极片时换位网络等待。'],
 ['右仓缺片信号','A02','FEED',6,'正极片供料未确认。观察左侧能否先走完一轮。'],
 ['吸附反馈丢失','A03','VAC',2,'吸取请求仍在，持片确认消失。模型冻结在最后可信姿态。'],
 ['抬升到位丢失','A04','UP',1,'吸头已到上方，模拟上位信号未返回，横移无法开始。'],
 ['对位反馈丢失','A05','AT',5,'滑座位于叠台上方，但对位信号为零，放片等待。'],
 ['落片确认丢失','A06','LAND',5,'模型已接触叠台，但计数还未提交。等待落片反馈。']
]
export const names={RUN:'批次请求',FEED:'本侧有料',VAC:'吸附确认',UP:'抬升到位',AT:'水平对位',LAND:'落片确认',LEFT:'负极回合',RIGHT:'正极回合',EMPTY:'空头',FIRST:'第一轮'}
export const terminals=[
 ['I00','左仓有料',6],['I01','右仓有料',6],['I02','持片确认',2],['I03','抬升到位',1],['I04','水平对位',5],['I05','落片确认',5],['I06','左头在仓位',2],['I07','右头在仓位',3],
 ['I08','叠台在左',5],['I09','叠台在右',5],['I10','左头检测',2],['I11','右头检测',3],['I12','本轮取片位',6],['I13','本轮放片位',5],['I14','两头在仓位',1],['I15','本次叠放完成',7],
 ['Q00','换位铺膜',4],['Q01','取片抬升',2],['Q02','横移送料',1],['Q03','下降放片',5],['Q04','空头返回',1],['Q05','左吸取请求',2],['Q06','右吸取请求',3],['Q07','叠台换位',5],['Q08','左头运动',2],['Q09','右头运动',3],['Q10','放卷示意',4],['Q11','运行灯',7],['Q12','等待灯',7],['Q13','异常灯',7],['Q14','本轮已交接',5],['Q15','批次结束',7]]
// Virtual relay expressions only. A branch is a list of series contacts.
export function parse(line){
 const rows=line.trim().toUpperCase().split('|').map(v=>v.split('&').map(x=>x.trim()))
 if(rows.length>3||rows.some(r=>r.length>5))throw Error('最多三条并联支路，每条最多五个触点')
 for(const t of rows.flat())if(!/^!?[A-Z]+$/.test(t)||!Object.hasOwn(names,t.replace(/^!/,'')))throw Error('未知或缺失触点 '+t)
 return rows
}
export const closed=(t,x)=>t.startsWith('!')?!x[t.slice(1)]:!!x[t]
const test=(r,x)=>r.some(branch=>branch.every(t=>closed(t,x)))
export const baseline=defaults.map(parse)
const limits=[40,80,140,180,240]
export function create(){
 const s={tick:0,scan:0,run:false,step:0,alarm:null,fault:-1,wait:0,program:baseline.slice(),log:[],trace:[],version:1}
 function note(info){s.log.unshift([s.scan,s.tick,info]);s.log.length=Math.min(s.log.length,100)}
 function read(){
  const p=pose(s.tick/40),f=s.fault,L=p.d<0,k=p.phase,u=s.tick%240,land=k===4
  const feed=[f!==0&&p.sheets.some(a=>a.host==='feed'&&a.j%2===0),f!==1&&p.sheets.some(a=>a.host==='feed'&&a.j%2===1)]
  const x={RUN:s.run,LEFT:L,RIGHT:!L,FEED:feed[L?0:1],VAC:p.hold&&f!==2,UP:p.y>=1.42999&&f!==3,AT:Math.abs(p.x-p.table)<.00001&&f!==4,LAND:land&&f!==5,EMPTY:!p.hold,FIRST:!p.i}
  const shots=s.program.map((r,i)=>s.run&&i===k&&!p.done&&test(r,x))
  const physical=baseline.map((r,i)=>i===k&&test(r,x))
  const moving=s.run&&!s.alarm&&shots[k]&&physical[k]&&!p.done
  const gate=f<0?null:faults[f][2]
  const blocked=gate&&baseline[k][0].includes(gate)&&!x[gate]&&(gate!=='FEED'||f===(L?0:1))
  const error=blocked?faults[f][1]:!shots[k]?'L0'+(k+1):'WAIT'
  const atHome=Math.abs(p.x)>1.13999
  const code=[...feed,x.VAC,x.UP,x.AT,x.LAND,!L||atHome,L||atHome,p.table<-.40999,p.table>.40999,L&&x.VAC,!L&&x.VAC,u===40&&!p.done,u===180,atHome,p.done,
   ...shots.map((_,i)=>moving&&i===k),L&&p.hold,!L&&p.hold,moving&&!k,moving&&L,moving&&!L,moving&&!k,moving,!moving&&!s.alarm,!!s.alarm,land&&x.LAND,p.done].map(Boolean)
  return {...p,contacts:x,shots,code,moving,red:!!s.alarm,ok:!s.alarm,error,count:p.count-Number(land&&!x.LAND),station:k,progress:p.done?1:(u-(limits[k-1]||0))/(limits[k]-(limits[k-1]||0))}
 }
 function capture(){
  const p=read()
  s.trace.push({scan:s.scan,tick:s.tick,phase:p.phase,bits:p.code.map(Number).join(''),count:p.count})
  if(s.trace.length>320)s.trace.shift()
 }
 function pause(keep=false){s.run=false;s.step=0;if(!keep)s.wait=0}
 function start(step=false){
  if(s.alarm||s.tick>=960)return
  s.run=true;s.step=step?1:0;note(step?'执行一个阶段':'启动演示')
 }
 function cycle(){
  if(!s.run)return
  const p=read()
  s.scan++
  if(!p.moving){
   if(++s.wait>=20){
    s.alarm={code:p.error,k:p.phase,scan:s.scan,f:s.fault,x:{...p.contacts},bits:p.code.map(Number).join('')}
    note(p.error+' · '+modes[p.phase]+' 等待超时');pause()
   }
  }else{
   s.wait=0
   s.tick++
   const next=read()
   if(next.phase!==p.phase||next.done){
    note(next.done?'教学批次完成':modes[next.phase]+' · 第 '+(next.i+1)+' 轮')
    if(s.step||next.done)pause()
   }
  }
  capture()
 }
 function reset(){
  Object.assign(s,{tick:0,scan:0,alarm:null,fault:-1,trace:[],log:[]});pause();note('新批次 · 程序 v'+s.version);capture()
 }
 function inject(j){
  if(s.alarm||s.tick>=960)return
  // A late missing acknowledgement cannot undo an already committed transfer.
  if(j===5&&read().phase===4&&s.fault!==5)return
  s.fault=j;note(j<0?'撤销故障':faults[j][0])
 }
 function recover(){
  pause();s.alarm=null;s.fault=-1;note('反馈恢复 · 等待继续');capture()
 }
 function apply(lines){
  const parsed=lines.map(parse)
  if(parsed.length!==5)throw Error('应有五个网络')
  pause();s.program=parsed;s.version++
  if(s.alarm?.code.startsWith('L'))s.alarm=null
  note('程序 v'+s.version+' 已应用 · 等待继续');capture()
 }
 reset()
 return {s,read,cycle,pause,start,reset,inject,recover,apply}
}
export function verify(lines){
 const cases=[-1,0,1,2,3,4,5]
 const result=[]
 for(const id of cases){
  const m=create()
  m.apply(lines)
  if(id>=0)m.inject(id)
  m.start()
  let mismatch=''
  while(m.s.run&&m.s.scan<1050){
   const p=m.read()
   if(!mismatch&&p.shots[p.phase]!==test(baseline[p.phase],p.contacts)){
    mismatch='NW '+String(p.phase+1).padStart(2,'0')+' · #'+(m.s.scan+1)+(p.shots[p.phase]?' 多发请求':' 缺少请求')
   }
   m.cycle()
  }
  const hit=id<0?m.read().done:m.s.alarm?.code===faults[id][1]
  result.push({name:id<0?'正常四片':faults[id][0],pass:hit&&!mismatch,reason:mismatch||(m.s.alarm?.code||'4 / 4')})
 }
 return result
}
