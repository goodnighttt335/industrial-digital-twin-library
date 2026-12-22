// Scene units and normalized time only. No controller or manufacturing instructions.
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const definitions=[
 ['LT–05','数控车床','回转运动','看卡盘上的三只卡爪。工件跟随卡盘转动，蓝色滑台带着指示尖沿轴线移动。这里只演示相对运动，不模拟切削。',
 ['床身与导轨','主轴与卡盘','刀架滑台','圆柱工件'],
 ['提供支承，导轨沿工件轴线布置。','卡爪夹持圆柱，白色标记可用来跟踪旋转。','蓝色底座带着刀架移动，尖端表示观察位置。','高亮环标记轴向观察范围。长度和直径不随演示改变。'],
 ['工件旋转','滑台向左','滑台向右','已过中点'],
 ['观察卡盘','轴向移动','返回观察位','停止转动'],[0,2,6,9,10],
 ['旋转','左移','右移','位置'],
 ['看工件的蓝色纵向标记。','滑台靠近左侧卡盘时向左移动。','返回段向右移动。','比较尖端与两道刻线之间的中线，向左超过中线才成立。']],
 ['VM–06','立式加工中心','三轴相对运动','盯住上方主轴和下方蓝色工作台。橙色圆点表示刀具在工件平面上的投影，蓝线是走过的轨迹。全程空行程示意。',
 ['床身与立柱','立式主轴','十字工作台','工件与轨迹'],
 ['立柱支持上方机头，床身支承滑台。','主轴竖直，蓝色标记跟随旋转，刀具悬在工件上方。','下层前后移动，上层左右移动。','轨迹按工件自身坐标绘制，和工作台的移动方向相反。'],
 ['主轴旋转','台面横移','台面纵移','机头上移'],
 ['机头靠近','横向观察','纵向观察','机头抬起'],[0,2,5,8,10],
 ['旋转','横向','纵向','抬起'],
 ['看竖直主轴的蓝色标记是否移动。','横向阶段，工件向左平移。','纵向阶段，工件向后平移。','最后一段机头抬高，结束时静止。']],
 ['SC–07','SCARA 装配站','水平关节机器人','观察两段水平摆臂如何配合竖直滑轴，把蓝色零件从左侧托座移到右侧定位座。刻线随手腕改变朝向。',
 ['底座与托盘','两段摆臂','竖直滑轴','装配件'],
 ['左托盘供件，右托盘接收。底座固定第一关节。','两个关节串联，第二段的支点随第一段移动。','末端上下移动，转腕使标记转过四分之一圈。','上提前留在左座，放下后留在右座。'],
 ['零件随动','摆臂移交','正在上提','右座有件'],
 null,null,['随动','横移','提升','落座'],
 ['取到零件后到释放前，它和末端同步。','横移期间两段摆臂共同转动。','取件后抬升或放下后空载抬升。','零件落座后，滑轴离开也不会带走它。']],
 ['DL–08','并联机器人分拣站','Delta 机器人','三组连杆共同约束同一个动平台。跟随橙色料块，从左侧取件到右侧放下，再看动平台空载返回。',
 ['门架与托盘','主动摆臂','平行连杆','动平台与料块'],
 ['上方门架固定三个驱动位置。两侧托盘标记起终点。','观察三个摆臂的角度怎样随动平台位置变化。','每组两根等长连杆，两端分别跟随摆臂与动平台。','吸盘与料块只在移交区间一起移动。动平台保持水平。'],
 ['料块随动','向右分拣','平台上升','右盘有件'],
 null,null,['随动','右移','上升','落盘'],
 ['竖向接触后至右盘释放，料块与平台同动。','只有带件从左往右经过上方时成立。','下探结束后的两次提升，一次带料，一次空载。','回程时料块留在右盘上。']]
]
export const cells=definitions.map(([id,title,sub,guide,parts,hints,signals,stages,times,topics,tips],i)=>({
 id,title,sub,guide,parts,hints,signals,topics,
 stages:i<2?stages:['左侧取件','带件移交','右侧放件','空载返回'],
 times:i<2?times:[0,2.5,6,8.5,10],
 questions:signals.map((s,j)=>['此刻“'+s+'”信号有效吗？',tips[j]])
}))
export function cellPose(id,t){
 const c=id-3,u=cells[c]
 t=Math.max(0,Math.min(10,t))
 const stage=Math.min(3,u.times.filter(a=>a<=t).length-1)
 const p={t,stage,label:t>=10?'本轮结束':u.stages[stage]}
 if(c===0){
  const x=.75-1.05*(ramp(t,2,6)-ramp(t,6,9))
  return {...p,x,spin:Math.min(9,t)*Math.PI*1.35,flags:[t<9,t>2&&t<6,t>6&&t<9,x<.225-1e-8]}
 }
 if(c===1){
  const x=.37-.74*ramp(t,2,5),z=.19-.38*ramp(t,5,8),h=.28*(1-ramp(t,0,2)+ramp(t,8,10))
  return {...p,x,z,h,spin:Math.min(t,8)*Math.PI*1.8,flags:[t<8,t>2&&t<5,t>5&&t<8,t>8&&t<10]}
 }
 const held=t>=1&&t<7,delivered=t>=7,lift=(c===2?.32:.225)*(1-ramp(t,0,1)+ramp(t,1,2.5)-ramp(t,6,7)+ramp(t,7,8.5))
 const progress=ramp(t,2.5,6)-ramp(t,8.5,10)
 const width=c===2?.55:.435,x=width*(2*progress-1),z=(c===2?.255:0)+.115*Math.sin(Math.PI*progress),yaw=c===2?progress*Math.PI/2:0
 const load={x:held?x:delivered?width:-width,z:held?z:c===2?.255:0,y:.685+(held?lift:0),yaw:held?yaw:delivered&&c===2?Math.PI/2:0}
 const common={...p,x,z,lift,load,yaw,flags:[held,t>2.5&&t<6,t>1&&t<2.5||t>7&&t<8.5,delivered]}
 if(c===2){
  const dz=z+.54,l=.635,elbow=Math.acos((x*x+dz*dz-2*l*l)/(2*l*l))
  const alpha=Math.atan2(dz,x)-elbow*.5
  return {...common,mid:[l*Math.cos(alpha),-.54+l*Math.sin(alpha)]}
 }
 // Each elbow lies on a circle in its radial vertical plane. Intersect the circle with the lower-arm sphere.
 const y=.937+lift,arms=[]
 for(let j=0;j<3;j++){
  const a=2*Math.PI*j/3-Math.PI/2,dx=Math.cos(a),dz=Math.sin(a)
  const top=[.38*dx,2.17,.38*dz],bottom=[x+.13*dx,y,z+.13*dz]
  const h=2.17-y,rad=x*dx+z*dz-.25,side=-x*dz+z*dx,L=.45,R=1.08
  const angle=Math.atan2(h,rad)-Math.acos((rad*rad+h*h+side*side+L*L-R*R)/(2*L*Math.hypot(rad,h)))
  const mid=[top[0]+L*dx*Math.cos(angle),top[1]-L*Math.sin(angle),top[2]+L*dz*Math.cos(angle)]
  arms.push({top,mid,bottom,dx,dz})
 }
 return {...common,arms,y}
}
const tests=[
 [[0,1,2,3,5,7,8.9,9,9.9],[1.4,2,2.2,3,5,5.9,6,7,9],[0,3,5.6,6,6.4,7.5,8.9,9,10],[.2,2.3,4,4.3,5.6,6.3,7.4,7.5,8.8]],
 [[1,3,4,6,7.9,8,8.1,9,10],[.5,1,2,2.1,3,4.7,5,6,8],[0,1.5,4,5,5.5,6,7.9,8,9],[0,3,6,7,8,8.4,9,9.9,10]],
 [[0,.8,1,2.4,4,6.9,7,8,10],[1,2,2.5,3.2,4,5.9,6,7.4,9],[.8,1,1.5,2,2.5,5,7.4,8,9.4],[.5,1.3,3,6.9,7,7.1,8,9,10]]
]
export function cellQuestion(id,k,j){
 const t=tests[Math.min(2,id-3)][k][j]
 return {t,answer:+cellPose(id,t).flags[k],options:['否','是']}
}
