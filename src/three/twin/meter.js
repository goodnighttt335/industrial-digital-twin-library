import { group, b, cy, ring, arcShell, pi, ink, navy, blue, steel, alu, white, dark, gold } from './kit.js'
import { precise } from './precision.js'

// Illustrative dry-register meter. Shared between goods comparison, assembly and test fixtures.
const brass='#bf8646'
export function housing(p,section=false){
 cy(p,blue,0,.034,0,.273,.068)
 if(section)arcShell(p,blue,0,.172,0,.276,.218,1.22,4.01)
 else cy(p,blue,0,.172,0,.276,.218)
 ring(p,navy,0,.266,0,.275,.025)
 for(const s of [-1,1]){
  cy(p,blue,s*.334,.161,0,.104,.173,'x')
  cy(p,brass,s*.445,.161,0,.126,.082,'x',1,6)
  cy(p,brass,s*.522,.161,0,.087,.087,'x')
  cy(p,dark,s*.567,.161,0,.069,.005,'x')
  if(precise)for(let i=0;i<4;i++)ring(p,brass,s*(.492+i*.018),.161,0,.087,.006,'x')
 }
}
export function impeller(p){
 cy(p,ink,0,.148,0,.046,.146)
 cy(p,alu,0,.086,0,.216,.018)
 for(let i=0;i<8;i++){
  const vane=group(p)
  vane.rotation.y=i*pi/4
  b(vane,white,.127,.149,0,.176,.107,.014)
 }
 cy(p,navy,0,.222,0,.076,.035)
}
export function transmission(p){
 cy(p,steel,0,.253,0,.26,.019)
 cy(p,navy,0,.284,0,.076,.033)
 const wheels=[]
 for(const [x,r,n] of [[0,.051,10],[.145,.094,18]]){
  const g=group(p,x,.318,0)
  cy(g,brass,0,0,0,r-.008,.033)
  for(let i=0;i<n;i++){
   const a=2*i*pi/n+(x?pi/n:0)
   b(g,brass,r*Math.cos(a),0,r*Math.sin(a),.018,.03,.014).rotation.y=-a
  }
  cy(g,ink,0,.005,0,.021,.055)
  if(precise)for(let i=0;i<5;i++)cy(g,navy,.57*r*Math.cos(i*2*pi/5),.017,.57*r*Math.sin(i*2*pi/5),.087*r,.003,'y',1,12)
  wheels.push(g)
 }
 return wheels
}
export function register(p){
 cy(p,navy,0,.382,0,.271,.059)
 cy(p,white,0,.416,0,.248,.012)
 ring(p,brass,0,.42,0,.255,.016)
 b(p,ink,0,.426,-.069,.294,.012,.085)
 for(let i=0;i<5;i++)b(p,i<4?white:'#cf473a',.054*(i-2),.434,-.069,.035,.008,.059)
 if(precise)for(let i=0;i<40;i++){
  const a=i*pi/20
  b(p,ink,.215*Math.sin(a),.425,.215*Math.cos(a),.006,.006,i%5?.016:.032).rotation.y=a
 }
 const hand=group(p,0,.438,.073)
 cy(hand,ink,0,0,0,.019,.02)
 b(hand,'#c53622',.043,0,0,.107,.009,.014)
 return hand
}

export function meterSample(p,key){
 if(key==='meterKit'){
  const shell=group(p,-.148,0,-.201)
  shell.scale.setScalar(.79)
  housing(shell,true)
  const hub=group(p,.361,-.055,.211)
  hub.scale.setScalar(.78)
  impeller(hub)
  const dial=group(p,-.218,-.274,.244)
  dial.scale.setScalar(.78)
  register(dial)
  return
 }
 if(key==='watermeter')housing(p)
 else p=group(p,0,-.077,0)
 impeller(p)
 transmission(p)
 register(p)
}
