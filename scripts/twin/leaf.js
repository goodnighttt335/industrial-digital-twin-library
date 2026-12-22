import {group,b,cy,pi,smooth,clamp,ring,rod,pipe,roll,motor,panel,rail,feet,belt,arcShell,ink,navy,blue,trim,white,steel,alu,dark,safety,gold,green,kraft,pulp,wet,water,batch} from './kit.js'
import {sample} from './materials.js'
const notes=[
 '按批接收原烟，核对称重记录。这里跟踪一组示例物料，不显示虚构仪表读数。',
 '拆包后将原料铺开。整包与散叶沿用同一教学批号，实际备料可有多种来源。',
 '观察叶料穿过回转筒，筒体前侧做开口示意。调湿的效果需要物料检测，动画不推算含水率。',
 '主线保留分离后的烟片，梗料经前方支路分出。实际还需另记碎片及返回分选的部分。',
 '观察网带输送与箱体分区，出料色差仅用来标识状态。未模拟热工过程。',
 '烟片在工位收拢，压头回程后显示箱装交接单元。省略称量、内衬和封箱细节。',
 '看箱号标识出现的位置。箱码与原烟批次的示例关系可以在批次追溯中查看。'
]
const H=.86,both=[-1,1]
import {bolt} from './detail.js'
export function leafCell(i,f,m){
 belt(f,0,H,0,4.598,1.427)
 const fx=[]
 function frame(x,h){
  for(const s of both){
   for(const j of both){
    bolt(f,x+j*.119,.194,.996*s,.021,'y')
    bolt(f,x+j*.072,h,1.126*s)
   }
   b(f,blue,x,h/2,.996*s,.168,h,.159,.027)
   b(f,ink,x,.091,.996*s,.328,.182,.295)
  }
  b(f,navy,x,h,0,.278,.187,2.239)
 }
 if(i===0){
  b(f,steel,0,.876,0,2.4,.032,1.327)
  for(let j of both)for(let z of both){
   cy(f,navy,j*.849,.43,z*.759,.137,.838)
   cy(f,safety,j*.849,.752,z*.759,.153,.069)
  }
  b(f,ink,-.743,1.076,-1.079,.087,2.147,.11)
  b(f,blue,-.743,2.131,-1.079,1.157,.729,.213,.038)
  b(f,dark,-.743,2.131,-.959,.928,.49,.062)
  for(let j=0;j<3;j++)b(f,green,-.927+j*.176,2.135,-.914,.097,.035,.066)
 }else if(i===1){
  for(let s of both)b(f,steel,0,1.01,s*.775,3.717,.25,.11)
  frame(-.594,1.985)
  const reel=roll(m,-.594,1.62,.199,1.52,steel)
  for(let j=0;j<12;j++){
   let g=group(reel);g.rotation.z=j*pi/6
   for(let h=-3;h<=3;h++)b(g,navy,0,.233,h*.197,.035,.154,.065)
  }
  fx.push(t=>reel.rotation.z=t*13.2)
  motor(f,-.594,1.62,1.19,.147)
 }else if(i===2){
  const center=1.435
  const drum=group(m,0,center,0)
  // Cutaway half-shell remains fixed as narrow lifting ribs indicate rotation.
  for(let x of [-1.464,1.464]){
   ring(f,navy,x,center,0,.91,.065,'x')
   for(let j of both){
    cy(f,ink,x,.56,j*.602,.177,.385,'x')
    b(f,blue,x,.267,j*.602,.373,.444,.319)
   }
  }
  for(let j=0;j<10;j++){
   const a=pi*(j+.5)/10
   b(f,alu,0,center+.896*Math.cos(a),-.896*Math.sin(a),2.89,.289,.082).rotation.x=-a
  }
  for(let j=0;j<8;j++){
   const a=j*pi/4
   b(drum,j%2?steel:blue,0,.907*Math.cos(a),.907*Math.sin(a),2.936,.075,.052).rotation.x=a
  }
  motor(f,-1.364,.58,.862,.183,'x')
  fx.push(t=>drum.rotation.x=t*3.14)
 }else if(i===3){
  frame(-1.167,2.601);frame(.095,2.601)
  b(f,blue,-.54,2.623,0,1.604,.261,2.036)
  const d=roll(m,-.682,1.677,.401,1.589,ink)
  for(let j=0;j<12;j++){
   const g=group(d);g.rotation.z=pi*j/6
   b(g,steel,0,.437,0,.097,.124,1.51)
  }
  fx.push(t=>d.rotation.z=13*t)
  cy(f,alu,.935,1.856,-.788,.499,1.03)
  cy(f,blue,.935,1.129,-.788,.499,.433,'y',.241)
  pipe(f,steel,[[-.544,2.681,-.492],[-.544,3.028,-.492],[.935,3.028,-.788],[.935,2.28,-.788]],.154)
  b(f,navy,.81,.718,1.093,.685,.087,.873).rotation.x=.304
  b(f,ink,.81,.231,1.566,.909,.435,.491,.031)
  for(let j=0;j<11;j++){
   let stem=b(m,j%2?kraft:gold,0,0,0,.292,.034,.039)
   fx.push(t=>{
    const a=clamp((t-.422-j*.011)/.32)
    stem.visible=a>0
    stem.position.set(.82+Math.sin(j)*.185,1.029-.574*a,.255+a*1.323);stem.rotation.y=Math.sin(j)*.44
   })
  }
 }else if(i===4){
  for(let j=-1;j<=1;j++){
   const x=j*1.109
   b(f,j?alu:blue,x,2.03,0,1.086,.657,2.127,.049)
   b(f,ink,x,1.488,-.976,1.081,1.421,.128)
   cy(f,steel,x,2.587,-.257,.216,.464);ring(f,ink,x,2.819,-.257,.214,.021)
   for(let k=-2;k<=2;k++)b(f,ink,x+k*.154,2.028,1.067,.062,.302,.014)
  }
  for(let j of both)b(f,navy,j*1.6,.909,.979,.129,1.788,.129)
  for(let i=0;i<7;i++){
   const s=b(m,green,0,.86,0,.066,.016,1.356)
   fx.push(t=>s.position.x=-2.08+(t*1.59+i/7)%1*4.16)
  }
 }else if(i===5){
  for(let j of both)frame(j*.989,2.618)
  b(f,blue,0,2.689,0,2.297,.386,2.166,.066)
  cy(f,steel,0,3.042,0,.27,.354)
  const head=b(m,safety,0,2,0,1.719,.18,1.331)
  const ram=cy(m,alu,0,2.3,0,.136,.617)
  fx.push(t=>{
   head.position.y=2.172-.978*smooth((t-.24)/.22)*smooth((.721-t)/.244)
   ram.position.y=(head.position.y+2.679)/2;ram.scale.y=2.679-head.position.y
  })
 }else{
  frame(0,2.162)
  b(f,ink,0,1.952,0,.346,.259,.392)
  b(f,blue,0,1.748,0,.262,.199,.317)
  const reader=b(m,green,0,1.562,0,.034,.021,.897)
  fx.push(t=>reader.position.x=.482*Math.sin(t*2*pi))
 }
 b(f,ink,1.848,.568,1.159,.081,1.087,.091)
 panel(f,1.848,1.322,1.159)
 return {note:notes[i],tick:u=>fx.forEach(fn=>fn(u))}
}
export function leafBatch(parent){
 const bale=sample(parent,'bale'),box=sample(parent,'box')
 const pieces=group(parent),flakes=group(parent)
 const label=group(parent)
 b(label,white,0,.284,.415,.44,.252,.026)
 for(let j=0;j<14;j++)b(label,ink,-.164+j*.024,.289,.433,j%3?.013:.007,.169,.012)
 batch(label)
 for(let j=0;j<49;j++){
  const x=(j%7-3)*.243,z=(Math.floor(j/7)-3)*.148
  b(pieces,j%2?kraft:'#b27a38',x,.098+.028*Math.cos(j),z,.318,.064,.126,.02).rotation.y=.677*Math.sin(j)
  b(flakes,j%3?kraft:pulp,x,.068+.023*Math.sin(j),z,.163,.04,.099).rotation.y=j*1.61
 }
 batch(pieces);batch(flakes)
 return t=>{
  const x=Math.min(15.19,Math.max(-15.19,(t-3.5)*4.6))
  parent.position.set(x,.896,0)
  bale.visible=t<1.247;pieces.visible=t>=1.247&&t<3.463
  flakes.visible=t>=3.463&&t<5.667
  flakes.scale.x=1-.342*smooth((t-5.159)/.224)
  box.visible=t>=5.667;label.visible=t>6.478
 }
}
