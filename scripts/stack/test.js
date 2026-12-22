import assert from 'node:assert/strict'
import {create,defaults,parse,closed} from './core.js'
const run=(m,n=1200)=>{m.start();while(n-->0&&m.s.run)m.cycle()}
let m=create()
m.start()
const visited=new Set()
let last=0
for(let tick=0;tick<=960;tick++){
 const p=m.read()
 assert.equal(m.s.tick,tick)
 visited.add(p.i+'-'+p.phase)
 assert([p.x,p.y,p.table,p.progress,...p.sheets.flatMap(x=>[x.x,x.y])].every(Number.isFinite))
 assert.equal(p.code.length,32)
 assert.equal(p.code.slice(16,21).filter(Boolean).length,+!p.done)
 assert.equal(p.sheets.filter(x=>x.host==='head').length,+p.hold)
 assert.equal(p.sheets.filter(x=>x.host==='stack').length,p.count)
 assert(p.count-last>=0&&p.count-last<=1);last=p.count
 for(let x of p.sheets){
  if(x.host==='head')assert(x.x===p.x&&x.y===p.y)
  if(x.host==='stack')assert(x.x===p.table)
 }
 m.cycle()
}
assert.equal(visited.size,20)
assert.equal(m.read().count,4)
for(const [f,t] of [0,240,40,80,140,180].entries()){
 m=create();m.inject(f);run(m)
 assert.equal(m.s.tick,t)
 assert.equal(m.s.alarm.code,'A0'+(f+1))
 assert.equal(m.s.scan,t+20)
 assert.equal(m.read().count,f===1?1:0)
 assert(m.read().code[29])
 run(m,12);assert.equal(m.s.tick,t)
 m.recover();run(m);assert.equal(m.read().count,4)
}
m=create()
let draft=defaults.slice()
draft[2]='RUN & VAC & !UP'
m.apply(draft);run(m)
assert.equal(m.s.alarm.code,'L03')
assert.equal(m.s.tick,80)
assert.throws(()=>m.apply(['bad',...defaults.slice(1)]))
assert.equal(m.s.alarm.code,'L03')
draft[2]='RUN & LEFT & UP | RUN & RIGHT & UP'
m.apply(draft);run(m)
assert(m.read().done)
m=create();m.apply(defaults.map(()=>'RUN'));m.inject(3);run(m)
assert.equal(m.s.tick,80)
assert.equal(m.s.alarm.code,'A04')
for(let text of ['A','RUN || VAC','','RUN &','RUN()','! !RUN','UP & <'])assert.throws(()=>parse(text))
console.log('961 poses, 20 stages, six fault locks + recoveries, invalid program, edit and fixed constraints passed')
import {verify} from './core.js'
assert(verify(defaults).every(r=>r.pass))
assert(!verify(['RUN',...defaults.slice(1)])[1].pass)
assert(!verify(['RUN & RIGHT',...defaults.slice(1)])[0].pass)
console.log('draft evaluation passed')
