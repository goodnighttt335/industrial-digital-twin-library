import {precise} from './precision.js'
// Illustrative mechanical assemblies. Coordinates in cell space, no operating parameters.
import {mesh,group,cy,b,ring,pipe,motor,panel,feet,arcShell,steel,alu,ink,navy,blue,green,white,gold,pi,smooth} from './kit.js'
import {vessel} from './detail.js'
import * as T from 'three'
const milk='#fff8e1',cream='#e6af4c',curd='#ffdfa0',whey='#d8c272',skim='#43a7af'
// An open annular disc leaves the rotor hub clear. The section is closed
// through the thickness, with a pitch larger than its vertical thickness.
const discs=new Map()
function discPack(rotor){
 const n=precise?19:11
 if(!discs.has(n)){
  const section=[[.097,.146],[.384,0],[.384,.009],[.097,.155],[.097,.146]]
  discs.set(n,new T.LatheGeometry(section.map(([r,h])=>new T.Vector2(r,h)),precise?96:48))
 }
 for(let i=0;i<n;i++)mesh(rotor,i%2?steel:alu,discs.get(n),0,.053+i*.57/(n-1),0)
 cy(rotor,ink,0,.414,0,.098,.746)
 if(precise){
  for(const h of [.183,.786])cy(rotor,steel,0,h,0,.126,.02)
  for(let i=0;i<4;i++)cy(rotor,ink,.111*Math.cos(i*Math.PI/2),.802,.111*Math.sin(i*Math.PI/2),.01,.018,'y',1,6)
 }
}
function flange(g,x,y,z,r,axis='y'){
 cy(g,steel,x,y,z,r,.052,axis)
 if(precise)ring(g,ink,x,y,z,r,.006,axis)
 for(let i=0;i<8;i++){
  const a=.83*r*Math.sin(i*pi/4),c=.83*r*Math.cos(i*pi/4)
  cy(g,ink,x+(axis==='x'?0:a),y+(axis==='x'?a:0),z+c,r*.078,.081,axis,1,6)
 }
}
function tank(g,x,z,r,h,y=.45){
 const q=group(g,x,y,z)
 vessel(q,r,h,false)
 arcShell(q,alu,0,h/2,0,r,h,1.28,4.05)
 cy(q,steel,0,0,0,r,.14,'y',.82)
 for(const k of [0,h])ring(q,navy,0,k,0,r,.034)
 for(const j of [-1,1])for(const k of [-1,1]){
  cy(g,steel,x+j*r*.55,y/2,z+k*r*.55,.041,y)
  cy(g,ink,x+j*r*.55,.034,z+k*r*.55,.09,.055)
 }
}
function volume(g,x,y,z,r,col){
 const liquid=cy(g,col,x,y,z,r,1)
 return h=>{liquid.scale.y=h;liquid.position.y=y+h/2}
}
function wheel(g,x,y,z){
 cy(g,steel,x,y+.14,z,.026,.28)
 cy(g,navy,x,y,z,.108,.15,'x')
 ring(g,'#a53526',x,y+.29,z,.131,.018)
 for(let i=0;i<3;i++)b(g,steel,x,y+.29,z,.248,.018,.016).rotation.y=i*pi/3
}
function tub(g,x,y,z,w,d,h){
 b(g,steel,x,y,z,w,.096,d,.024)
 for(const s of [-1,1]){
  b(g,alu,x,y+h/2,z+s*d*.5,w,h,.058,.02)
  b(g,alu,x+s*w/2,y+h/2,z,.063,h,d,.02)
  b(g,navy,x,y+h,z+s*d*.5,w+.1,.05,.08,.018)
 }
}
export function dairy(code,f,m){
 const index=Number(code.slice(-2)),actions=[],guides=[]
 function part(title,desc,look,offset,animated=false){
  const g=group(animated?m:f)
  g.name=title;g.userData.split=[...offset,.04*(guides.length%5)]
  g.userData.guide=[title,desc,look];guides.push(g.userData.guide)
  return g
 }
 function line(g,pts,col){
  pipe(g,steel,pts,.046)
  for(let j=1;j<pts.length;j++){
   const a=new T.Vector3(...pts[j-1]),v=new T.Vector3(...pts[j])
   if(a.distanceTo(v)<.29)continue
   const q=group(g,...a.clone().lerp(v,.5).toArray())
   q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(a).normalize())
   cy(q,col,0,0,0,.052,.125)
   const arrow=cy(q,col,0,.082,0,.05,.065,'y',1.61)
   if(index===1){
    const span=a.distanceTo(new T.Vector3(...pts[j]))*.78
    arrow.userData.live=true
    actions.push(u=>{arrow.position.y=((u*3)%1-.5)*span})
   }
   for(const k of [-1,1])cy(q,alu,0,k*.125,0,.059,.023)
  }
 }
 function controls(){
  const g=part('批次显示终端','把奶仓号、来料检测和去向记录关联到同一批次，便于追查成分差异。','屏上曲线为示意，流量读数本身不能给出乳脂或蛋白含量。',[.68,0,.47])
  panel(g,1.83,1.19,1.03)
  b(g,navy,1.83,.46,1.03,.097,.91,.094)
  b(g,ink,1.83,.05,1.03,.31,.093,.29)
 }
 if(index===1){
  const feed=part('验收乳缓冲罐','暂存已验收的来乳，缓冲上游间歇到料与后续连续分离之间的流量变化。','对照外侧标尺和剖面液位。液位变化表示库存变化，乳脂含量需另行检测。',[-.57,.12,-.23],true)
  tank(feed,-1.24,-.34,.678,1.94)
  const level=volume(feed,-1.24,.51,-.34,.646,milk)
  const inlet=part('进乳计量段','接收罐底部的乳液沿前方管路进入分离机。流量计累计本批进乳量，给后续物料核对提供基准。','白色标带沿进乳管分布。蓝色表头记录流量，红色手轮位于阀体上方。',[-.44,.12,.82])
  line(inlet,[[-1.24,.45,-.34],[-1.24,.32,-.34],[-1.24,.32,.93],[.14,.32,.93],[.14,.32,-.24],[.14,.89,-.24]],white)
  wheel(inlet,-1.02,.32,.93)
  cy(inlet,blue,-.51,.32,.93,.133,.341,'x')
  for(const x of [-.7,-.32])flange(inlet,x,.32,.93,.152,'x')
  cy(inlet,steel,-.51,.51,.93,.043,.25)
  b(inlet,blue,-.51,.693,.93,.26,.21,.175,.026)
  b(inlet,ink,-.51,.698,1.022,.201,.125,.012)
  const drive=part('分离机驱动座','电机与传动座支承并驱动分离转鼓。进乳管和出液管留在固定端。','对照转鼓下方的竖轴与侧置电机。底座和上方碟片组分开显示。',[0,0,-.83])
  feet(drive,.14,-.24,.94,.94,.39)
  b(drive,navy,.14,.5,-.24,.96,.236,.96,.057)
  cy(drive,blue,.14,.708,-.24,.324,.276)
  flange(drive,.14,.85,-.24,.351)
  motor(drive,.14,.73,-.82,.148)
  const bowl=part('碟片分离机','转鼓内的锥形碟片把乳液分成许多薄层。密度较小的脂肪球趋向轴心，脱脂乳向外侧流动。','剖开外壳可见叠放的锥形碟片。两股液体分别引出，稀奶油还有一部分会回到主流。',[0,.86,-.1],true)
  const rotor=group(bowl,.14,.91,-.24)
  cy(rotor,ink,0,.43,0,.074,1.04)
  discPack(rotor)
  for(let j=0;j<5;j++)cy(rotor,navy,.4*Math.sin(j*1.257),.4,.4*Math.cos(j*1.257),.012,.55)
  arcShell(bowl,steel,.14,1.31,-.24,.51,.793,1.27,3.89)
  flange(bowl,.14,.934,-.24,.53)
  ring(bowl,navy,.14,1.71,-.24,.51,.04)
  cy(bowl,alu,.14,1.856,-.24,.189,.263,'y',2.69)
  cy(bowl,steel,.14,2.123,-.24,.133,.308)
  const lean=part('脱脂乳主管','分离后的脱脂乳保留了大部分水相和乳蛋白，沿青色标带管进入回配汇合点。','从转鼓上方较低的出口追踪青色标带。在汇合点前，这股乳液尚未完成脂肪标准化。',[.51,.3,-.77])
  line(lean,[[.14,2.025,-.24],[.89,2.025,-.24],[.89,1.46,-.24],[1.26,1.46,-.24]],skim)
  const fat=part('稀奶油分流与回配','金色标带管输送富含乳脂的稀奶油。按目标组成回配其中一部分，多余部分通过旁路单独收集。','沿三通向下看回配阀，向后看富脂分流。这里分出的是稀奶油，后续切凝时排出的才是乳清。',[.12,1.08,.51])
  line(fat,[[.14,2.23,-.24],[.14,2.53,-.24],[1.26,2.53,-.24],[1.26,1.46,-.24]],cream)
  line(fat,[[1.26,2.53,-.24],[1.26,2.53,-1.21],[1.26,2.15,-1.21]],cream)
  cy(fat,blue,1.26,2.011,-.24,.091,.21)
  cy(fat,steel,1.26,2.011,-.108,.043,.22,'z')
  cy(fat,navy,1.26,2.011,.039,.11,.16,'z')
  cy(fat,steel,1.26,1.992,-1.21,.155,.325)
  ring(fat,navy,1.26,2.126,-1.21,.151,.025)
  line(fat,[[1.26,1.835,-1.21],[1.26,1.68,-1.21],[1.96,1.68,-1.21]],cream)
  flange(fat,1.96,1.68,-1.21,.092,'x')
  const out=part('标准乳接收罐','回配液和脱脂乳汇合后进入接收罐。干酪用乳需要结合蛋白检测结果核对脂肪与蛋白的比例。','看两条不同颜色的管线在罐顶前汇合。罐内浅色液体将交给下一站干酪槽。',[.78,.23,.16],true)
  tank(out,1.36,-.24,.437,1.03,.33)
  line(out,[[1.26,1.46,-.24],[1.36,1.46,-.24],[1.36,1.32,-.24]],milk)
  const fill=volume(out,1.36,.385,-.24,.41,milk)
  const sample=part('留样瓶架','按批次保留有标识的样品，方便复核来乳、标准乳和分流的成分差异。','三个瓶盖颜色分别对应进乳、标准乳和稀奶油。瓶架位于管路之外。',[.27,.2,.92])
  b(sample,steel,.91,.381,1.036,.839,.048,.381,.018)
  for(const x of [.61,1.21])b(sample,navy,x,.19,1.036,.053,.38,.25)
  for(let i=0;i<3;i++){
   const x=.665+i*.24
   cy(sample,i===2?cream:milk,x,.551,1.036,.082,.298)
   cy(sample,alu,x,.724,1.036,.055,.065,'y',1.45)
   cy(sample,[ink,green,cream][i],x,.772,1.036,.066,.048)
  }
  controls()
  actions.push(u=>{level(1.58-.72*u);fill(.14+.67*u);rotor.rotation.y=15*u})
 }

 if(index===2){
  const shell=part('干酪槽与夹套','接收标准化后的乳液。槽壁外的夹套提供独立换热空间，物料留在内槽。','观察内槽与外层钢壁的间隔，侧面接口属于夹套回路。',[-.65,0,-.3])
  tank(shell,0,0,1.07,1.49)
  arcShell(shell,steel,0,1.06,0,1.14,1.08,1.48,3.51)
  for(const y of [.66,1.45])flange(shell,-1.19,y,0,.122,'x')
  const head=part('上部驱动桥','横梁支承驱动电机，传动轴沿槽体中心线向下连接搅拌桨。','观察电机、减速座与竖轴的同轴关系。',[0,1.02,-.26])
  b(head,blue,0,2.04,0,2.39,.146,.354,.03)
  motor(head,0,2.488,0,.205,'y')
  cy(head,steel,0,2.174,0,.191,.14)
  const stir=part('搅拌轴与桨叶','桨叶在液态阶段使来料分布均匀，形成连续凝块后不再展示搅动。','看桨叶扫过的范围。动画从转动过渡到静止，随后下一站用切割框分割凝块。',[.95,.61,.19],true)
  const shaft=group(stir)
  cy(shaft,steel,0,1.41,0,.062,1.38)
  for(const h of [.85,1.25])b(shaft,alu,0,h,0,1.63,.169,.055,.018).rotation.x=.3
  const load=part('乳液与凝块','槽内物料从可流动的乳液变为能保持形状的凝块，乳清仍包在凝块内。','浅黄色仅用来区分物料状态。凝块还没有排液，不能直接计为成品干酪。',[0,.1,1.26],true)
  const liq=cy(load,milk,0,1.012,0,1.025,1.009)
  const block=cy(load,curd,0,1.012,0,1.025,1.009)
  const feed=part('进乳接管','来自标准化单元的乳液由槽顶接管进入容器。','沿白色标带找到槽内出口，侧壁夹套与进乳口相互独立。',[-1,.56,0])
  line(feed,[[-1.96,.11,-.57],[-1.96,2.33,-.57],[-.63,2.33,-.57],[-.63,1.83,-.57]],white)
  actions.push(u=>{shaft.rotation.y=9*Math.min(u,.48);block.visible=u>=.58;liq.visible=!block.visible})
 }
 if(index===3){
  const tray=part('排液槽','槽体接住切开凝块后析出的乳清，并将液相送往出液口。','网板上方保留凝乳粒，网板下方对应乳清收集空间。',[0,0,-.66])
  feet(tray,0,0,3.15,1.59,.51);tub(tray,0,.51,0,3.15,1.59,.34)
  const grid=part('筛条与托框','筛条之间的缝隙允许乳清通过，同时承托凝乳粒。','细小凝乳可能随乳清离开，排液中的固形物夹带值得单独核对。',[-.58,.26,.62])
  for(let j=-15;j<=15;j++)b(grid,alu,j*.092,.877,0,.062,.06,1.53)
  for(const j of [-1,1])b(grid,navy,0,.84,j*.63,2.94,.082,.09)
  const harp=part('凝乳切割框','框内细线将整块凝乳分割成小粒，增加可排出乳清的表面积。','对照切割线和颗粒边界。模型合并展示了多个切割方向。',[.27,.95,-.42],true)
  const tool=group(harp)
  for(const j of [-1,1]){
   b(tool,steel,0,0,j*.706,2.86,.092,.08)
   b(tool,steel,j*1.39,0,0,.08,.092,1.406)
   b(tool,navy,j*.68,.341,0,.049,.682,.046)
  }
  b(tool,blue,0,.689,0,1.51,.084,.142)
  for(let j=-3;j<=3;j++)b(tool,steel,j*.34,0,0,.012,.018,1.37)
  for(let j=-1;j<=1;j++)b(tool,steel,0,0,j*.34,2.75,.017,.013)
  const mass=part('凝乳粒','凝块经分割后形成可以相互分离的颗粒，颗粒将交给下一站装模。','看颗粒之间逐渐出现的空隙，液相从这些间隙向下排走。',[.48,.59,.22],true)
  const bits=[]
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)bits.push(b(mass,curd,(i-3.5)*.34,1.09,(j-1.5)*.34,.339,.365,.339,.016))
  const outlet=part('乳清收集管','筛下液由底部支管进入接收槽。这股乳清是独立副产物流，不能与第一站的稀奶油合并统计。','顺着淡黄色标带追踪到前侧收集槽，观察排液时液面上升。',[.69,.06,.69],true)
  line(outlet,[[.98,.52,0],[.98,.41,0],[.98,.41,1.23],[.98,.345,1.23]],whey)
  tub(outlet,.98,.055,1.25,1.04,.49,.215)
  const liquid=b(outlet,whey,.98,.21,1.25,.96,.044,.432)
  actions.push(u=>{tool.position.y=1.91-.98*Math.sin(pi*u);const a=smooth((u-.4)/.45);for(const bit of bits){bit.scale.setScalar(1-a*.19);bit.position.y=1.09-.034*a}liquid.position.y=.113+.119*a})
 }
 if(index===4){
  const gantry=part('压制机架','立柱将上横梁和底座连成承力框架，承受压头与模具之间的反力。','沿横梁、立柱和底座观察受力路径，模具位于两根立柱之间。',[-.44,0,-.93])
  for(const x of [-1.24,1.24]){
   b(gantry,navy,x,1.31,0,.217,2.62,.435,.025)
   b(gantry,ink,x,.11,0,.54,.22,.855,.035)
   b(gantry,alu,x,1.34,.23,.08,2.19,.04)
  }
  for(const y of [.347,2.66])b(gantry,blue,0,y,0,2.931,.22,.76,.03)
  const ram=part('执行缸与压盘','执行缸带动压盘向下运动，将载荷分布到模内凝乳颗粒上。','盘面沿模具中心线移动。复位时压盘回升，酪坯保留在模内。',[.2,.87,0],true)
  cy(ram,steel,0,2.699,0,.268,.702)
  for(const y of [2.367,3.06])flange(ram,0,y,0,.32)
  const pad=group(ram)
  cy(pad,steel,0,0,0,.716,.089);cy(pad,navy,0,.084,0,.283,.084)
  const piston=cy(ram,alu,0,2,0,.114,.52)
  const die=part('排乳清模具','模壁约束酪坯外形，孔隙为压出的乳清提供通路。','从前方剖口看压盘与模壁的间隙。外壁深色圆点标出排液孔位置。',[-1.01,.38,.43])
  arcShell(die,alu,0,1.07,0,.763,1,1.28,4.12)
  for(const y of [.59,1.54])ring(die,steel,0,y,0,.764,.036)
  for(let j=0;j<22;j++)for(let k=0;k<6;k++){
   const a=1.34+j*.187
   cy(die,ink,.763*Math.sin(a),.701+k*.14,.763*Math.cos(a),.021,.007,'z',1,10).rotation.y=a
  }
  const cake=part('成形酪坯','凝乳颗粒在模内逐渐压紧，颗粒间的乳清继续排出，形成能保持轮廓的酪坯。','对比压盘下降前后的坯体高度，酪坯随后交给盐渍成熟工段。',[.94,.18,.59],true)
  const fill=volume(cake,0,.589,0,.713,curd)
  const drain=part('承液盘与排液口','承液盘汇集模具排出的乳清。这部分也要纳入乳清去向记录。','承液盘在模具下方，浅黄色标带对应侧向排液路径。',[0,.1,1.18])
  cy(drain,steel,0,.496,0,.97,.117);ring(drain,navy,0,.56,0,.96,.034)
  line(drain,[[.64,.51,.62],[.64,.51,1.21],[1.64,.51,1.21],[1.64,.22,1.21]],whey)
  actions.push(u=>{const a=smooth((u-.25)/.47);fill(.86-.38*a);pad.position.y=1.493+.54*(1-smooth(u/.25))-.38*a+.82*smooth((u-.75)/.25);piston.scale.y=2.37-pad.position.y;piston.position.y=2.37-piston.scale.y/2})
 }
 if(index===5){
  const bath=part('盐水槽','本例选用浸盐路线。盐水与成形酪坯表面接触，盐分进入酪坯，同时发生水分交换。','左侧槽与右侧成熟架代表前后两个工段，画面把时间和场地距离压缩了。',[-.75,0,-.45])
  feet(bath,-1.16,0,1.56,1.76,.42);tub(bath,-1.16,.42,0,1.52,1.74,.68)
  b(bath,'#87bebb',-1.16,.93,0,1.448,.028,1.658)
  const lift=part('浸盐托篮','托篮支承酪坯并允许盐水从间隙流出，出槽时把多余液体留在槽内。','观察两侧提框和底部间隔排列的托条。',[-.45,1.1,.63],true)
  const basket=group(lift)
  for(let j=-6;j<=6;j++)b(basket,steel,-1.16,0,j*.115,1.263,.043,.05)
  for(const x of [-1.78,-.54])pipe(basket,steel,[[x,0,-.71],[x,.61,-.71],[x,.61,.71],[x,0,.71],[x,0,-.71]],.027)
  cy(basket,curd,-1.16,.162,0,.504,.28)
  const rack=part('成熟架','分层货架支承各批酪坯，层间空隙给观察、翻面和空气流动留出空间。','按层位核对批号和入库日期。货架位置本身不能说明成熟程度。',[.72,.26,-.54])
  for(const x of [.15,1.86])for(const z of [-.79,.79]){
   b(rack,steel,x,1.41,z,.084,2.82,.084,.014)
   cy(rack,ink,x,.049,z,.103,.073)
  }
  for(let j=0;j<4;j++){
   const y=.36+j*.681
   for(let k=-4;k<=4;k++)b(rack,alu,1,y,.172*k,1.77,.054,.089)
   for(const z of [-.779,.779])b(rack,navy,1,y,z,1.8,.092,.089)
   b(rack,white,.49,y,.835,.399,.104,.014)
  }
  const wheels=part('分批成熟的干酪','成熟期间干酪的质地和风味发生变化，部分水分散失。比较产量时要对齐批次和称量阶段。','颜色差异只帮助辨认各层批次，不能用它判定成熟度。',[.67,.17,1.22])
  for(let j=0;j<4;j++)for(const x of [.595,1.405])for(const z of [-.38,.38]){
   const y=.574+j*.681
   cy(wheels,[curd,'#e9bd71','#daac5f','#e5b76a'][j],x,y,z,.341,.368)
   ring(wheels,cream,x,y+.171,z,.328,.014)
  }
  actions.push(u=>basket.position.y=1.37-.704*Math.sin(pi*u))
 }
 return {guides,note:guides[0][1],display:true,tick:u=>actions.forEach(fn=>fn(u))}
}
