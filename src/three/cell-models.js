import * as T from 'three'
export function cellModel(id,ctx){
 const {parts,box,tube,group,shade,feet,white,blue,orange,ink,al,grey,rubber}=ctx
 const [base,arm,sens,load]=parts
 const aqua='#01a89c',yellow='#ffbd37',dark='#1f364d',silver='#c3d3df'
 const v=new T.Vector3(),up=new T.Vector3(0,1,0)
 function segment(obj,a,b){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  obj.scale.y=Math.max(v.length(),.00001)
  obj.quaternion.setFromUnitVectors(up,v.normalize())
  obj.position.set(...a).lerp(new T.Vector3(...b),.5)
 }
 function panel(x,y,z){
  box(base,ink,x,y,z,.286,.514,.135,.026)
  box(base,grey,x,y,z+.071,.256,.478,.008)
  box(base,'#0c1f34',x,y+.113,z+.08,.221,.168,.018,.012)
  for(let i=0;i<4;i++)box(base,i===1?aqua:'#85beef',x-.032,y+.156-i*.026,z+.091,.106+i*.009,.009,.003)
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)box(base,(i===3)?blue:white,x+.032*i,y-.012-j*.032,z+.085,.024,.022,.007)
  for(let i=-1;i<=1;i++)tube(base,[aqua,yellow,'#dd3f23'][i+1],x+i*.076,y-.159,z+.096,.023,.026,'z')
 }
 function bed(w,d,h){
  shade(base,0,0,w*1.56,d*1.8)
  for(const i of [-1,1])for(const j of [-1,1]){
   tube(base,ink,i*(w/2-.145),.036,j*(d/2-.12),.078,.065)
   tube(base,al,i*(w/2-.145),.087,j*(d/2-.12),.028,.071)
  }
  box(base,dark,0,.157,0,w-.112,.12,d-.05,.023)
  box(base,white,0,(h+.17)/2,0,w,h-.17,d,.031)
  box(base,blue,0,h-.1,d/2,.99*w,.062,.006)
  box(base,ink,0,h-.014,0,w+.02,.055,d+.025,.009)
  for(let i=0;i<3;i++){
   box(base,silver,(i-1)*w/3,(h+.06)/2,d/2+.001,w/3-.04,h-.352,.012,.006)
   box(base,ink,(i-1)*w/3,h-.21,d/2+.014,.135,.027,.013,.004)
   for(let j=-2;j<=2;j++)box(base,grey,(i-1)*w/3+j*.034,h-.288,d/2+.012,.015,.052,.008)
  }
 }
 if(id===3){
  bed(3.54,1.42,.701)
  box(base,grey,0,1.21,-.63,3.47,1.05,.103,.018)
  box(base,white,0,1.809,-.568,3.52,.18,.246,.025)
  box(base,blue,0,1.768,-.44,3.41,.029,.014)
  for(let j=-1;j<2;j++)box(base,al,.18,1.295+j*.11,-.572,2.39,.012,.007)
  for(let j=0;j<24;j++)box(base,grey,-.98+j*.1,.828,.514,.004,j%5?.02:.042,.006)
  for(let j=0;j<12;j++)tube(base,grey,-1.675+j*.053,1.654,.565,.012,.013,'z')
  box(base,white,-1.38,1.26,-.04,.733,1.16,1.204,.055)
  box(base,blue,-1.38,1.32,.573,.714,.424,.028,.011)
  for(let i=-3;i<4;i++)box(base,ink,-1.38+.066*i,.94,.57,.026,.153,.014)
  box(base,white,1.586,1.27,0,.334,1.169,1.312,.03)
  panel(1.586,1.375,.696)
  for(let j of [-1,1]){
   box(base,grey,.174,.758,.33+j*.142,2.436,.092,.112)
   box(base,al,.174,.828,.33+j*.142,2.436,.058,.083)
  }
  tube(base,ink,-1.003,1.347,0,.338,.126,'x')
  arm.position.set(-.873,1.347,0)
  tube(arm,al,0,0,0,.305,.17,'x')
  tube(arm,ink,.088,0,0,.245,.013,'x')
  for(let i=0;i<3;i++){
   const jaw=group(arm)
   jaw.rotation.x=i*2*Math.PI/3
   box(jaw,grey,.132,.241,0,.134,.133,.095,.007)
   box(jaw,silver,.175,.212,0,.068,.081,.094,.008)
   tube(jaw,ink,.211,.232,0,.019,.012,'x')
   box(jaw,i===0?white:blue,.028,.305,0,.062,.009,.06)
  }
  load.position.set(.12,1.347,0)
  tube(load,silver,0,0,0,.17,1.748,'x')
  tube(load,grey,.876,0,0,.137,.005,'x')
  box(load,blue,.08,.17,0,1.568,.005,.03)
  for(let x of [-.42,.105,.63])tube(load,x===.105?blue:orange,x,0,0,.172,.013,'x')
  box(sens,blue,.1,.902,.329,.534,.115,.556,.015)
  box(sens,ink,.1,1.011,.403,.413,.125,.357,.018)
  box(sens,white,.1,1.123,.434,.389,.116,.306,.012)
  tube(sens,grey,.106,1.222,.445,.183,.158)
  for(let j=0;j<8;j++)tube(sens,ink,.106+.129*Math.sin(j*.7854),1.305,.445+.129*Math.cos(j*.7854),.018,.019)
  box(sens,dark,.02,1.344,.379,.079,.08,.307,.008)
  box(sens,orange,0,1.347,.212,.06,.051,.047,.005)
  return (p,e)=>{
   arm.rotation.x=load.rotation.x=-p.spin
   arm.position.x=-.873+.31*e
   sens.position.set(p.x,.178*e,.657*e)
   load.position.set(.12+.45*e,1.347+.714*e,0)
  }
 }
 if(id===4){
  bed(2.78,1.82,.645)
  box(base,white,0,1.612,-.698,1.045,2.04,.392,.059)
  box(base,blue,0,1.652,-.484,.688,1.61,.066)
  for(let s of [-1,1]){
   box(base,al,s*.383,1.674,-.453,.058,1.69,.077)
   box(base,white,s*1.291,1.162,-.252,.167,1.101,1.232,.025)
   box(base,white,s*.838,1.136,-.805,.794,1,.126)
   box(base,blue,s*1.292,1.529,.364,.164,.078,.027)
  }
  box(base,grey,1.322,1.381,.463,.115,.13,.193);panel(1.34,1.491,.615)
  const head=group(arm),spindle=group(head,0,-.36,0)
  box(head,white,0,0,-.126,.898,.527,.707,.041)
  box(head,blue,0,-.033,.227,.87,.191,.02)
  for(let i=-3;i<=3;i++)box(head,ink,i*.055,.159,.232,.022,.082,.01)
  box(head,grey,0,.311,-.045,.453,.137,.423,.014)
  tube(spindle,ink,0,.026,0,.197,.164)
  tube(spindle,silver,0,-.094,0,.121,.091)
  tube(spindle,grey,0,-.172,0,.046,.093)
  box(spindle,blue,0,-.094,.12,.031,.08,.009)
  for(let i of [-1,1])box(base,al,.419*i,.715,0,.084,.117,1.29)
  for(let s of [-1,1]){
   for(let j=0;j<8;j++)box(base,grey,s*1.376,.803+j*.043,-.25,.008,.015,.581)
   for(let j=0;j<3;j++)box(base,al,s*.95,.795+j*.113,-.733,.576,.024,.022)
  }
  for(let j=0;j<16;j++)box(base,grey,0,1.042+.079*j,-.448,.653,.018,.018)
  const deck=group(sens)
  box(sens,ink,0,.819,0,1.163,.138,.757,.02)
  box(deck,blue,0,.922,0,1.598,.118,.807,.016)
  for(let j=-3;j<=3;j++)box(deck,al,0,.996,.113*j,1.58,.039,.098)
  box(load,grey,0,1.062,0,1.002,.094,.608,.01)
  box(load,silver,0,1.116,0,.928,.022,.546)
  for(let i of [-1,1])for(let j of [-1,1])tube(load,ink,i*.431,1.132,j*.237,.024,.017)
  const xTrace=box(load,blue,0,1.134,-.19,1,.011,.024),zTrace=box(load,blue,.37,1.134,0,.024,.011,1)
  const marker=tube(load,orange,0,1.144,0,.038,.015)
  return (p,e)=>{
   head.position.y=1.787+p.h+.363*e;arm.position.x=-.63*e
   spindle.rotation.y=p.spin
   sens.position.z=p.z+.58*e;deck.position.x=p.x
   load.position.set(p.x,.473*e,p.z+.58*e)
   xTrace.scale.x=Math.max(.0001,.37-p.x);xTrace.position.x=(-.37-p.x)/2
   zTrace.scale.z=Math.max(.0001,.19-p.z);zTrace.position.z=(-.19-p.z)/2
   marker.position.set(-p.x,1.144,-p.z)
  }
 }
 const sc=id===5,width=sc?.55:.435,z=sc?.255:0
 bed(sc?1.97:2.16,sc?1.658:1.855,.589)
 for(let sign of [-1,1]){
  tube(base,dark,width*sign,.626,z,.25,.046)
  tube(base,sign===1?aqua:blue,width*sign,.661,z,.232,.028)
  tube(base,silver,width*sign,.679,z,.173,.012)
  for(let j=0;j<8;j++)tube(base,white,width*sign+.204*Math.cos(j*Math.PI/4),.677,z+.204*Math.sin(j*Math.PI/4),.011,.005)
 }
 for(const side of [-1,1]){
  for(let k=-3;k<=3;k++){
   tube(base,al,side*.864,.606,k*.182,.019,.012)
   tube(base,ink,side*.864,.613,k*.182,.01,.004)
  }
  const tag=group(base,.514*side,.612,.613)
  box(tag,white,0,0,0,.286,.018,.078,.006)
  box(tag,side===1?aqua:blue,-.087,.01,0,.073,.005,.054)
  for(let j=0;j<6;j++)box(tag,ink,-.025+.025*j,.011,0,.009,.006,.044)
 }
 const puck=group(load)
 tube(puck,sc?blue:orange,0,.062,0,.143,.122)
 tube(puck,ink,0,.039,0,.145,.017)
 tube(puck,sc?blue:orange,0,.124,0,.149,.009)
 box(puck,white,.097,.131,0,.081,.006,.024)
 const tip=group(sc?sens:load)
 tube(tip,grey,0,.087,0,.031,.096)
 tube(tip,ink,0,.029,0,.066,.04)
 tube(tip,aqua,0,.006,0,.075,.012)
 let joints=[],bars=[],axle
 if(sc){
  tube(base,blue,0,.677,-.54,.24,.138)
  tube(base,white,0,1.098,-.54,.17,.745)
  tube(base,grey,0,1.463,-.54,.178,.079)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   tube(base,al,Math.sin(a)*.207,.753,-.54+.207*Math.cos(a),.014,.018)
  }
  for(let j of [-1,1]){
   tube(base,grey,.17*j,1.093,-.54,.024,.649)
   box(base,blue,.168*j,1.038,-.54,.02,.218,.087,.006)
  }
  tube(base,ink,0,.807,-.54,.174,.057)
  tube(base,grey,0,.861,-.54,.173,.021)
  for(let j=0;j<2;j++){
   const g=group(arm)
   box(g,white,.3175,0,0,.636,.179,.217,.035)
   box(g,blue,.3175,-.016,.109,.435,.052,.009)
   tube(g,white,0,0,0,.147,.179);tube(g,white,.635,0,0,.12,.179)
   tube(g,ink,0,-.102,0,.136,.023)
   tube(g,blue,0,.111,0,.112,.051)
   for(let s of [-1,1]){
    box(g,blue,.303,-.01,.11*s,.427,.049,.007)
    for(let j=0;j<5;j++)box(g,grey,.406+.022*j,.047,.11*s,.01,.034,.006)
   }
   for(let j=0;j<6;j++)tube(g,al,.081*Math.sin(j*Math.PI/3),.139,.081*Math.cos(j*Math.PI/3),.009,.009)
   joints.push(g)
  }
  tube(joints[1],grey,.635,0,0,.091,.297)
  axle=group(sens)
  tube(axle,al,0,.68,0,.035,1.121)
  tube(axle,ink,0,1.211,0,.05,.078)
  tube(axle,blue,0,.135,0,.069,.039)
  box(axle,white,.052,.135,0,.035,.033,.019)
 }else{
  for(let i of [-1,1])for(let j of [-1,1]){
   box(base,al,i*.988,1.487,j*.847,.091,1.792,.091)
   box(base,grey,i*.988,1.488,j*.847+.047,.02,1.722,.005)
   box(base,ink,i*.988,.678,j*.847,.13,.119,.13)
  }
  for(let i of [-1,1]){
   box(base,white,i*.988,2.413,0,.127,.134,1.801,.018)
   box(base,white,0,2.413,i*.847,1.97,.134,.127,.018)
   box(base,blue,0,2.412,i*.914,1.913,.055,.007)
   box(base,grey,i*.232,2.427,0,.083,.092,1.63)
  }
  tube(base,grey,0,2.323,0,.407,.128)
  tube(base,white,0,2.228,0,.437,.121)
  tube(base,blue,0,2.152,0,.29,.052)
  for(const i of [-1,1])for(const j of [-1,1]){
   box(base,grey,i*.988,2.298,j*.846,.122,.115,.128,.008)
   tube(base,al,i*.988,2.298,j*.916,.027,.013,'z')
   box(base,blue,i*.989,.779,j*.847,.11,.092,.111)
  }
  for(let j=0;j<3;j++){
   const body=box(arm,blue,0,0,0,.103,1,.096)
   const a=tube(arm,grey,0,0,0,.081,.193,'z')
   const b=tube(arm,orange,0,0,0,.045,.191,'z')
   a.rotation.y=b.rotation.y=-j*2*Math.PI/3+Math.PI/2
   bars.push({body,a,b,rods:[-1,1].map(()=>tube(sens,dark,0,0,0,.016,1))})
  }
  tube(tip,blue,0,.125,0,.173,.067)
  tube(tip,white,0,.16,0,.147,.016)
 }
 return (p,e)=>{
  puck.position.set(p.load.x-.54*e,p.load.y+.23*e,p.load.z+.55*e)
  puck.rotation.y=-p.load.yaw
  tip.position.set(p.x,.814+p.lift,p.z+.71*e)
  if(sc){
   arm.position.y=.37*e
   joints[0].position.set(0,1.619,-.54)
   joints[1].position.set(p.mid[0],1.855,p.mid[1])
   joints[0].rotation.y=-Math.atan2(p.mid[1]+.54,p.mid[0])
   joints[1].rotation.y=-Math.atan2(p.z-p.mid[1],p.x-p.mid[0])
   axle.position.copy(tip.position);axle.rotation.y=tip.rotation.y=-p.yaw
  }else{
   arm.position.y=.435*e;sens.position.z=.378*e
   p.arms.forEach(({top,mid,bottom,dx,dz},j)=>{
    const {body,a,b,rods}=bars[j]
    segment(body,top,mid);a.position.set(...top);b.position.set(...mid)
    rods.forEach((obj,i)=>{
     const d=i?.056:-.056
     const offset=v=>[v[0]-dz*d,v[1],v[2]+dx*d]
     segment(obj,offset(mid),offset(bottom))
    })
   })
  }
 }
}
