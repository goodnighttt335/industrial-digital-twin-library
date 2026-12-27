import {precise} from '../twin/precision.js'
import * as T from 'three'
export function hardware({scene,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black}){
 const leds=[]
 for(const [j,[slide,tip]] of heads.entries()){
  const d=j?1:-1
  if(precise)for(const x of [-1,1]){
   cyl(tip,al,.138*x,.191,.145,.022,.009,'y',16)
   cyl(tip,ink,.138*x,.199,.145,.013,.01,'y',6)
   for(const y of [1.73,2.01])cyl(slide,ink,x*.114,y,.094,.019,.008,'z',16)
  }
  for(let x of [-1,1]){
   for(let y of [1.73,2.01])cyl(slide,al,x*.114,y,.097,.012,.014,'z',6)
   cyl(tip,al,.138*x,.178,.145,.014,.018,'y',6)
   box(tip,ink,x*.09,.125,.197,.1,.04,.01)
  }
  pipe(tip,black,[[.116*d,.176,0],[.172*d,.245,0],[.159*d,.348,-.05],[.094*d,.44,0]],.008)
  box(tip,ink,0,.226,.094,.136,.077,.061,.006)
  label(tip,j?'VP-B':'VP-A',0,.226,.126,.111,.032)
  box(feeds,ink,d*1.377,1.126,.252,.055,.162,.059,.005)
  cyl(feeds,al,d*1.377,1.17,.286,.021,.019,'z')
  leds.push(cyl(feeds,new T.MeshBasicMaterial(),d*1.377,1.17,.299,.014,.009,'z'))
  pipe(feeds,ink,[[d*1.38,1.08,.26],[d*1.441,1.016,.265],[d*1.458,.89,.24]],.006)
  for(let i=0;i<9;i++)cyl(tableBase,ink,d*(.06+.078*i),.923,.229,.008,.007,'z',6)
  for(let i=0;i<12;i++)box(beam,ink,d*(.056+i*.104),1.838,-.208,.08,.02,.012)
  for(let i=0;i<10;i++)cyl(base,al,d*(.08+i*.151),.817,.69,.011,.008,'z',6)
 }
 for(let j=0;j<16;j++){
  const x=(j-7.5)*.04
  label(term,String(j).padStart(2,'0'),x,.54,-.012,.033,.025,'#e6e6df','#15202b')
  for(let a of [-1,1])pipe(body,j%3?blue:orange,[[x,.54+a*.105,-.07],[x,.54+a*.13,-.035],[x,.54+a*.18,-.107]],.005)
 }
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.079
  label(io,(j<4?'DI':'DO')+(j%4+1),x,1.124,.043,.066,.021)
  for(let d of [-1,1])pipe(body,j<4?blue:orange,[[x+d*.012,.905,-.04],[x+d*.014,.88,-.006],[x+d*.018,.79,-.098]],.005)
 }
 for(let j=0;j<3;j++){
  box(cpu,black,.04+.076*j,1.514,.028,.06,.054,.022)
  box(cpu,al,.04+.076*j,1.514,.041,.04,.026,.007)
 }
 for(let i=0;i<6;i++)box(cpu,grey,.274,1.536+i*.017,.03,.044,.007,.004)
 scene.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
 return p=>leds.forEach((m,i)=>m.material.color.set(p.code[i]?'#42efad':'#ff4020'))
}
