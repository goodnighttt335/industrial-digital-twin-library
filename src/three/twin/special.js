import {housing,impeller,transmission,register} from './meter.js'
import {precise} from './precision.js'
import * as T from 'three'
import {mesh,group,b,cy,ring,pi,rod,pipe,roll,motor,panel,feet,belt,rail,ink,navy,blue,white,steel,alu,dark,safety,gold,green,kraft,pulp,wet,water,smooth,clamp} from './kit.js'
import {bolt,flange,joint,gantry} from './detail.js'
import {sample} from './materials.js'
const S=[-1,1],copper='#b97449',red='#a9432b'
const stencilGlass=new T.MeshStandardMaterial({transparent:true,opacity:.48,depthWrite:false,metalness:.87,roughness:.29})
const ovenGlass=new T.MeshStandardMaterial({color:'#789897',roughness:.266,transparent:true,opacity:.249,depthWrite:false})
const sprayMist=new T.MeshBasicMaterial({color:'#c5b081',transparent:true,opacity:.26})
const vatGlass=new T.MeshStandardMaterial({color:0xb2d4ee,transparent:true,opacity:.19,depthWrite:false})
export function dedicated(id,f,m,input,output,stackMotion){
 if(!id)return
 const anim=[],on=fn=>anim.push(fn)
 const match=(...ids)=>ids.includes(id)
 function bench(w=3.98,d=1.87,y=.84){
  const assembly=group(f);assembly.userData.mechanism='bench'
  feet(assembly,0,0,w,d,y-.114)
  b(assembly,steel,0,y-.035,0,w,.07,d,.016)
  for(const s of S){
   b(assembly,navy,0,y-.19,s*(d/2-.1),w-.24,.209,.108)
   for(let j=-4;j<=4;j++)bolt(assembly,j*(w-.5)/8,y-.189,s*(d/2-.037))
   b(assembly,ink,s*(w/2-.1),.334,0,.092,.102,d-.178)
  }
 }
 function consoleAt(x=1.723,z=1.188,h=1.367){
  const assembly=group(f);assembly.userData.mechanism='panel'
  b(assembly,ink,x,h/2-.16,z,.095,h-.32,.095);b(assembly,navy,x,.046,z,.329,.092,.303,.015)
  panel(assembly,x,h,z)
 }
 function face(x,y,z,r=.176){
  cy(f,steel,x,y,z,r,.129,'z')
  cy(f,white,x,y,z+.069,r*.918,.013,'z')
  ring(f,ink,x,y,z+.082,r*.94,.011,'z')
  for(let j=-12;j<=12;j++){
   const a=j*.194
   b(f,ink,x+Math.sin(a)*r*.76,y+Math.cos(a)*r*.76,z+.08,.006,r*(j%3?.092:.209),.006).rotation.z=-a
  }
  const hand=group(m,x,y,z+.094)
  b(hand,red,0,.296*r,0,.012,.916*r,.009)
  cy(hand,ink,0,0,0,.018,.022,'z')
  on((u,a)=>hand.rotation.z=2.17-a*3.23)
 }
 function valve(x,y,z){
  const assembly=group(f);assembly.userData.mechanism='valve'
  cy(assembly,navy,x,y,z,.132,.183,'x',1,8)
  for(const s of S)flange(assembly,x+s*.146,y,z,.143,'x')
  cy(assembly,steel,x,y+.139,z,.038,.242)
  ring(assembly,red,x,y+.269,z,.154,.018)
  for(let i=0;i<3;i++)b(assembly,red,x,y+.269,z,.296,.016,.018).rotation.y=i*pi/3
 }
 function shaft(x,y,z,l,r=.053){
  cy(f,steel,x,y,z,r,l,'x')
  for(const s of S){
   const xx=x+s*(l*.5-.109)
   b(f,navy,xx,(y+.84)/2,z,.143,y-.84,.27,.022)
   cy(f,blue,xx,y,z,r*1.91,.173,'x')
   b(f,ink,xx,.881,z,.207,.082,.415)
   for(const j of S)bolt(f,xx,.929,z+j*.166,.019,'y')
  }
 }
 function mark(x,y,z,w,dir=1){
  const dot=cy(m,green,x,y,z,.081,.131,'x')
  on((u,a)=>{dot.position.x=x+dir*w*((u*3)%1);dot.visible=a>.08})
 }
 function feedRack(x,y,z,n,l=.54){
  const assembly=group(f);assembly.userData.mechanism='feedRack'
  for(let s of S){
   b(assembly,blue,x+s*.363,(y+.84)/2,z,.079,y-.84,.094)
   b(assembly,ink,x+s*.363,y,z,.119,.118,l+.28)
  }
  for(let i=0;i<n;i++)cy(assembly,steel,x+(i/(n-1)-.5)*.697,y,z,.03,l,'z')
 }
 if(id==='16c-01'){
  motor(f,-1.84,.612,-.774,.193,'y')
  pipe(f,alu,[[-1.841,.786,-.774],[-1.841,3.556,-.774],[.827,3.556,-.774],[.827,3.356,-.774]],.098)
  for(let j of [-.999,.25])flange(f,j,3.556,-.774,.135,'x')
 }
 if(id==='16d-05'){
  feedRack(-.841,1.224,.011,6)
  face(-.967,1.613,-.424,.208);cy(f,steel,-.967,1.259,-.431,.045,.813)
 }
 if(id==='27a-05'){
  for(let s of S)b(f,navy,1.456,1.013,s*.852,.078,2.041,.066)
  b(f,blue,1.456,2.031,0,.281,.112,1.753)
  cy(f,ink,1.456,1.912,0,.084,.19)
 }
 if(id==='28a-01'||id==='28a-04'){
  for(let i=-2;i<=2;i++){
   const x=.556*i
   cy(f,steel,x,2.819,-.461,.024,.733)
   ring(f,ink,x,3.208,-.461,.067,.016,'z')
   rod(f,white,[x,3.143,-.46],[x*.361,2.454,.154],.009)
  }
  b(f,blue,0,3.308,-.461,2.576,.062,.077)
 }
 if(id==='17b-02'){
  const bath=group(f,-1.542,1.311,0)
  b(bath,navy,0,0,0,.856,.229,1.391)
  b(bath,pulp,0,.119,0,.792,.019,1.299)
  for(let j=-8;j<=8;j++)rod(f,white,[-1.951,1.624,j*.057],[1.953,1.624,j*.057],.013)
 }
 if(id==='24a-02'){
  for(let j=-4;j<=4;j++){
   cy(f,ink,0,1.669,.108*j,.033,3.778,'x')
   cy(f,steel,-.614,1.797,j*.108,.026,.258)
  }
  b(f,blue,-.614,1.989,0,.214,.168,1.137)
  for(let s of S)b(f,steel,-.613,1.461,s*.635,.049,1.217,.087)
 }
 if(id==='21b-03'){
  reel(-1.44,1.254,0,.319,1.002,wet)
  for(let j of S)b(f,navy,-1.406,1.019,j*.661,.514,.324,.151)
 }
 if(id==='24b-02'){
  for(let j of S){
   const fabric=sample(f,'shell')
   fabric.visible=j<0;fabric.scale.setScalar(.394);fabric.position.set(j*1.404,.912,.591)
  }
  b(f,steel,0,.361,.111,.696,.09,.421).rotation.x=-.271
  rod(f,navy,[0,.111,-.61],[0,.358,.11],.037)
 }
 if(id==='18b-03'){
  casing(-1.451,1.333,-.286,.808,.987,1.132)
  pipe(f,ink,[[-1.441,1.81,-.336],[-1.441,2.721,-.336],[0,2.721,-.336],[0,2.309,-.336]],.029)
  face(-1.466,1.589,.348,.138)
 }
 if(id==='19b-01'||id==='24b-01'){
  reel(-1.363,1.525,0,.314,1.211,id==='19b-01'?wet:blue)
  b(f,id==='19b-01'?wet:blue,-1.142,1.223,0,.742,.025,1.172).rotation.z=-.753
 }
 if(id==='19a-02'){
  rotor(-1.292,1.114,-.031,.139,1.056,steel,1)
  rotor(-1.292,1.417,-.031,.147,1.056,navy,-1)
  b(f,steel,-1.601,1.261,-.026,.598,.031,1.117)
 }
 if(id==='19a-03'){
  bench();consoleAt()
  casing(-.962,1.426,-.447,1.062,1.143,.723)
  b(f,blue,-.107,1.991,-.442,1.794,.218,.361)
  cy(f,ink,.58,1.933,-.307,.132,.477)
  cy(f,navy,.58,1.037,0,.282,.384)
  const last=sample(m,'upper');last.position.set(.541,1.271,0)
  for(let i=0;i<10;i++){
   const a=i*pi/5
   const finger=group(m);finger.rotation.y=a
   cy(finger,steel,0,1.183,0,.061,.584)
   b(finger,ink,0,1.513,0,.154,.103,.17,.016)
   on((u,t)=>finger.position.set(.541+(.847-.196*t)*Math.sin(a),.072*t,(.614-.151*t)*Math.cos(a)))
  }
  return done('观察围绕鞋帮的夹指向内收拢。')
 }
 if(id==='22b-02'){
  for(let i=-2;i<=2;i++){
   cy(f,steel,1.756,1.64,.236*i,.149,.024,'z')
   cy(f,ink,1.756,1.64,.236*i,.08,.086,'z')
  }
  cy(f,ink,1.756,1.64,0,.032,1.599,'z')
  for(let j of S)b(f,navy,1.763,1.268,j*.738,.111,.826,.117)
 }
 if(id==='24a-04'){
  for(let j=-4;j<=4;j++)cy(f,j%2?red:gold,0,1.683,j*.103,.043,3.821,'x',1,6)
  casing(0,2.571,-.783,1.314,.369,.271,3)
  for(let j of S)b(f,navy,.579*j,1.631,-.807,.061,1.597,.079)
 }
 if(id==='23b-01'){
  b(f,steel,-1.231,1.772,0,1.465,.063,1.249).rotation.z=-.535
  for(let j of S)b(f,navy,-1.206,1.818,.591*j,1.531,.129,.059).rotation.z=-.535
  b(f,white,-1.329,1.906,0,.914,.065,1.07).rotation.z=-.535
 }
 if(id==='30a-04'){
  for(let j=0;j<3;j++){
   b(f,navy,-.826+j*.826,1.926,0,.768,.34,1.748,.019)
   cy(f,steel,-.826+j*.826,2.211,-.347,.229,.337)
   for(let i=-2;i<=2;i++)b(f,ink,-.826+j*.826+i*.061,2.393,-.347,.014,.016,.412)
  }
 }
 if(id==='27a-03'){
  for(let j of S){
   cy(f,steel,j*1.682,1.343,0,.234,1.079,'z')
   b(f,ink,j*1.682,1.098,-.598,.147,.479,.082)
   for(let i=-3;i<=3;i++)ring(f,copper,j*1.682,1.343,i*.115,.236,.019,'z')
  }
 }
 if(id==='32a-01'||id==='30a-05'||id==='42a-05'){
  const x=id==='42a-05'?1.436:1.388
  cy(f,steel,x,2.689,-.684,.319,.943)
  cy(f,navy,x,1.997,-.684,.319,.459,'y',.283)
  for(let s of S)b(f,ink,x+s*.233,1.156,-.731,.061,2.321,.069)
  pipe(f,alu,[[x,3.051,-.687],[x,3.389,-.687],[-.612,3.389,-.687],[-.612,2.956,-.124]],.093)
 }
 if(id==='32b-03'){
  for(let j of S)for(let i=0;i<4;i++){
   const x=-1.853+i*.312
   cy(f,navy,x,1.287,j*.304,.13,.274)
   cy(f,steel,x,1.459,j*.304,.066,.074)
  }
 }
 if(id==='35a-01'){
  for(let i=-3;i<=3;i++)b(f,steel,-1.023,1.312,i*.164,.204,.114,.148).rotation.z=.791
  for(let j of S)b(f,navy,-1.027,1.183,j*.581,.219,.411,.087)
 }
 if(id==='34a-03'||id==='34a-01'){
  for(let j of S){
   b(f,alu,j*1.482,2.256,-.249,.791,.153,1.274)
   b(f,blue,j*1.482,1.802,-.891,.788,1.089,.118)
  }
  b(f,navy,0,2.319,-.876,3.719,.198,.198)
  if(id==='34a-03')pipe(f,blue,[[.768,2.341,-.872],[.421,2.376,.182],[.162,1.963,.228]],.031)
 }
 if(id==='40a-01'){
  for(let j=0;j<4;j++)cy(f,navy,-1.136+j*.281,1.071,.652,.113,.467)
  for(let j=0;j<4;j++)cy(f,alu,-1.136+j*.281,1.32,.652,.121,.036)
 }
 if(id==='40b-03'){
  for(let j=0;j<4;j++){
   const x=-1.296+j*.319
   cy(f,white,x,1.059,.707,.144,.057)
   b(f,red,x,1.096,.707,.011,.012,.23).rotation.y=j*.722
  }
  b(f,navy,-.827,1.019,.708,1.392,.041,.339)
 }
 function magazine(x,y,z,width,depth,n,c){
  const assembly=group(f);assembly.userData.mechanism='magazine'
  for(let s of S)for(let j of S)b(assembly,navy,x+s*width*.5,(y+.44)/2,z+j*depth*.5,.041,y+.44,.046)
  b(assembly,steel,x,y,z,width+.071,.068,depth+.045)
  for(let i=0;i<n;i++)b(assembly,c,x,y+.068+i*.044,z,width-.042,.041,depth-.044,.004)
 }
 function railBed(x,y,z,w,count){
  const assembly=group(f);assembly.userData.mechanism='rollerBed'
  for(let j of S){
   b(assembly,blue,x,y-.096,z+j*.624,w,.151,.101)
   for(let s of S)b(assembly,navy,x+s*(w/2-.056),y*.5,z+j*.624,.083,y,.083)
  }
  for(let i=0;i<count;i++)cy(assembly,steel,x-w/2+(i+.5)*w/count,y,z,w/count*.421,1.168,'z')
 }
 function binAt(x,y,z,w,h,d,goods){
  const assembly=group(f);assembly.userData.mechanism='bin'
  b(assembly,blue,x,y,z,w,.073,d)
  for(let s of S){
   b(assembly,navy,x+s*w/2,y+h/2,z,.041,h,d)
   b(assembly,navy,x,y+h/2,z+s*d/2,w,h,.039)
   b(assembly,steel,x,y+h,z+s*d/2,w+.068,.023,.059)
  }
  const load=sample(assembly,goods);load.position.set(x,y+.043,z);load.scale.setScalar(Math.min(w*.599,d*.778))
 }
 function rackTool(x,n){
  b(f,navy,x,1.603,-.791,.722,1.542,.172,.022)
  for(let i=0;i<n;i++){
   const xx=x-.253+.507*i/(n-1)
   cy(f,alu,xx,1.875,-.579,.056,.428)
   cy(f,ink,xx,2.008,-.579,.081,.211)
   cy(f,steel,xx,1.556,-.579,.034,.214)
  }
  b(f,blue,x,1.783,-.608,.737,.071,.324)
 }
 if(id==='28a-03'){
  for(let j=-1;j<=1;j++){
   b(f,alu,j*.708,2.221,0,.484,.497,1.624,.024)
   for(let s of S)pipe(f,steel,[[j*.708,2.403,s*.551],[j*.708,2.701,s*.551],[j*.708,2.701,0]],.033)
   for(let i=-2;i<=2;i++)b(f,ink,j*.708+i*.071,2.235,.822,.031,.193,.019)
  }
 }
 if(id==='21b-01'){
  for(let s of S)for(let j of S)b(f,wet,s*.716,1.363,j*.396,.123,.762,.104)
  for(let j of S)b(f,kraft,0,1.72,j*.396,1.559,.106,.132)
 }
 if(id==='25b-01'){
  b(f,navy,0,2.561,-.627,3.877,.092,.394)
  rail(f,-1.917,2.604,-.816,3.829,7)
  for(let j of S)b(f,steel,j*1.851,1.327,-.573,.085,2.63,.082)
  for(let j=0;j<12;j++)b(f,ink,-1.689,.202+j*.196,-.463,.317,.029,.053)
  cy(f,steel,-1.529,1.292,-.463,.027,2.526)
 }
 if(id==='16d-03'){
  reel(.993,2.155,-.653,.393,.367,white)
  for(let j of S)cy(f,alu,.424*j,1.786,.174,.063,.581,'z')
  b(f,white,.623,1.791,-.239,.107,1.094,.023).rotation.x=-.912
 }
 if(id==='39b-02'){
  b(f,navy,-1.768,1.825,-.544,.192,1.963,.227)
  b(f,ink,-1.695,2.507,.111,.865,.584,.124,.019)
  b(f,green,-1.695,2.507,.179,.783,.513,.016)
  for(let s of S)b(f,white,-1.695,2.507,.19,s===1?.029:.501,s===1?.478:.026,.008)
 }
 if(id==='29c-01'){
  funnel(.978,2.473,-.326,.498,white)
  for(let j of S)cy(f,steel,.978+j*.462,1.289,-.531,.061,2.559)
  granular(.978,2.126,-.326,.782,white)
 }
 if(id==='43b-02'){
  for(let j=-2;j<=2;j++){
   b(f,ink,j*.722,1.424,.904,.032,1.037,.032)
   for(let h of [1.273,1.739])b(f,wet,j*.722,h,.914,.722,.039,.254)
  }
  b(f,safety,0,1.936,.973,2.866,.029,.029)
 }
 if(id==='15b-04'){
  for(let j=-1;j<=1;j++)for(let s of S){
   const x=-1.613+.241*j,z=s*.183
   cy(f,'#6596a6',x,1.047,z,.082,.373)
   cy(f,alu,x,1.278,z,.043,.109)
  }
  for(let s of S)cy(f,steel,-1.45,1.176,s*.341,.023,1.072,'x')
 }
 if(id==='16c-05')magazine(-1.416,1.141,-.343,.721,.708,18,pulp)
 if(id==='16c-06')magazine(.986,1.369,-.451,1.046,.447,10,white)
 if(id==='16c-07'){
  reel(-1.453,1.974,0,.281,.145,kraft)
  b(f,ink,-1.284,1.491,0,.095,.051,.926)
  b(f,kraft,-1.231,1.631,0,.014,.612,.092)
 }
 if(id==='18a-05')binAt(-1.381,.843,0,1.161,.391,1.132,'shirt')
 if(id==='24a-05'){
  for(let i=-4;i<=4;i++)cy(f,[blue,gold,red][(i+4)%3],-1.371,1.221,i*.093,.041,1.154,'x',1,6)
  for(let s of S)b(f,blue,-1.374+s*.427,1.046,0,.134,.262,.932)
 }
 if(id==='27a-04')magazine(-1.362,1.408,0,.832,.781,13,white)
 if(id==='30a-02'){
  cy(f,white,1.389,2.443,-.773,.426,1.332)
  for(let y of [1.822,2.327,3.067])ring(f,navy,1.389,y,-.773,.431,.022)
  pipe(f,steel,[[1.385,3.018,-.773],[1.385,3.393,-.773],[-1.217,3.393,-.773],[-1.217,2.956,-.201]],.076)
 }
 if(id==='38b-02'){
  for(let s of S)cy(f,navy,1.742,1.674,s*.512,.193,1.596)
  pipe(f,copper,[[1.742,2.393,.512],[1.742,3.618,.512],[0,3.618,.512],[0,2.949,.512]],.033)
  face(1.749,2.741,.514,.126)
 }
 if(id==='33a-02'){
  const coil=group(m,-1.471,2.581,-.282)
  for(let j=-4;j<=4;j++)ring(coil,steel,0,0,j*.036,.426,.022,'z')
  cy(coil,navy,0,0,0,.14,.479,'z')
  for(let s of S)b(f,blue,-1.471,2.218,-.282+s*.266,.073,.761,.067)
  rod(f,steel,[-1.048,2.569,-.281],[-.725,1.498,-.284],.018)
  on(u=>coil.rotation.z=u*5)
 }
 if(id==='42b-03'){
  funnel(.528,2.388,-.079,.598,ink)
  for(let j of S)b(f,navy,.528+j*.497,1.693,-.479,.091,1.759,.092)
  b(f,alu,.529,2.056,-.072,1.171,.117,1.019)
 }
 if(id==='43a-03')rackTool(-.977,3)
 if(id==='37a-02')railBed(1.212,1.207,0,1.227,5)
 if(id==='33b-03'){
  pipe(f,steel,[[-1.479,2.093,-.327],[-1.479,2.674,-.327],[.449,2.674,-.327],[.449,2.247,-.327]],.069)
  cy(f,navy,.449,2.209,-.327,.136,.203,'y',2.376)
 }
 if(id==='16e-01')pipe(f,alu,[[.188,2.128,-1.149],[.188,2.869,-1.149],[.188,2.869,-.228],[.188,2.224,-.228]],.128)
 if(id==='26b-02'){
  b(f,navy,-1.438,1.054,.489,1.194,.089,.432)
  for(let j=0;j<4;j++)cy(f,white,-1.853+j*.177,1.226,.536,.063,.279)
  for(let j of S)b(f,ink,-1.438+j*.511,.514,.481,.066,1.032,.061)
 }
 if(id==='36b-02'){
  for(let i=0;i<9;i++)cy(f,copper,-1.219+i*.077,1.716-i*.036,0,.021,.145,'z')
  binAt(1.343,.87,.384,.898,.259,.611,'terminal')
  face(.336,2.433,.492,.186)
 }
 if(id==='32a-04'){
  b(f,navy,1.791,1.708,-.613,.192,2.644,.208)
  b(f,blue,.896,3.117,-.613,2.007,.183,.294)
  cy(f,steel,.199,2.883,-.423,.079,.453)
  cy(f,ink,.199,2.691,-.423,.596,.088)
 }
 if(id==='20b-04')magazine(-1.73,1.113,0,.421,1.433,7,kraft)
 if(id==='33b-02')railBed(-1.817,1.013,0,.853,4)
 if(id==='35b-01')rackTool(-1.326,4)
 if(id==='13b-04'){
  cy(f,white,1.533,2.314,-.968,.389,.982)
  cy(f,alu,1.533,1.609,-.968,.39,.437,'y',.213)
  for(let s of S)b(f,ink,1.533+s*.307,1.123,-.956,.084,1.722,.089)
 }
 if(id==='14b-03'){
  for(let j=-1;j<=1;j++)for(let i=0;i<2;i++)cy(f,pulp,1.739+i*.168,.845,j*.367,.081,.049,'y',1,9)
  for(let i=-2;i<=2;i++)b(f,ink,i*.579,1.928,0,.121,.07,1.425)
 }
 if(id==='15a-04'){
  for(let s of S){
   if(s===1)b(f,steel,0,1.322,0,3.411,.076,1.394)
   b(f,ink,0,1.399,s*.689,3.419,.103,.043)
  }
  for(let j=-2;j<=2;j++)cy(f,navy,j*.743,1.317,.812,.071,.277,"z")
 }
 if(id==='16e-05'){
  for(let j of S)rotor(1.732,1.266+j*.117,0,.106,1.246,j===1?ink:alu,1)
  for(let i=-3;i<=3;i++)cy(f,steel,1.732,1.391,i*.157,.128,.029,'z')
 }
 if(id==='20a-02'){
  for(let i=0;i<4;i++){
   b(f,wet,0,1.133+i*.203,0,3.871,.066,1.173)
   for(let s of S)b(f,steel,0,1.068+i*.203,s*.545,3.907,.037,.073)
  }
 }
 if(id==='30b-03')railBed(0,1.141,0,3.962,21)
 if(id==='32b-04'){
  for(let s of S)for(let i=0;i<3;i++)cy(f,steel,0,1.122+i*.227,.412*s,.108,3.938,'x')
  casing(-1.826,1.631,-.641,.429,1.625,.692)
 }
 if(id==='23a-05'){
  const gun=group(m)
  b(f,blue,0,1.138,-.772,.139,2.192,.116)
  pipe(f,steel,[[0,2.211,-.775],[0,2.211,0],[0,1.813,0]],.044)
  cy(gun,alu,0,1.761,0,.121,.551)
  cy(gun,copper,0,1.386,0,.023,.194)
  on(u=>gun.position.y=.195*Math.cos(u*6))
 }
 if(id==='27b-02')reel(-1.578,1.798,0,.341,1.032,white)
 if(id==='19a-01'){
  b(f,blue,0,2.741,0,1.147,.34,.839,.018)
  for(let s of S)cy(f,steel,s*.431,2.366,0,.074,.544)
  cy(f,navy,0,3.032,0,.206,.313)
 }
 if(id==='20b-02'){
  b(f,steel,0,2.191,-.112,2.378,.127,1.376)
  for(let s of S)b(f,navy,1.194*s,1.498,-.895,.088,1.524,.11)
  for(let i=0;i<5;i++)b(f,ink,-.914+i*.421,2.286,-.112,.278,.093,1.202)
 }
 if(id==='29b-04'){
  for(let j of S)ring(f,blue,j*1.406,1.31,0,.254,.057,'x')
  for(let i=0;i<4;i++)cy(f,blue,0,.509,.317*i-.401,.139,3.621,'x')
  for(let j of S)b(f,ink,j*1.417,.341,0,.122,.093,1.831)
 }
 if(id==='37b-01'){
  for(let s of S){
   cy(f,navy,s*1.566,1.312,0,.251,.312,'x')
   flange(f,s*1.727,1.312,0,.277,'x')
   b(f,blue,s*1.566,1.066,0,.231,.411,.407)
  }
 }
 if(id==='41b-02')reel(1.566,1.574,-.084,.318,.613,blue)
 if(id==='27a-01')magazine(-1.702,1.026,.218,.394,.779,9,white)
 if(id==='27b-03')magazine(-1.552,1.077,0,.84,1.043,11,white)
 if(id==='40a-03')binAt(-1.329,.977,.333,.629,.343,.802,'meterKit')
 if(id==='34a-04'){
  const feeder=group(m,-1.122,1.306,-.377)
  cy(feeder,blue,0,0,0,.424,.587)
  for(let j=0;j<16;j++)cy(feeder,steel,.32*Math.cos(j*pi/8),.337,.32*Math.sin(j*pi/8),.049,.099)
  on(u=>feeder.rotation.y=u*6)
 }
 if(id==='20b-03'){
  for(let j of S)cy(f,steel,.327*j,2.187,-.116,.099,1.321,'z')
  b(f,blue,0,2.161,.613,.918,.211,.121)
 }
 if(id==='23a-01')magazine(-1.388,.981,-.051,1.071,1.277,9,white)
 if(id==='23b-04')magazine(1.419,1.019,.142,.941,.861,13,pulp)
 if(id==='29c-04')for(let j=0;j<5;j++)b(f,blue,1.429,1.049+j*.076,0,.84,.063,1.174,.03)
 if(id==='33b-01')railBed(1.428,1.084,0,1.151,8)
 if(id==='14a-03'){
  b(f,steel,-1.026,1.091,0,1.226,.193,1.267,.062)
  for(let j=-3;j<=3;j++)cy(f,white,-1.064,1.316,.159*j,.077,1.049,'x')
 }
 if(id==='27b-04')reel(1.574,1.476,0,.219,1.163,alu)
 if(id==='40a-05')casing(-1.682,1.526,-.856,.599,1.529,.676)
 if(id==='41b-03')reel(1.402,1.268,.129,.283,.701,green)
 if(id==='16d-04')binAt(1.252,.909,0,.876,.477,.969,'sticks')
 if(id==='19b-02')reel(-1.344,1.892,0,.26,1.017,wet)
 if(id==='41a-02'){
  for(let i=-5;i<=5;i++)cy(f,white,-.959,1.138,i*.089,.037,1.53,'x')
  for(let j of S)b(f,blue,-1.21+j*.281,1.062,0,.091,.177,1.132)
 }
 if(id==='18b-04')magazine(1.562,1.106,.077,.721,.784,7,blue)
 if(id==='33b-04')rackTool(-1.133,3)
 if(id==='37b-04')for(let j of S)ring(f,ink,j*.749,1.489,.356,.443,.053,'z')
 if(id==='41a-05')binAt(-1.474,1.138,.132,.983,.249,.819,'brush')
 if(id==='42a-01')funnel(-1.497,2.107,-.125,.478,white)
 if(id==='19b-04')binAt(-1.266,.987,.114,.612,.343,.692,'buckles')
 if(id==='34b-03'){
  for(let j of S){
   b(f,blue,1.201*j,1.284,0,.311,.633,.493)
   cy(f,steel,1.089*j,1.536,0,.103,.627,'x')
   flange(f,1.319*j,1.536,0,.217,'x')
  }
 }
 if(id==='37b-03')for(let j of S)rod(f,navy,[j*1.24,.986,-.366],[j*.946,1.996,-.124],.073)
 if(id==='38b-03'){
  for(let j of S)cy(f,copper,j*.983,1.576,-.419,.246,.938)
  for(let j of S)for(let i=0;i<7;i++)ring(f,ink,j*.983,1.238+i*.108,-.419,.251,.009)
 }
 if(id==='43a-04')rackTool(1.189,4)
 if(id==='15a-03')b(f,navy,-1.558,.902,0,.466,.151,.508)
 if(id==='38b-02'||id==='38b-01')for(let j of S){
  if(id==='38b-02')b(f,ink,1.742,.874,j*.512,.398,.111,.394)
  else b(f,blue,1.316*j,1.046,.607,.121,.446,.143)
 }
 if(id==='24a-05')for(let j of S)b(f,navy,-1.344+j*.396,.918,0,.11,.219,1.157)
 if(id==='32a-02')for(let j of S)b(f,ink,j*1.712,1.78,-1.202,.077,.099,.439)
 if(match('34a-03','34a-01'))for(let s of S)b(f,ink,s*1.441,1.105,-.86,.118,.631,.159)
 if(id==='14a-03')b(f,alu,-1.027,1.212,0,1.122,.071,1.138)
 if(id==='29b-04')for(let s of S)for(let j of S)b(f,ink,j*1.417,.172,s*.792,.103,.344,.089)
 if(id==='28b-02')b(f,navy,1.068,.816,-.65,1.144,.223,.316)
 if(id==='20a-02'||id==='32b-04')for(let s of S)for(let j of S)b(f,steel,j*1.556,1.301,s*.548,.053,1.017,.094)
 if(id==='24b-02'){
  b(f,navy,0,.077,-.607,.783,.152,.19)
  binAt(1.414,.865,.494,.889,.256,.799,'shell')
  b(f,navy,-1.409,.871,.628,.591,.071,.403)
 }
 if(id==='15b-04')for(let j of S)for(let s of S)b(f,navy,-1.469+s*.448,.991,j*.341,.042,.386,.043)
 if(id==='16d-03')for(let j of S)b(f,navy,.424*j,1.647,-.137,.061,.366,.094)
 if(id==='16d-05')for(let j of S)b(f,navy,-.841,1.182,j*.242,.799,.078,.071)
 if(id==='40b-03'){
  const optic=group(f,.819,1.626,-.293)
  cy(optic,navy,0,0,0,.054,1.578)
  b(optic,blue,-.366,.666,0,.861,.091,.182)
  cy(optic,ink,-.651,.476,0,.136,.351)
  ring(optic,alu,-.651,.314,0,.132,.018)
  b(optic,ink,.019,.355,.071,.071,.103,.211)
  b(optic,navy,.084,.361,.166,.67,.514,.091)
  b(optic,white,.084,.361,.216,.601,.437,.018)
  ring(optic,ink,.084,.361,.232,.176,.011,'z')
  b(optic,red,.131,.393,.247,.164,.013,.019).rotation.z=.592
 }
 if(match('29b-02','29c-02')){
  for(let j of S){
   b(f,navy,j*.739,.938,-.318,.176,.376,.526)
   b(f,steel,j*.739,.802,-.318,.27,.063,.616)
   b(f,blue,1.656,1.132,-.319+j*.411,.151,.809,.133)
   joint(f,1.656,1.188,-.319+j*.485,.077)
  }
 }
 if(id==='31a-02')b(f,ink,0,.166,-1.321,.536,.332,.481)
 if(match('16b-03','16b-07'))cy(f,navy,1.59,2.186,-.362,.081,.343)
 if(match('26a-01','29c-01'))for(let s of S)for(let j of S){
  cy(f,navy,s*1.465,.863,j*.642,.143,.079)
  cy(f,steel,s*1.465,1.043,j*.642,.091,.118)
 }
 if(id==='28b-03')for(let j of S)for(let s of S)b(f,steel,j*1.542,1.426,s*.777,.061,1.212,.083)
 if(id==='23b-01')for(let j of S)b(f,navy,-1.576,1.393,j*.607,.074,1.139,.076)
 if(match('13a-01','16e-01'))for(let s of S)cy(f,navy,.331*s,.311,-1.106,.06,.622)
 if(match('13a-01','13a-03','13b-03','15a-05','16e-01','25b-04')){
  for(let s of S){
   b(f,navy,1.708,1.362,-.169+s*.637,.064,.639,.058)
   b(f,steel,1.522,1.079,-.169+s*.637,.452,.049,.089)
  }
 }
 if(id==='28a-03')for(let i=-1;i<=1;i++)for(let j of S)b(f,navy,i*.708,1.865,j*.754,.109,.372,.083)
 if(id==='17a-02')for(let s of S)for(let j of S)b(f,ink,s*1.085,2.116,j*.527,.351,.097,.061)
 if(id==='43a-05')for(let j of S)b(f,navy,j*.256,1.052,.236,.033,.229,.035)
 if(id==='31a-06')for(let j of S)b(f,navy,-.122,1.324,j*.621,1.761,.076,.038)
 if(id==='16e-05')for(let s of S)b(f,ink,1.726,.436,s*.781,.113,.872,.089)
 if(id==='32b-03')b(f,navy,-1.365,1.114,0,1.291,.119,.899)
 if(id==='19a-02')for(let j of S)b(f,navy,-1.742,1.037,j*.412,.053,.443,.046)
 if(id==='43b-02')b(f,steel,0,1.923,.939,3.019,.047,.112)
 function done(note){
  return {display:false,note,tick:u=>{const a=smooth((u-.12)/.31)*smooth((.93-u)/.24);for(const fn of anim)fn(u,a,u*5)}}
 }
 if(match('34b-04','40a-04','40b-04','43a-05')){
  bench();consoleAt()
  if(id==='34b-04'){
   b(f,navy,-.406,.942,.21,2.293,.191,.828,.032)
   motor(f,-.886,1.363,.21,.321,'x')
   shaft(-.12,1.363,.21,.637,.084)
   const link=group(m,-.12,1.363,.21)
   cy(link,navy,0,0,0,.154,.176,'x')
   for(let j=0;j<6;j++)cy(link,gold,0,Math.cos(j*pi/3)*.144,Math.sin(j*pi/3)*.144,.021,.173,'x')
   on((u,a,t)=>link.rotation.x=t*6)
   cy(f,blue,.442,1.363,.21,.374,.454,'x')
   flange(f,.654,1.363,.21,.361,'x')
   for(const s of S)b(f,navy,.442+s*.129,1.118,.21,.081,.223,.6)
   cy(f,navy,.442,1.765,.21,.116,.389)
   flange(f,.442,1.86,.21,.164)
   pipe(f,steel,[[.66,1.363,.21],[1.6,1.363,.21],[1.6,1.363,-.64],[1.6,2.249,-.64],[-1.599,2.249,-.64],[-1.599,2.249,.21],[.442,2.249,.21],[.442,1.917,.21]],.072)
   for(const x of [-1.599,1.6])cy(f,navy,x,1.565,-.64,.051,1.454)
   valve(1.121,1.363,.21);valve(-.927,2.249,.21)
   mark(.414,2.249,.21,1.948,-1);mark(-1.591,2.249,-.64,3.175)
   for(let [x,y] of [[.799,1.363],[.184,2.249]]){
    cy(f,steel,x,y+.114,.21,.025,.229);face(x,y+.345,.21,.147)
   }
   return done('观察泵轴联接、泵体与回流管路，绿色环表示流向，表针只示意响应。')
  }
  if(id==='40a-04'){
   for(let j=-1;j<=1;j++){
    const z=j*.566
    for(const s of S){
     cy(f,steel,s*1.389,1.118,z,.055,.674,'x')
     cy(f,steel,s*.3685,1.118,z,.055,.115,'x')
    }
    for(let n=-1;n<=1;n++){
     const x=.737*n
     const shell=group(f,x,1.029, z),dial=group(m,x,1.029,z)
     shell.scale.setScalar(.554);dial.scale.copy(shell.scale)
     housing(shell)
     cy(shell,navy,0,.307,0,.256,.092)
     const hand=register(dial)
     on(u=>hand.rotation.y=u*13)
    }
    for(let s of S)b(f,ink,s*1.459,.979,z,.144,.278,.215)
    valve(-1.293,1.118,z);mark(-1.728,1.118,z,.249)
   }
   for(let s of S)cy(f,steel,s*1.726,1.118,0,.079,1.327,'z')
   return done('并排装夹三组水表，观察支路、活接与指针。未接入流量基准。')
  }
  if(id==='40b-04'){
   for(let i=-2;i<=2;i++){
    const x=i*.677,h=i===0?2.013:1.663
    cy(f,copper,x,(h+.84)/2,0,.045,h-.84)
    cy(f,steel,x,1.179,0,.078,.18,'y',1,6)
    face(x,h,0,i===0?.347:.243)
   }
   cy(f,copper,0,1.049,0,.065,3.27,'x')
   valve(-1.057,1.049,0)
   cy(f,navy,.29,1.041,.589,.137,1.67,'x')
   pipe(f,steel,[[-.541,1.041,.59],[-.541,1.041,0]],.041)
   cy(f,steel,1.359,1.041,.589,.049,.51,'x')
   ring(f,red,1.602,1.041,.589,.187,.031,'x')
   for(let i=0;i<3;i++)b(f,red,1.602,1.041,.589,.032,.377,.028).rotation.x=i*pi/3
   return done('中间大表与两侧被检表共用歧管，示意指针同步，不作校准读数。')
  }
  for(let s of S){
   b(f,navy,0,.907,s*.395,3.54,.127,.194)
   for(let i=-6;i<=6;i++)bolt(f,i*.266,.979,s*.395,.024,'y')
  }
  motor(f,-.951,1.403,0,.384,'x')
  shaft(.015,1.403,0,.921)
  cy(f,blue,1.034,1.403,0,.423,1.194,'x')
  for(let j=-4;j<=4;j++)ring(f,ink,1.034+j*.12,1.403,0,.429,.013,'x')
  b(f,navy,1.034,1.03,0,.834,.264,.833)
  const rotor=group(m,0,1.403,0)
  cy(rotor,steel,0,0,0,.167,.251,'x')
  b(rotor,gold,0,.166,0,.208,.025,.044)
  on(u=>rotor.rotation.x=26*u)
  for(let i=0;i<6;i++)b(f,safety,-.278+i*.11,1.391,.236,.029,.52,.03)
  for(let h of [1.127,1.661])b(f,safety,0,h,.236,.62,.036,.035)
  return done('左侧为被检电机，右侧为负载机，观察两者之间联轴器的转动。')
 }
 if(id.startsWith('36b')){
  bench();consoleAt()
  const colors=[red,blue,green,gold,dark]
  function plug(x,z,n){
   b(f,ink,x,.975,z,.346,.271,.369,.022)
   b(f,white,x,1.109,z,.304,.074,.318,.018)
   for(let j=0;j<n;j++)for(let i of S)cy(f,copper,x+i*.069,1.154,z+(j-(n-1)/2)*.069,.021,.034)
  }
  if(match('36b-03','36b-04')){
   const test=id==='36b-04'
   b(f,white,0,.88,0,3.816,.068,1.691)
   plug(-1.602,0,4)
   for(let j=-1;j<=1;j++){
    const z=j*.541
    plug(1.58,z,3)
    for(let i=0;i<3;i++){
     const a=(i-1)*.041,h=.993+i*.015
     pipe(f,colors[i+j+1],[[-1.45,h,a+j*.121],[-.783,h,a+j*.107],[-.412,h,a+j*.071],[.16,h,a+j*.071],[.713,h,a+z],[1.422,h,a+z]],.018)
    }
    for(let x of [.733,1.194])for(let s of S){
     cy(f,steel,x,1,z+s*.112,.022,.198)
     cy(f,ink,x,1.106,z+s*.112,.037,.025)
    }
    if(test){
     const lamp=cy(m,green,1.81,.942,z,.073,.048)
     on(u=>lamp.visible=u>(j+1)*.221+.156)
    }
   }
   for(let x of [-1.13,-.923,-.431,-.144,.106])cy(f,ink,x,1.014,0,.129,.058,'x')
   if(test){
    b(f,navy,0,1.284,-.849,2.64,.806,.187,.048)
    for(let i=-4;i<=4;i++){
     b(f,ink,i*.27,1.328,-.746,.201,.438,.02)
     for(let j=0;j<4;j++)b(f,j===2?green:alu,i*.27,1.469-j*.091,-.723,.123,.021,.032)
    }
   }else{
    const wrap=group(m)
    ring(wrap,ink,0,1.012,0,.115,.023,'x')
    b(wrap,blue,0,1.189,0,.101,.183,.091)
    on(u=>wrap.position.x=-1.312+1.407*u)
   }
   return done(test?'三路插接件依次亮灯表示检查顺序，不判定真实通断。':'沿布线板的定位销分出三支线束，观察线束扎带位置。')
  }
  const crimp=id==='36b-02'
  const spool=group(m,-1.449,1.409,0)
  cy(spool,crimp?copper:red,0,0,0,.402,.396,'z')
  for(let s of S){
   cy(spool,navy,0,0,s*.213,.485,.038,'z')
   for(let j=0;j<8;j++)cy(spool,steel,.336*Math.sin(j*pi/4),.336*Math.cos(j*pi/4),s*.238,.059,.023,'z')
   b(f,ink,-1.449,1.139,s*.29,.104,.597,.071)
  }
  cy(f,steel,-1.449,1.409,0,.078,.765,'z')
  on(u=>spool.rotation.z=-u*4)
  rod(f,crimp?copper:red,[-1.449,1.811,0],[-.622,1.428,0],.035)
  cy(f,crimp?copper:red,.369,1.428,0,.036,1.99,'x')
  for(let s of S){
   let wheel=roll(m,-.563,1.428+s*.141,.104,.412,steel)
   on(u=>wheel.rotation.z=s*12*u)
  }
  b(f,navy,-.563,1.198,-.349,.49,.723,.143)
  b(f,blue,.32,1.703,-.476,.799,1.756,.429,.045)
  b(f,blue,.32,2.446,-.099,.834,.268,1.091,.038)
  cy(f,steel,.32,2.64,0,.216,.329)
  flange(f,.32,2.798,0,.256)
  const head=group(m,.32,0,0)
  cy(head,steel,0,.27,0,.094,.54)
  b(head,navy,0,0,0,.461,.261,.403)
  b(f,ink,.32,1.073,0,.61,.469,.551)
  for(let s of S){
   b(head,steel,s*.128,-.18,0,crimp?.19:.029,.141,.239)
   b(f,steel,.32+s*.128,1.349,0,crimp?.19:.029,.087,.239)
  }
  on((u,a)=>head.position.y=2.041-.337*a)
  const tip=group(m,1.351,1.428,0)
  cy(tip,copper,.15,0,0,.027,.304,'x')
  if(crimp){
   cy(tip,copper,.033,0,0,.062,.161,'x',1,6)
   ring(tip,copper,.336,0,0,.072,.024)
  }else{
   const sleeve=cy(tip,red,.156,0,0,.038,.28,'x')
   on(u=>{sleeve.position.x=.156+smooth((u-.435)/.346)*.48;sleeve.visible=u<.819})
  }
  return done(crimp?'观察端子卷带、压头和出线端的接头形态。':'放线盘与送料轮转动，刀口闭合，右侧绝缘套滑离铜芯。')
 }
 if(id.startsWith('43b')||match('37a-03','37a-04','37a-05','37a-06')){
  const hull=group(m),full=!match('37a-03','37a-04'),dock=!match('37a-06','43b-04')
  const frames=[-.94,-.8,-.56,-.25,.1,.41,.64,.83,.97]
  function section(x,z,r){
   const p=group(hull,x,0,0)
   if(full)return
   b(p,navy,0,.14,0,.43,.237,r*1.48,.044)
   for(let s of S){
    b(p,red,0,.303,s*r*.781,.434,.371,r*.363,.042).rotation.x=s*.449
    b(p,blue,0,.547,s*r*.91,.437,.277,r*.182,.019)
    b(p,steel,0,.696,s*r*.932,.438,.047,.044)
   }
   b(p,ink,0,.373,0,.088,.492,r*1.707)

   if(id==='37a-04'&&z===4)on((u,a)=>p.position.y=1.128*(1-smooth(u/.8)))
   if(id==='37a-03'&&z>3)on(u=>p.visible=z<4+5*u)
  }
  frames.forEach((v,i)=>section((i-4)*.418,i,[.414,.507,.544,.544,.544,.544,.481,.352,.176][i]))
  if(full){
   const profile=[[-1.866,.368,.154],[-1.737,.421,.075],[-1.5,.51,.032],[-1.09,.551,.018],[.471,.551,.018],[.961,.524,.019],[1.273,.438,.051],[1.619,.248,.11],[1.886,.019,.254]]
   const bands=[[0,0],[.574,.01],[.761,.068],[.874,.192],[.955,.41],[1,.49],[1,.667],[0,.667]]
   for(let s of S)for(let k=0;k<bands.length-1;k++){
    let pts=[],idx=[]
    profile.forEach(([x,w,h],j)=>{
     for(let [q,y] of bands.slice(k,k+2))pts.push(x,h+(.667-h)*y/.667,s*w*q)
     if(j){const i=j*2;idx.push(i-2,i,i-1,i-1,i,i+1)}
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setIndex(s>0?idx:idx.reverse());geo.computeVertexNormals()
    geo.userData.release=true
    mesh(hull,k<4?red:k===4?ink:k===5?blue:steel,geo,0,0,0)
   }
   b(hull,blue,-1.866,.484,0,.026,.359,.686,.022)
   b(hull,red,-1.865,.263,0,.024,.209,.514,.011)
   for(let j=0;j<3;j++){
    b(hull,white,-1.129,.789+j*.172,0,.792-j*.08,.182,.711,.022)
    for(let s of S)for(let i=-2;i<=2;i++)b(hull,dark,-1.13+i*.108,.818+j*.172,s*.359,.086,.071,.011)
   }
   b(hull,navy,-1.129,1.242,0,.868,.043,.833)
   cy(hull,steel,-1.165,1.474,0,.026,.482)
   b(hull,alu,-1.165,1.63,0,.382,.031,.038)
   cy(hull,red,-1.487,1.379,0,.101,.367)
   cy(hull,ink,-1.487,1.577,0,.108,.074)
   for(let j=0;j<4;j++){
    b(hull,navy,-.465+j*.472,.759,0,.439,.132,.647,.012)
    for(let h=-2;h<=2;h++)b(hull,alu,-.465+j*.472,.83,h*.135,.401,.014,.029)
   }
   for(let s of S){
    for(let j=0;j<9;j++)cy(hull,white,-1.41+j*.335,.753,s*.439,.009,.139)
    b(hull,white,-.07,.824,s*.439,2.713,.014,.014)
   }
  }
  // Group the generated shipyard hardware before instancing. Keep animation pivots intact.
  function guide(o,name,desc,look,travel){
   o.name=name;o.userData.guide=[name,desc,look];o.userData.split=[...travel,.08]
  }
  let mark=f.children.length
  function collect(...args){
   const built=f.children.slice(mark)
   if(!built.length)return
   const g=group(f);g.add(...built);guide(g,...args)
   mark=f.children.length
  }
  guide(hull,full?'船体总成':'船体分段',full?'船体外板围成船舶的主体，甲板以上可见上层建筑和舱口。':'多段横向骨架和外板沿船长方向拼接，逐段形成船体轮廓。',full?(dock?'对照船底与坞墩的接触位置。':'对照船侧与岸边护舷的间距，水面运动仅作示意。'):'对照相邻分段的接缝、底部轮廓和横向骨架。',[0,.37,0])
  hull.position.y=.542
  if(dock){
   if(id==='43b-01'){
    for(let j of S){
     b(f,alu,1.697,1.513,j*.751,.046,1.151,.058)
     for(let i=0;i<6;i++)b(f,steel,1.697,.993+i*.182,j*.844,.201,.023,.242)
    }
    b(f,safety,1.707,2.012,0,.104,.113,1.712)
   }
   if(id==='43b-03'){
    for(let i=-3;i<=3;i++){
     b(f,ink,i*.546,1.583,-.776,.044,1.451,.038)
     b(f,white,i*.546,1.578,-.811,.514,1.279,.03)
    }
    b(f,steel,0,2.307,-.776,3.434,.041,.048)
   }
   if(id==='43b-01')collect('端部通道','踏步提供不同高度之间的通行位置。','看两侧踏步与端部横杆的相对高度。',[.64,0,0])
   if(id==='43b-03')collect('围挡与支架','沿作业区边界分隔船侧工位与相邻空间。','立柱支承连续挡板，示意围挡不代表完整防护系统。',[0,.36,-.83])
   b(f,navy,0,.141,0,4.26,.27,2.427,.053)
   for(let j=-4;j<=4;j++){
    b(f,ink,j*.414,.388,0,.211,.219,1.244)
    b(f,wet,j*.414,.519,0,.227,.057,1.177)
   }
   collect('坞底与坞墩','坞墩从下方承托船体，把载荷传到坞底。','模型中的深色横排支墩顶部设有垫块，沿船长方向布置。',[0,0,0])
   for(let s of S){
    b(f,blue,0,.595,s*1.019,4.244,.718,.393,.032)
    rail(f,-2.04,.949,s*1.185,4.08,9)
    b(f,steel,0,.968,s*.886,4.21,.04,.055)
    for(let i=-4;i<=4;i++)b(f,ink,i*.438,.604,s*1.219,.059,.697,.042)
   }
   collect('坞壁与行走轨道','两侧坞壁围成停船空间，顶部轨道支承跨越船体的门架。','观察栏杆内侧的两条平行轨道，门架下端沿它们移动。',[0,.13,.69])
   const crane=group(m)
   guide(crane,'门式起重机','门架跨在坞壁两侧，横梁下的吊具负责吊运，台车负责沿坞长方向移动。','观察吊具相对横梁的高度和门架沿轨道的位置，两种运动彼此独立。',[0,.81,-.28])
   for(let s of S){
    b(crane,safety,0,2.013,s*.918,.191,2.047,.166)
    b(crane,ink,0,1.052,s*.918,.497,.122,.182)
    rod(crane,safety,[0,2.512,s*.918],[0,2.993,s*.563],.043)
   }
   b(crane,safety,0,3.035,0,.29,.238,2.315,.027)
   b(crane,navy,0,3.001,0,.382,.336,.522)
   const rig=group(crane)
   on((u,a)=>{crane.position.x=id==='37a-04'?0:1.33-1.851*u;rig.position.y=id==='37a-04'?1.492+1.128*(1-smooth(u/.8)):2.415-.226*a})
   for(let s of S){
    const rope=cy(crane,ink,0,0,s*.188,.013,1)
    on(()=>{rope.scale.y=2.941-rig.position.y;rope.position.y=2.941-rope.scale.y/2})
    rod(rig,ink,[0,0,s*.188],[0,-.243,s*.437],.014)
   }
   b(rig,navy,0,0,0,.147,.113,.638)
   if(id==='43b-02'||id==='43b-03'){
    const trolley=group(m)
    guide(trolley,id==='43b-02'?'船侧修补小车':'船侧喷涂小车','移动底座承载伸向外板的作业头，沿船侧覆盖不同位置。','对照作业头与船体外板的位置变化，模型只表达相对运动。',[.32,.25,1.14])
    b(trolley,navy,0,1.036,.908,.381,.114,.266)
    cy(trolley,steel,0,1.159,.718,.046,.42,'z')
    if(id==='43b-02')b(trolley,copper,0,1.159,.514,.176,.117,.061)
    else for(let j=-2;j<=2;j++)rod(trolley,water,[0,1.159,.563],[j*.043,1.159,.501],.009)
    on(u=>trolley.position.x=-1.244+2.128*u)
   }
  }else{
   b(f,'#477780',0,.391,0,4.41,.759,2.537,.023)
   collect('水面参照','水面给出船体浮态的视觉参照，便于区分靠泊和坐墩两种状态。','船体小幅移动为动画示意，未计算浮力或实际吃水。',[0,0,0])
   if(id==='43b-04'){
    for(let s of S){
     cy(f,navy,s*1.618,1.627,-1.159,.053,1.277)
     b(f,white,s*1.618,2.132,-1.159,.413,.032,.034)
     for(let j of S)cy(f,gold,s*1.618+j*.184,2.096,-1.159,.043,.068)
    }
    b(f,navy,.241,1.194,-1.097,1.234,.392,.343)
   }
   b(f,alu,0,.492,-1.097,4.42,.977,.567)
   for(let j=-3;j<=3;j++){
    cy(f,ink,j*.611,1.052,-.917,.067,.129)
    cy(f,ink,j*.611,1.123,-.917,.092,.031)
    ring(f,dark,j*.611,.874,-.783,.124,.032,'z')
   }
   collect('码头与护舷','岸壁上的护舷缓冲船舶靠泊时与码头之间的接触。','黑色环形件位于岸壁一侧，码头顶部的系缆设施用于约束停泊船舶。',[0,.3,-.93])
   on(u=>{hull.position.y=.541+.024*Math.sin(12*u);hull.position.x=-.222+.432*u})
  }
  return done(full?'观察船体、上层建筑和坞台的相对位置，水面运动仅作示意。':'观察横向骨架与分段拼装，吊索和分段按演示时序移动。')
 }
 if(match('18a-03','18b-02','19a-02','19b-03','21b-03','24b-02','41b-03','18b-01','18a-04','18b-03','41b-02')){
  bench();consoleAt()
  const cloth=group(m),leather=input==='hide'||input==='leather',shade=leather?wet:id==='41b-03'?green:blue
  if(id==='18b-01'){
   for(let s of S){
    b(f,navy,0,1.31,s*.367,3.553,.114,.801).rotation.x=s*.42
    b(f,alu,0,1.146,s*.772,3.658,.061,.059)
    for(let j=-32;j<=32;j++)rod(f,steel,[j*.052,1.235,s*.686],[j*.052,1.546,s*.033],.012)
    b(f,ink,s*1.761,1.721,-.688,.103,1.743,.101)
   }
   b(f,blue,0,2.589,-.688,3.641,.107,.181)
   const shuttle=group(m)
   for(let s of S)b(shuttle,white,0,1.601,s*.349,.681,.216,.754,.049).rotation.x=s*.42
   b(shuttle,navy,0,1.847,0,.534,.113,.43,.019)
   const web=b(m,shade,0,0,0,2.662,1,.052)
   for(let i=-3;i<=3;i++){
    cy(f,i%2?white:blue,i*.443,2.861,-.69,.14,.461,'y',1.346)
    cy(f,steel,i*.443,3.125,-.69,.033,.069)
    rod(f,white,[i*.443,3.134,-.69],[i*.391,1.542,0],.008)
   }
   on(u=>{shuttle.position.x=1.353*Math.sin(14*u);web.scale.y=.162+.461*u;web.position.y=1.456-web.scale.y/2})
   return done('观察双针床、沿横梁往返的机头和下方织片。')
  }
  b(cloth,shade,0,.875,0,2.319,.049,1.172,.018)
  for(let j=0;j<40;j++){
   const stitch=b(cloth,white,0,.904,.017,.039,.008,.008)
   stitch.position.x=-1.14+j*.057
   on(u=>stitch.visible=!match("18a-04","18b-03","41b-02")&&j<=u*40)
  }
  on(u=>cloth.position.x=1.14-2.28*u)
  if(match('18a-04','18b-03','41b-02')){
   b(f,navy,0,1.575,-.766,.51,1.489,.186,.046)
   b(f,blue,0,2.229,-.365,.447,.228,1.173,.054)
   cy(f,steel,0,2.478,0,.173,.43)
   const pad=group(m)
   b(pad,alu,0,0,0,1.176,.103,id==='41b-02'?.078:1.01,.045)
   b(pad,navy,0,.096,0,1.123,.118,id==='41b-02'?.076:.951,.025)
   cy(pad,steel,0,.727,0,.097,1.181)
   on((u,a)=>{pad.position.y=1.697-.73*a;cloth.position.x=1-smooth(u/.127)-smooth((u-.945)/.055)})
   return done('布片定位，压板落下后回升，布片移出。')
  }
  if(id==='18b-02'){
   cy(f,ink,0,1.069,0,.269,.444)
   const disc=group(m,0,1.366,0)
   cy(disc,navy,0,0,0,.763,.147)
   for(let j=0;j<72;j++)cy(disc,steel,.719*Math.sin(j*pi/36),.127,.719*Math.cos(j*pi/36),.009,.159)
   ring(disc,blue,0,.116,0,.68,.052)
   on(u=>{disc.rotation.y=u*4;cloth.visible=false})
  }
  const base=id==='18b-02'?.684:0
  const frame=group(f,0,base,0)
  if(base)b(f,navy,0,1.204,-.751,.48,.733,.341,.027)
  b(frame,white,0,1.301,-.751,.482,1.014,.366,.074)
  b(frame,white,0,1.78,-.273,.391,.351,1.244,.079)
  b(frame,alu,0,1.66,.116,.369,.512,.409,.057)
  b(frame,navy,0,1.368,.092,.302,.088,.264)
  cy(frame,ink,0,1.79,-.949,.23,.124,'z')
  const wheel=group(m,0,base+1.79,-1.021)
  cy(wheel,alu,0,0,0,.192,.054,'z')
  for(let j=0;j<6;j++)cy(wheel,ink,.128*Math.sin(j*pi/3),.128*Math.cos(j*pi/3),-.03,.044,.012,'z')
  const needle=group(m,0,base,.017)
  cy(needle,steel,0,1.263,0,.031,.509)
  cy(needle,ink,0,.956,0,.009,.161)
  if(!base){
   cy(f,steel,.098,1.174,.044,.023,.505)
   b(f,steel,.076,.922,.043,.214,.028,.072,.011)
  }
  for(let j=0;j<(leather?2:3);j++){
   const x=.65+j*.348
   cy(f,ink,x,1.005,-.691,.136,.315)
   cy(f,j?white:gold,x,1.394,-.691,.124,.498,'y',1.143)
   cy(f,steel,x,1.876+base*.5,-.691,.013,.517+base)
   pipe(f,white,[[x,1.612,-.593],[x,2.124+base,-.691],[0,2.041+base,.102],[0,1.307+base,.272],[0,1.089+base,.039]],.005)
  }
  on((u,a,t)=>{wheel.rotation.z=16*t;needle.position.y=.077*(1+Math.cos(16*t))})
  return done('观察线架、针杆往复与面料进给。线迹表示已走过的位置。')
 }
 if(id==='38a-02'){
  const root=group(m)
  on(stackMotion(root))
  root.scale.setScalar(1.037)
  root.traverse(o=>{if(o.geometry)o.geometry.userData.release=true;if(o.material)o.material.userData.stackOwned=true})
  return done('双头交替取片，极片随吸头移动，叠台横移折膜。为观察内部动作隐藏护罩。')
 }
 function bridge(w=1.423,h=2.282){
  for(let j of S){
   b(f,navy,j*w,(.843+h)/2,0,.193,h-.843,.302,.026)
   b(f,steel,j*w,.895,0,.351,.11,.462)
   for(let s of S)bolt(f,j*w,.961,s*.186,.021,'y')
   b(f,steel,j*w,h-.291,.166,.134,.566,.047)
   for(let y of [h-.499,h-.114])bolt(f,j*w,y,.199)
  }
  b(f,blue,0,h,0,w*2+.28,.226,.413,.034)
  b(f,alu,0,h-.016,.207,2*w,.074,.026)
  const slide=group(m,0,h,0)
  b(slide,ink,0,0,.22,.401,.289,.126,.022)
  b(slide,blue,0,-.174,0,.33,.199,.399,.02)
  return slide
 }
 if(match('38a-01','39a-02','39a-05','39b-01')){
  bench();consoleAt()
  const head=bridge(1.496,1.974)
  b(f,ink,0,.903,0,2.637,.103,1.237)
  const stage=group(m)
  b(stage,alu,0,1.009,0,1.653,.091,1.037)
  const specimen=sample(stage,input);specimen.position.y=1.057
  if(input==='foil')for(let j of S){
   b(f,navy,1.803*j,.887,0,.347,.108,1.34)
   for(let n=0;n<14;n++)b(f,n%2?alu:ink,1.803*j,.955+n*.019,0,.29,.016,1.128)
  }
  const aoi=id==='39a-05'
  for(let i=aoi?-1:0;i<=(aoi?1:0);i++){
   const lens=group(head,i*.243,-.291,0)
   b(lens,navy,0,0,0,.189,.161,.232,.013)
   cy(lens,ink,0,-.132,0,.076,.142)
   for(let h of [-.106,-.146,-.19])ring(lens,steel,0,h,0,.077,.008)
   cy(lens,'#0c777a',0,-.207,0,.06,.015)
  }
  if(aoi)ring(head,white,0,-.471,0,.401,.024)
  for(let j of S){
   b(head,steel,0,-.361,j*.154,.125,.168,.048)
   b(head,white,0,-.434,j*.189,.637,.043,.116)
  }
  const line=b(m,'#1dc6aa',0,0,0,.015,.009,.767)
  on(u=>{head.position.x=-.678+1.356*u;stage.position.z=.252*Math.sin(u*4*pi);line.position.set(head.position.x,input==='foil'?1.079:input==='pcba'?1.293:1.192,stage.position.z)})
  return done('镜头沿横梁移动，载台横纵配合。亮线代表观察范围，未采集检测数据。')
 }
 if(match('38a-03','38a-04','38a-05')){
  bench();consoleAt()
  if(id==='38a-05'){
   for(let i=-2;i<=2;i++){
    const x=i*.712
    b(f,navy,x,1.774,-.418,.693,1.853,.764,.023)
    b(f,white,x,2.393,-.017,.652,.527,.069)
    b(f,ink,x,2.441,.024,.519,.243,.02)
    for(let j=0;j<3;j++){
     const y=1.01+j*.453
     b(f,steel,x,y,.194,.651,.064,.614)
     const pouch=sample(m,'cell');pouch.scale.setScalar(.375);pouch.rotation.y=-pi/2;pouch.position.set(x,y+.039,.143)
     const led=cy(m,green,x+.173,2.233+j*.043,.027,.016,.037,'z')
     for(let s of S)cy(f,copper,x+s*.088,y+.154,.415,.017,.186)
     on(u=>{const v=smooth((u-(i+2)*.052-j*.031)/.374);pouch.position.z=.181+.471*(1-v);led.visible=v>.995})
    }
   }
   return done('各通道的托盘分批入柜，灯光表示入位顺序。')
  }
  const seal=id==='38a-04'
  b(f,navy,0,.927,0,1.828,.174,1.362,.04)
  const item=sample(m,seal?'cell':'stack')
  item.scale.setScalar(.87)
  const top=bridge(1.36,2.473),jaw=group(m)
  for(let j of S){
   cy(f,steel,j*.92,1.661,0,.062,1.609)
   cy(jaw,navy,j*.92,0,0,.108,.228)
   b(f,alu,0,1.038,j*.519,1.61,.094,.118)
   b(jaw,seal?copper:steel,0,-.123,j*.519,1.61,.199,.118)
   b(jaw,navy,j*.682,-.122,0,.118,.199,1.049)
  }
  b(jaw,ink,0,0,0,2.112,.126,1.144)
  cy(jaw,steel,0,.441,0,.101,.89)
  cy(top,navy,0,.175,0,.189,.402)
  const skin=b(m,alu,0,1.408,0,1.229,.024,.844,.011)
  on((u,a)=>{item.position.y=1.022+(seal?0:.226*(1-smooth(u/.279)));jaw.position.y=2.052-(seal?.726:.588)*a;skin.visible=!seal;skin.position.y=1.859-.472*smooth((u-.12)/.192)})
  return done(seal?'观察两侧封边压条的闭合和回升，省略内部结构。':'观察叠片组落入工装及外覆层就位。')
 }
 if(id==='39a-01'){
  bench();consoleAt()
  b(f,navy,0,.953,0,2.38,.219,1.371,.021)
  const pcb=sample(f,'pcb');pcb.position.y=1.072
  const stencil=group(m)
  for(let s of S){
   b(stencil,alu,0,0,s*.586,2.078,.101,.113)
   b(stencil,alu,s*.976,0,0,.126,.109,1.129)
   b(f,ink,0,1.111,s*.728,3.605,.126,.064)
  }
  b(stencil,stencilGlass,0,0,0,1.863,.017,1.123)
  const head=bridge(1.523,2.042)
  b(head,navy,0,-.406,0,.203,.371,1.055)
  b(head,steel,0,-.664,0,.046,.239,.992).rotation.z=.319
  for(let i=-6;i<=6;i++)bolt(head,.113,-.462,i*.073,.011,'x')
  on(u=>{stencil.position.y=1.223+.188*(1-smooth(u/.178)+smooth((u-.82)/.18));head.position.x=-.751+1.502*smooth((u-.203)/.583);head.position.y=stencil.position.y+.777})
  return done('先落网板，刮刀横移，再抬网。透视钢网用于观察下方的焊盘。')
 }
 function funnel(x,y,z,r,c=kraft){
  const assembly=group(f);assembly.userData.mechanism='hopper'
  cy(assembly,steel,x,y,z,r,.46,'y',.243,16)
  cy(assembly,alu,x,y+.373,z,r,.286,'y',1,16)
  ring(assembly,ink,x,y+.511,z,r,.022)
  cy(assembly,c,x,y+.513,z,r*.956,.013)
  cy(assembly,navy,x,y-.263,z,r*.301,.106)
  for(let i=0;i<8;i++){
   const a=i*pi/4
   rod(assembly,ink,[x+r*.254*Math.sin(a),y-.219,z+r*.254*Math.cos(a)],[x+r*Math.sin(a),y+.226,z+r*Math.cos(a)],.01)
  }
 }
 function granular(x,y,z,h,c,r=.021){
  for(let j=0;j<13;j++){
   const o=cy(m,c,x+.045*Math.sin(j*3),y,z+.039*Math.cos(j*6),r,r*2,'x',.681,7)
   on((u,a,t)=>{o.position.y=y-(j*.081+t*.89)%1*h;o.visible=a>.086})
  }
 }
 function casing(x,y,z,w,h,d,n=1){
  b(f,blue,x,y,z,w,h,d,.033)
  for(let i=0;i<n;i++){
   const u=x+w*((i+.5)/n-.5),v=z+d*.5
   b(f,ink,u,y,v,w/n-.047,h-.067,.027)
   b(f,white,u,y,v+.023,w/n-.071,h-.091,.027,.012)
   for(const s of S)for(const j of S)bolt(f,u+s*(w/n*.5-.076),y+j*(h*.5-.079),v+.042,.012)
   for(let j=0;j<4;j++)b(f,ink,u,y-.053+j*.041,v+.04,w/n*.509,.014,.009)
   b(f,ink,u+w/n*.362,y,v+.057,.029,h*.238,.045)
  }
 }
 if(match('13a-02','13b-02','13b-04','13a-04','26a-03','30a-02','30a-05')){
  const rice=id==='13a-04',roller=match('13a-02','13b-02','13b-04')
  const col=id==='26a-03'?white:rice?pulp:kraft
  consoleAt()
  casing(-.29,.387,-.136,3.536,.751,1.438,3)
  const x=-.657
  if(roller){
   for(let j of S){
    const wheel=roll(m,x+j*.361,1.489,.343,1.072,id==='13a-02'?dark:steel,-.168)
    for(let i=0;i<(id==='13b-02'?36:12);i++){
     const a=i*pi/(id==='13b-02'?18:6)
     b(wheel,id==='13a-02'?ink:alu,.339*Math.cos(a),.339*Math.sin(a),0,.021,.021,1.049).rotation.z=a
    }
    on((u,a,t)=>wheel.rotation.z=t*(j===1?3.6:-2.182))
    for(let s of S){
     b(f,navy,x+j*.361,1.11,-.168+s*.698,.182,.734,.104)
     joint(f,x+j*.361,1.489,-.168+s*.696,.144)
     b(f,blue,x+s*.824,1.403,j*.514,.091,1.292,.076)
    }
   }
   funnel(x,2.443,-.193,.581,col)
   b(f,navy,x,2.063,-.166,1.914,.176,1.395,.024)
   granular(x,2.012,-.161,.539,col,.013)
   granular(x,1.329,-.161,.389,white,.012)
   b(f,steel,x,.872,-.166,1.619,.227,1.241)
   cy(f,blue,.991,1.714,-.277,.384,1.074)
   cy(f,alu,.991,.997,-.277,.382,.398,'y',.275)
   ring(f,ink,.991,2.232,-.277,.385,.024)
   pipe(f,steel,[[.991,2.257,-.277],[.991,2.728,-.277],[.093,2.728,-.277],[.093,2.144,-.277]],.098)
   motor(f,.967,1.126,.309,.201)
  }else{
   const rotor=group(m,-.323,1.43,-.186)
   cy(rotor,steel,0,0,0,.431,1.981,'x')
   for(let i=0;i<12;i++){
    const a=i*pi/6
    b(rotor,ink,0,.427*Math.sin(a),.427*Math.cos(a),1.927,.027,.026).rotation.x=-a
   }
   for(let s of S){
    const px=-.323+s*1.014
    cy(f,navy,px,1.43,-.186,.483,.107,'x')
    flange(f,px,1.43,-.186,.52,'x')
    b(f,blue,px,1.051,-.186,.197,.614,.883)
   }
   motor(f,1.214,1.421,-.186,.281,'x')
   b(f,navy,1.202,.936,-.186,.686,.336,.658)
   cy(f,steel,-1.217,1.983,-.194,.102,.392)
   if(id==='26a-03'){
    pipe(f,alu,[[-1.217,2.112,-.194],[-1.217,2.432,-.194],[.544,2.432,-.194],[.544,1.851,-.194]],.073)
    valve(-.204,2.432,-.194)
    face(.521,2.097,.035,.143)
   }else funnel(-1.217,2.451,-.194,.426,col)
   on(u=>rotor.rotation.x=u*12)
  }
  b(f,steel,-.609,.766,.769,.726,.061,.669).rotation.x=.349
  const goods=sample(m,output);goods.scale.setScalar(.583);goods.position.set(-.609,.087,1.366)
  b(f,ink,-.609,.039,1.366,1.033,.076,.619)
  granular(-.61,.612,1.116,.438,output==='paint'?white:alu)
  return done(roller?'料斗下方双辊差速对转，观察辊隙与下方出料。':'观察卧式主轴、筒体、进出料与驱动端，颗粒仅表示流向。')
 }
 if(match('13a-06','30a-06','42a-05')){
  consoleAt()
  const x=-.32
  for(let s of S){
   b(f,navy,x+s*.906,1.267,0,.174,2.534,.283)
   b(f,ink,x+s*.906,.051,0,.443,.091,.528)
   b(f,blue,x+s*.906,1.432,0,.299,.273,.319)
   cy(f,steel,x+s*.63,1.432,0,.041,.486,'x')
  }
  b(f,navy,x,2.543,0,2.241,.126,1.216)
  funnel(x,2.889,0,.674,id==='13a-06'?pulp:white)
  cy(f,steel,x,2.186,0,.389,.609,'y',.429)
  cy(f,ink,x,1.837,0,.178,.271)
  flange(f,x,1.899,0,.208)
  belt(f,0,.41,0,3.686,.944)
  const bag=group(m)
  b(bag,kraft,0,.413,0,.903,.807,.584,.131)
  b(bag,wet,0,.241,0,.907,.115,.591)
  cy(bag,pulp,0,.901,0,.214,.344,'y',1.61,16)
  for(let s of S)b(bag,white,0,.584,s*.291,.469,.178,.012)
  granular(x,1.719,0,.283,white)
  on(u=>{bag.scale.x=.718+.282*smooth(u/.71);bag.position.set(x+1.819*smooth((u-.77)/.23),.421,0)})
  return done('观察袋口位置、袋体充填和输送带送出，未模拟实际称重。')
 }
 if(id==='15a-03'){
  bench();consoleAt()
  cy(f,ink,0,.938,0,.895,.169)
  for(let j=0;j<24;j++){
   let a=j*pi/12
   rod(f,steel,[.276*Math.sin(a),1.036,.276*Math.cos(a)],[.851*Math.sin(a+.244),1.036,.851*Math.cos(a+.244)],.021)
  }
  const bowl=group(m)
  cy(bowl,blue,0,1.398,0,.468,.658)
  for(let h of [1.081,1.694])ring(bowl,alu,0,h,0,.478,.026)
  cy(bowl,'#56623b',0,1.734,0,.43,.023)
  cy(bowl,navy,0,1.82,0,.377,.069)
  cy(bowl,steel,0,2.044,0,.064,.476)
  b(bowl,navy,-.286,2.311,0,.692,.103,.151)
  b(bowl,navy,-.564,1.872,0,.084,.883,.137)
  for(let j=0;j<3;j++){
   const a=j*pi*2/3,x=1.117*Math.sin(a),z=.867*Math.cos(a)
   cy(f,navy,x,1.147,z,.104,.594)
   const crank=group(m,x,1.403,z)
   b(crank,steel,.136,0,0,.381,.079,.094)
   cy(crank,ink,.272,.053,0,.061,.144)
   rod(bowl,navy,[x,1.473,z],[x*.37,1.473,z*.37],.054)
   on(u=>crank.rotation.y=4*pi*u)
  }
  motor(f,-1.558,1.131,0,.197)
  on(u=>bowl.position.set(.272*Math.cos(4*pi*u),0,-.272*Math.sin(4*pi*u)))
  return done('三组曲柄同步回转，揉桶在有棱条的揉盘上做平面回旋。')
 }
 function rotor(x,y,z,r,len,c=steel,speed=1){
  const wheel=roll(m,x,y,r,len,c,z)
  for(const s of S){
   const v=z+s*(len*.5+.159)
   b(f,navy,x,(.84+y)/2,v,.122,Math.max(.026,y-.84),.097)
   cy(f,blue,x,y,v,.099,.127,'z')
   if(s===1)joint(f,x,y,v+.057,.094)
  }
  on(u=>wheel.rotation.z=speed*u*6/r)
  return wheel
 }
 function reel(x,y,z,r,len,c=white){
  const g=rotor(x,y,z,r,len,c,-.42);g.userData.mechanism='reel'
  for(let s of S)for(let j=2;j<=6;j++)ring(g,ink,0,0,s*(len/2+.001),j*r/6,.004,'z')
  return g
 }
 if(match('16d-01','17b-01','28a-01','17a-04','17a-05','17a-06','28a-04','28b-04','38b-01','17b-04','18a-01')){
  bench();consoleAt()
  if(id==='38b-01'){
   for(let j of S)casing(j*1.435,1.359,-.193,.782,1.037,1.113,1)
   cy(f,steel,0,1.672,-.214,.102,2.235,'x')
   const spindle=group(m,0,1.672,-.214)
   cy(spindle,ink,0,0,0,.366,1.66,'x')
   for(let s of S)cy(spindle,steel,s*.834,0,0,.471,.062,'x')
   for(let j=0;j<42;j++){
    let winding=ring(spindle,copper,j*.038-.777,0,0,.384,.019,'x')
    on(u=>winding.visible=j<=u*42)
   }
   const guide=group(m)
   cy(f,alu,0,1.256,.609,.046,2.788,'x')
   b(guide,blue,0,1.256,.609,.178,.198,.17)
   ring(guide,steel,0,1.511,.609,.074,.014,'z')
   rod(guide,copper,[0,1.509,.609],[0,1.993,.002],.016)
   on(u=>{guide.position.x=1.577*u-.777;spindle.rotation.x=42*2*pi*u})
   return done('丝杠方向的导线架随绕组进度移动，铜线逐圈覆盖芯模。')
  }
  if(match('17b-04','18a-01')){
   const r=id==='17b-04'?.39:.328
   reel(-1.265,1.284,0,r,1.29);reel(1.294,1.283,0,r,1.303,blue)
   rotor(-.583,2.164,0,.139,1.311);rotor(.593,1.261,0,.128,1.31)
   const strip=(x,y,X,Y)=>b(f,'#a7bcca',(x+X)/2,(y+Y)/2,0,Math.hypot(X-x,Y-y),.029,1.253).rotation.z=Math.atan2(Y-y,X-x)
   strip(-1.288,1.284+r,-.579,2.278);strip(-.579,2.278,.593,1.379);strip(.593,1.379,1.303,1.275+r)
   b(f,white,0,1.711,0,1.314,.092,1.191).rotation.z=-.655
   for(let j=0;j<8;j++){
    const seam=b(m,blue,0,0,0,.047,.015,1.223)
    on(u=>{const t=(j/8+u)%1;seam.position.set(-.573+1.157*t,2.305-.894*t,0)})
   }
   return done('观察放卷、斜面验布和重新收卷，横线用于跟踪布幅方向。')
  }
  const spinning=match('17a-04','17a-05'),warp=id==='17b-01',wind=match('17a-06','28a-04','28b-04')
  const n=spinning?8:wind?4:6
  b(f,navy,0,2.397,-.464,3.683,.151,.183)
  for(let j of S)b(f,ink,j*1.776,1.641,-.464,.122,1.652,.153)
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*3.357/n
   if(spinning){
    const s=group(m,x,.871,0)
    cy(s,ink,0,.53,0,.039,1.031)
    cy(s,id==='17a-04'?pulp:white,0,.451,0,.126,.695,'y',1.202)
    cy(s,blue,0,.082,0,.169,.056)
    const track=ring(m,steel,x,1.456,0,.176,.016)
    if(id==='17a-04')for(let j of S)rod(s,alu,[0,.962,0],[j*.192,.761,0],.018)
    else b(s,copper,.133,.571,0,.022,.363,.026)
    on(u=>{s.rotation.y=u*26;track.position.y=1.337+.293*Math.sin(u*13)})
    rod(f,white,[x,1.883,0],[x,2.231,-.47],.009)
    cy(f,alu,x,2.268,-.461,.081,.293,'x')
   }else if(wind){
    const g=reel(x,1.668,0,.316,.715,id==='28b-04'?white:pulp)
    const eye=ring(m,steel,x,2.091,0,.048,.009,'z')
    const line=cy(m,white,x,2.203,0,.008,.411)
    on(u=>{eye.position.z=line.position.z=.336*Math.sin(18*u);g.scale.x=g.scale.y=.53+.47*u})
    cy(f,steel,x,2.347,0,.025,1.052,'z')
   }else{
    for(let j=0;j<2;j++){
     const y=1.292+j*.644
     cy(f,ink,x,y,-.145,.031,.83,'z')
     cy(f,j?pulp:white,x,y,-.148,.213,.532,'z',.719)
     rod(f,white,[x,y,.116],[x*.771,2.272,.331],.007)
    }
    rod(f,white,[x*.771,2.272,.331],[x*(warp?.737:.478),1.227,.661],.009)
   }
  }
  if(!wind&&!spinning){
   for(let j=0;j<2;j++)b(f,ink,0,1.292+j*.644,-.56,3.578,.111,.092)
   cy(f,steel,0,2.282,.322,.038,3.536,'x')
   for(let s of S)b(f,navy,s*1.656,2.298,0,.063,.105,.965)
   const beam=group(m,0,1.193,.662)
   cy(beam,white,0,0,0,warp?.249:.149,2.743,'x')
   for(let s of S){
    cy(beam,blue,s*1.386,0,0,.306,.043,'x')
    b(f,navy,s*1.493,1.053,.659,.109,.416,.201)
    cy(f,steel,s*1.454,1.193,.662,.069,.207,'x')
   }
   on(u=>beam.rotation.x=-6*u)
  }
  return done(spinning?'观察纱锭回转和导纱环升降。':wind?'卷装直径逐渐增加，导纱眼在筒管长度内往返。':'观察多排筒子退绕与并列导纱。')
 }
 if(match('33a-01','28a-02','28a-03','28b-03','16d-02','17a-03')){
  bench();consoleAt()
  const wire=id==='33a-01',vertical=wire||id==='28a-02'
  if(vertical){
   for(let j=-2;j<=2;j++){
    const x=j*.701,r=wire?.304:.206
    const wheel=group(m,x,1.321,0)
    cy(wheel,navy,0,0,0,r,.626)
    for(let i=-3;i<=3;i++)ring(wheel,wire?steel:white,0,i*.061,0,r+.009,.012)
    b(wheel,gold,0,.313,0,.041,.023,r*1.78)
    cy(f,ink,x,.937,0,.309,.182)
    if(j<2){
     rod(f,wire?steel:white,[x,1.271,r],[x+.702,1.271,r],.013)
     b(f,alu,x+.35,1.271,r,.112,.143,.143)
    }
    on(u=>wheel.rotation.y=-u*(8+j))
   }
  }else{
   for(let i=-2;i<=2;i++){
    const x=i*.706
    for(let s of S)rotor(x,1.581+s*.194,0,.181,1.205,s===1?alu:ink,s*(1+i*.165))
   }
   for(let j=-10;j<=10;j++)rod(f,white,[-1.778,1.581,j*.055],[1.767,1.581,j*.055*(id==='17a-03'?.131:.94)],.008)
   if(id==='28b-03')for(let s of S)b(f,blue,0,2.023,s*.782,3.328,.098,.174)
  }
  return done(vertical?'观察相邻卷筒和中间导向件。':'上下牵伸辊相向旋转，沿辊列观察纤维束。')
 }
 function tableMotion(value,z=0,y=1.031,span=.685,scale=1){
  const p=sample(m,value);p.scale.setScalar(scale)
  on(u=>p.position.set(span*(smooth((u-.734)/.266)+smooth(u/.25)-1),y,z))
  return p
 }
 if(match('18a-02','19a-01','19b-01','21b-02','23a-01','23b-04','24b-01','27b-01','29a-03','29c-04','30b-04','35a-01','37a-02','41b-01','33b-01','14a-03','16b-01','16b-05','16d-04','19b-02','41a-02','41a-04','20a-05')){
  const shear=match('23a-01','23b-04','35a-01','33b-01','16b-01','14a-03','29c-04'),blade=match('16b-05','16d-04','19b-02','20a-05','41a-02','41a-04','27b-01')
  bench(4.034,2.104)
  consoleAt(1.837,1.329)
  b(f,dark,0,.912,0,3.869,.14,1.777,.029)
  for(let j=0;j<27;j++)b(f,ink,j*.14-1.82,.988,0,.092,.023,1.685)
  const obs=tableMotion(input,0,1.003,1.143,.891)
  const height=new T.Box3().setFromObject(obs).getSize(new T.Vector3()).y
  if(shear){
   const paper=match('23a-01','23b-04'),cheese=id==='14a-03'
   for(let s of S){
    casing(0,1.683,s*.939,.487,1.623,.181)
    b(f,ink,.244,1.613,s*.821,.046,1.361,.051)
   }
   b(f,navy,0,2.49,0,.596,.338,2.109,.041)
   const blade=group(m),clampBar=group(m)
   for(let j of S){
    cy(blade,steel,0,.438,j*.553,.048,.74)
    cy(f,navy,0,2.593,j*.553,.121,.479)
    cy(clampBar,steel,-.212,.532,j*.474,.027,.976)
   }
   b(clampBar,safety,-.212,.078,0,.119,.149,1.522)
   b(blade,blue,0,.223,0,.175,.211,1.592)
   if(cheese){
    for(let i=-5;i<=5;i++)cy(blade,steel,0,.085,i*.109,.011,.211)
   }else b(blade,alu,0,.052,0,.078,.234,1.522).rotation.x=paper?0:.047
   if(id==='23b-04')for(let j of S)b(blade,steel,0,.094,j*.383,1.251,.262,.038)
   for(let i=-5;i<=5;i++)bolt(blade,.094,.234,i*.129,.019,'x')
   on((u,a)=>{blade.position.y=1.793-.721*smooth((u-.34)/.152)*smooth((.676-u)/.125);clampBar.position.y=1.866-(.859-height)*smooth((u-.269)/.105)*smooth((.738-u)/.114)})
  }else if(blade){
   const y=1.096+height
   b(f,navy,0,1.461,-.94,.566,1.192,.144)
   cy(f,steel,0,y,-.354,.061,1.291,'z')
   motor(f,0,y,-.663,.211)
   for(let j=0;j<(id==='27b-01'?5:1);j++){
    const disc=roll(m,0,y,j*.237? .298:.311,.028,steel,j*.237-.16)
    ring(disc,alu,0,0,0,.309,.009,'z')
    on(u=>disc.rotation.z=-u*21)
   }
   for(let s of S)rotor(.812*s,1.116+height,0,.112,1.448,navy)
  }else{
   const head=bridge(1.647,2.26)
   const car=group(head)
   for(let s of S)cy(car,steel,s*.111,-.533,0,.037,.714)
   b(car,blue,0,-.774,0,.318,.349,.294,.034)
   cy(car,steel,0,-.993,0,.071,.168)
   if(id==='30b-04')cy(car,ink,0,-1.064,0,.051,.021,'x')
   else if(id==='37a-02')cy(car,copper,0,-1.086,0,.065,.126,'y',.393)
   else b(car,alu,0,-1.121,0,.032,.188,.077)
   b(head,navy,0,-.302,0,.329,.112,1.438)
   for(let s of S)cy(head,alu,s*.12,-.366,0,.023,1.417,'z')
   on((u,a)=>{
    const t=smooth((u-.31)/.361)
    head.position.x=.538*Math.sin(2*pi*t)
    car.position.z=.464*Math.cos(2*pi*t)
    car.position.y=.138+(height-.178)*smooth((u-.245)/.068)*smooth((.746-u)/.076)
   })
  }
  return done(shear?'压料后切刀下行，再复位放行。未计算材料断裂。':blade?'观察圆刀转动与送料路径，切口未做几何求交。':'观察横梁和滑台在板面上联动，轨迹为教学演示。')
 }
 if(match('34a-01','34b-01','34a-03','33b-03','20a-01','29a-04','35a-03','35b-01','21a-03','24a-01','24a-03')){
  bench(4.11,2.083)
  consoleAt()
  const milling=match('35a-03','35b-01','21a-03','24a-01','24a-03')
  const polish=match('34a-03','33b-03')
  for(let s of S){
   b(f,ink,0,.96,s*.442,3.881,.24,.227)
   b(f,steel,0,1.085,s*.442,3.892,.055,.142)
  }
  for(let s of S)b(f,blue,s*1.726,.973,.716,.114,.278,.159)
  cy(f,steel,0,1.043,.716,.053,3.549,'x')
  for(let j=-24;j<=24;j++)ring(f,ink,j*.064,1.043,.716,.055,.007,'x')
  if(milling){
   casing(0,1.74,-.747,1.151,1.744,.476)
   b(f,navy,0,2.557,-.347,.942,.437,1.344,.047)
   motor(f,0,2.961,0,.237,'y')
   const work=group(m)
   b(work,navy,0,1.173,0,1.919,.121,1.189)
   for(let i=-4;i<=4;i++)b(work,steel,0,1.251,i*.128,1.89,.057,.084)
   const item=sample(work,input)
   item.position.y=1.281;item.scale.setScalar(.787)
   const h=new T.Box3().setFromObject(item).max.y
   const spindle=group(m)
   const drill=id==='21a-03'
   for(let i=-1;i<=1;i++){
    const x=i*.258
    if(!drill&&i!==0)continue
    cy(spindle,steel,x,.499,0,.092,.667)
    cy(spindle,ink,x,.226,0,.111,.188,'y',.73,8)
    cy(spindle,alu,x,.079,0,.034,.159)
    b(spindle,gold,x,.047,.034,.041,.079,.009)
   }
   on((u,a)=>{work.position.x=1.571*u-.786;spindle.position.y=1.941-(1.926-h)*a;if(!drill)spindle.rotation.y=u*32})
  }else{
   const rubber=id==='29a-04',wood=id==='20a-01'
   const y=1.658
   for(let s of S){
    casing(s*1.506,1.487,-.178,.681,1.289,1.064)
    cy(f,ink,s*1.074,y,-.184,.273,.354,'x')
   }
   const stock=group(m,0,y,-.184)
   const r=rubber?.447:wood?.337:.246
   cy(stock,rubber?dark:wood?kraft:alu,0,0,0,r,1.621,'x')
   for(let s of S){
    cy(stock,navy,s*.876,0,0,.39,.154,'x')
    for(let j=0;j<3;j++){
     const a=j*2*pi/3
     b(stock,steel,s*.774,.312*Math.sin(a),.312*Math.cos(a),.147,.116,.163).rotation.x=-a
    }
   }
   for(let j=0;j<12;j++)ring(stock,wood?wet:ink,-.619+.113*j,0,0,r,.006,'x')
   const carriage=group(m)
   b(carriage,blue,0,1.209,.166,.641,.191,1.238)
   b(carriage,ink,0,1.423,.496,.311,.341,.313)
   if(polish||rubber){
    cy(carriage,polish?ink:alu,0,y,r+.049,.233,.235,'x')
    cy(carriage,steel,0,y,r+.049,.056,.548,'x')
   }else{
    b(carriage,steel,0,1.613,.363,.193,.113,.471)
    b(carriage,gold,0,1.628,r-.136,.077,.039,.129)
   }
   on(u=>{carriage.position.x=1.121*u-.559;stock.rotation.x=21*u})
  }
  return done(milling?'观察滑台进给与主轴下移。样件仅表示定位关系。':'观察主轴、三爪卡盘与沿床身移动的刀架或磨头。')
 }
 if(match('14b-04','15b-04','16c-05','16c-06','16c-07','18a-05','21a-05','24a-05','27a-04','27a-05','27b-04','40a-05','22b-04','22b-03','23a-05','23b-01','27b-02','27a-02','23b-03')){
  const wrap=match('14b-04','27b-04','27a-02','40a-05'),fold=match('22b-03','23a-05','23b-01','27b-02','23b-03')
  const strap=match('22b-04','21a-05')
  belt(f,0,.846,0,4.134,1.543);consoleAt()
  for(let s of S){
   b(f,steel,0,.989,s*.708,3.974,.077,.058)
   for(let i=-2;i<=2;i++)b(f,navy,i*.878,.879,s*.769,.046,.382,.051)
  }
  const item=tableMotion(input,0,.879,1.401,.72)
  const out=tableMotion(output,0,.879,1.401,.82)
  on(u=>{out.visible=u>=.719;item.visible=!out.visible})
  if(wrap){
   const blister=id==='27a-02'
   const frame=group(f,-.811,0,-.932)
   b(frame,navy,0,1.182,0,.273,2.364,.147)
   b(frame,blue,.421,2.283,0,1.387,.271,.189)
   const film=reel(-.932,2.222,0,.396,1.109,blister?alu:white)
   cy(f,steel,-.932,2.222,-.737,.059,.444,'z')
   rotor(-.21,1.828,0,.104,1.12)
   b(f,alu,-.509,2.121,0,.021,1.071,1.081).rotation.z=.921
   b(f,blister?steel:white,-.011,1.584,0,.023,.658,1.061).rotation.z=.561
   for(let s of S){
    b(f,blue,.821,1.283,s*.912,.204,1.822,.167)
    b(f,steel,.821,2.206,s*.441,.174,.119,.953)
   }
   const seal=group(m,.821,0,0)
   b(seal,navy,0,0,0,.207,.183,1.452)
   b(seal,copper,0,-.109,0,.133,.041,1.36)
   for(let s of S)cy(seal,alu,0,.462,s*.482,.031,.942)
   on((u,a)=>{seal.position.y=1.71-.678*a;film.scale.x=film.scale.y=1-.184*u})
   if(blister){
    for(let i=-4;i<=4;i++)for(let s of S)cy(f,white,-.912+i*.131,1.111,s*.463,.043,.027)
   }
  }else if(strap){
   for(let s of S)b(f,blue,0,1.175,s*.881,.209,2.341,.164)
   b(f,navy,0,2.329,0,.197,.198,1.891)
   const band=group(m)
   for(let s of S)b(band,ink,0,.492,s*.691,.057,.994,.03)
   b(band,ink,0,1,0,.057,.029,1.415)
   const r=id==='21a-05'?.209:.51
   band.position.y=.859
   on(u=>{const t=smooth((u-.345)/.336);band.scale.set(1,1.33-(1.33-r)*t,1.14-.641*t);band.position.x=out.position.x})
   b(f,navy,-.881,.241,1.211,.161,.479,.081)
   cy(f,steel,-.881,.436,1.036,.056,.511,'z')
   const roll=group(m,-.881,.436,.958)
   cy(roll,ink,0,0,0,.352,.187,'z')
   cy(roll,alu,0,0,0,.121,.238,'z')
   b(roll,gold,0,.19,.106,.024,.285,.024)
   on(u=>roll.rotation.z=-6*u)
  }else if(fold){
   for(let j of S){
    const arm=group(m,0,.892,j*.377)
    b(arm,id==='27b-02'?white:kraft,0,.01,j*.152,1.039,.017,.301)
    b(arm,navy,0,-.046,j*.156,.483,.077,.279,.018)
    cy(f,steel,0,.873,j*.377,.033,1.663,'x')
    on(u=>{arm.rotation.x=-j*2.79*smooth((u-.246)/.29)*smooth((.763-u)/.163);arm.children[0].visible=u>.212&&u<.719})
   }
   for(let i of [-1.267,1.267])rotor(i,1.176,0,.14,1.298)
   if(id==='23b-03')casing(-.576,1.454,-.891,1.428,1.083,.48,2)
  }else{
   const size=id==='16c-05'?.325:id==='16c-06'?.428:.579
   for(let s of S){
    b(f,blue,s*.682,1.284,-.974,.186,2.566,.185)
    b(f,navy,s*.682,2.514,0,.146,.171,2.137)
    b(f,navy,s*.682,1.258,.958,.149,2.533,.159)
   }
   b(f,alu,0,2.574,0,1.714,.137,.404)
   cy(f,navy,0,2.762,0,.159,.338)
   const picker=group(m)
   cy(picker,steel,0,.443,0,.064,.878)
   b(picker,blue,0,0,0,1.089,.139,.627,.026)
   for(let j of S)for(let s of S){
    cy(picker,steel,j*.351,-.111,s*.227,.028,.194)
    cy(picker,ink,j*.351,-.204,s*.227,.061,.041,'y',1.292)
   }
   const carton=group(m)
   for(let j of S){
    b(carton,kraft,0,1.116,j*.374,1.042,.486,.024)
    b(carton,pulp,j*.522,1.116,0,.024,.486,.738)
    const wing=group(m,0,1.363,j*.374)
    b(wing,kraft,0,0,j*.176,1.042,.023,.36)
    on(u=>{wing.visible=carton.visible=u>.27&&u<.719;wing.rotation.x=-j*pi*smooth((u-.388)/.268)})
   }
   on((u,a)=>{picker.position.y=2.08-(.942-size)*smooth((u-.232)/.107)*smooth((.493-u)/.136)})
  }
  return done(strap?'束带沿框架收拢，再随包件移出。':wrap?'卷材在导辊处改变方向，封合头往复，前后样品表示包装状态。':fold?'观察两侧折板内收与复位，折后物料沿带面送出。':'观察吸取头和两侧折盖动作，内部排布由包装前后的样件表示。')
 }
 if(match('16c-04','16d-05','18b-04','24b-04','27a-01','28a-05','33b-04','37b-04','40a-01','41a-01','41a-05','43a-01','27b-03','35b-04','39b-04','34a-05','41b-04','19a-05','15a-01','42a-01')){
  bench();consoleAt()
  if(id==='15a-01'){
   for(let i=0;i<3;i++){
    const layer=group(m,0,1.018+i*.467,0)
    b(layer,wet,0,0,0,3.304,.051,1.416)
    for(let s of S)b(layer,kraft,0,.054,s*.693,3.309,.101,.036)
    for(let j=0;j<76;j++){
     const leaf=cy(layer,j%2?'#577041':'#849458',Math.sin(j*31)*1.438,.047,Math.sin(j*4.527)*.562,.041,.018,'y',1,7)
     leaf.scale.z=.131;leaf.rotation.y=j*.945
    }
    on(u=>layer.position.x=.168*Math.sin(7*u+i))
   }
   for(let s of S)for(let j of S)b(f,navy,s*1.82,1.451,j*.718,.079,1.248,.097)
   return done('多层摊放架展示叶片在浅盘中的分布。')
  }
  if(id==='41b-04'){
   cy(f,ink,0,1.744,0,.031,1.777)
   cy(f,navy,0,.981,0,.124,.283)
   const cover=group(m,0,2.614,0)
   cy(cover,blue,0,-.5,0,.063,1,'y',16,10)
   for(let i=0;i<10;i++)rod(cover,alu,[0,0,0],[1.012*Math.cos(i*pi/5),-1,1.012*Math.sin(i*pi/5)],.012)
   on((u,a)=>cover.scale.set(.219+.781*a,1.359-.961*a,.219+.781*a))
   return done('观察伞面随撑开行程展开和收拢，未计算布料受力。')
  }
  const round=match('34a-05','28a-05','40a-01','43a-01','19a-05')
  if(round){
   const disk=group(m)
   cy(f,navy,0,.957,0,.679,.232)
   cy(disk,steel,0,1.109,0,.758,.087)
   const part=sample(disk,input);part.position.y=1.166
   for(let j=0;j<16;j++)bolt(disk,.702*Math.sin(pi*j/8),1.161,.702*Math.cos(pi*j/8),.018,'y')
   face(-1.129,1.893,.05,.241)
   cy(f,ink,-1.129,1.411,0,.039,1.133)
   b(f,steel,-.843,1.44,0,.562,.051,.072)
   if(id==='34a-05')cy(f,steel,-.462,1.44,0,.021,.358,'x')
   else b(f,navy,-.506,1.441,0,.203,.217,.308,.019)
   on(u=>disk.rotation.y=u*2*pi)
  }else{
   const panelTest=id==='39b-04'
   const specimen=sample(m,panelTest?'on':input);specimen.scale.setScalar(.876)
   b(f,ink,0,.944,0,2.371,.182,1.313,.036)
   for(let j of S)b(f,steel,0,1.078,j*.591,2.136,.086,.078)
   if(panelTest){
    const darkPanel=sample(m,input);darkPanel.scale.setScalar(.876);darkPanel.position.y=1.046
    on(u=>specimen.visible=!(darkPanel.visible=u<.398))
   }
   on(u=>{specimen.position.set(panelTest?0:.492*Math.sin(6.28*u),1.046,0)})
   const lamp=bridge(1.398,2.211)
   for(let s of S){
    b(lamp,ink,0,-.292,s*.331,.239,.103,.737)
    b(lamp,white,0,-.349,s*.338,.189,.026,.592)
   }
   on(u=>lamp.position.x=.806*Math.sin(6.28*u))
  }
  casing(1.531,1.465,-.477,.663,1.234,.561)
  return done(round?'样件随转台回转，侧边仪表表示观察位置。':'物件进入光源下方，展示检视路径，不判定产品质量。')
 }
 if(match('14a-04','19a-04','20a-04','20b-04','23a-04','27a-03','39b-02','42b-03','19a-03','29a-05','29c-03','38b-02','32b-02','40b-01','33a-02','33b-02')){
  const round=match('14a-04','29a-05','38b-02'),horizontal=match('32b-02','33a-02','42b-03')
  bench(4.067,2.171);consoleAt()
  if(horizontal){
   casing(-1.413,1.401,0,.907,1.053,1.267)
   for(let j of S)for(let s of S)cy(f,steel,.126,1.483+j*.406,s*.553,.048,2.56,'x')
   cy(f,navy,-.846,1.472,0,.261,.983,'x')
   flange(f,-.37,1.472,0,.337,'x')
   b(f,navy,1.398,1.434,0,.277,1.171,1.277)
   const ram=group(m)
   cy(ram,steel,-.405,1.472,0,.151,.944,'x')
   b(ram,ink,0,1.472,0,.126,.918,.911)
   const charge=sample(m,input)
   const product=sample(m,output)
   on((u,a)=>{
    ram.position.x=.167+.799*a
    charge.position.set(.717+.401*a,1.302,0);charge.scale.set(.726-.571*a,.544,.527)
    product.position.set(1.511+.331*a,1.442,0);product.scale.set(.575*a,.354,.366);product.visible=a>.08
   })
   return done('观察水平推杆、拉杆与模口两侧样件，变形过程为示意。')
  }
  const mat=match('20a-04','20b-04')?wet:id==='27a-03'?copper:navy
  const die=group(m)
  for(const j of S)for(const s of S){
   const x=j*1.211,z=s*.736
   cy(f,steel,x,1.721,z,.079,1.849)
   cy(die,blue,x,0,z,.123,.241)
   for(const y of [.947,2.556])cy(f,ink,x,y,z,.152,.174,'y',1,8)
   cy(f,steel,x,2.921,z,.114,.137,'y',1,6)
  }
  for(let y of [.946,2.739])b(f,blue,0,y,0,2.946,.241,1.931,.033)
  for(let s of S){
   const x=s*.688
   cy(f,navy,x,2.944,0,.221,.488)
   flange(f,x,3.174,0,.239)
   cy(die,steel,x,.639,0,.111,1.254)
   pipe(f,alu,[[x,3.158,0],[x,3.329,0],[s*1.556,3.329,0],[s*1.556,1.078,0]],.029)
  }
  b(die,ink,0,0,0,2.662,.149,1.661)
  if(round){
   for(let j of S){
    const p=j>0?die:f,y=j>0?-.167:1.161
    cy(p,steel,0,y,0,.71,.191)
    ring(p,ink,0,y+.094,0,.656,.021)
    for(let n=0;n<20;n++){
     let a=n*pi/10
     b(p,navy,.713*Math.sin(a),y,.713*Math.cos(a),.029,.166,.061).rotation.y=a
    }
   }
  }else{
   for(let j of S)b(f,ink,0,1.146,j*.646,2.047,.144,.064)
   b(die,mat,0,-.138,0,1.991,.128,1.198,.013)
   if(id==='33b-02')b(die,steel,0,-.212,0,1.714,.102,.102).rotation.x=pi/4
   if(id==='29c-03'||id==='27a-03')for(let j=-3;j<=3;j++)for(let s of S)cy(die,alu,j*.259,-.229,s*.241,.079,.077)
   if(id==='20a-04')for(let j=0;j<3;j++){
    const layer=b(m,steel,0,0,0,2.022,.051,1.277)
    on((u,a)=>layer.position.y=1.534+j*.139-.189*a)
   }
  }
  const work=sample(m,input),result=sample(m,output)
  const base=round?1.264:1.076
  const maxH=Math.max(...[work,result].map(p=>new T.Box3().setFromObject(p).max.y))
  const sy=Math.min(.783,.46/maxH)
  for(let p of [work,result]){p.position.y=base;p.scale.set(.816,sy,.816)}
  const low=base+maxH*sy+(round?.283:.285)
  on((u,a)=>{die.position.y=2.254-(2.254-low)*a;work.visible=u<.501;result.visible=!work.visible})
  return done('上下模由四角导柱定位，样件在闭模期间切换，未计算内部应力。')
 }
 if(match('40a-02','40a-03')){
  const full=id==='40a-03'
  bench();consoleAt()
  const zoom=full?1.56:2.05
  function part(parent,name,desc,look,offset){
   const q=group(parent,0,full?1.033:.881,0)
   q.userData.split=offset
   q.userData.guide=[name,desc,look]
   q.scale.setScalar(zoom)
   return group(q)
  }
  const jig=part(f,'定位座','承托样件并保持轴线与定位中心对齐。','识别底部止口和两侧定位块。',[0,0,0,0])
  cy(jig,ink,0,full?-.056:.026,0,full?.37:.31,full?.114:.097)
  for(const s of S){
   b(jig,navy,0,full?.036:.083,s*(full?.324:.264),.216,.188,.082,.009)
   cy(jig,steel,0,full?.038:.088,s*(full?.374:.314),.039,.045,'z',1,6)
  }
  if(full){
   housing(part(f,'表壳与活接','两侧接管与中部计量腔连通，前方剖开以观察机芯。','查看六角活接与表壳的位置关系。',[-.85,.38,0,.17]),true)
   const seal=part(m,'密封圈','环形密封件位于计量腔与上部组件的结合面。','对照表壳止口，示意模型不表示密封性能。',[.91,.49,0,.13])
   ring(seal,dark,0,.279,0,.26,.011)
   on(u=>seal.position.y=.39*(1-smooth(u/.34)))
  }
  const rotor=part(m,'叶轮组件','流动的水推动叶轮。叶轮转动通过磁耦合传给上方的干式计数机构。','叶轮和计数机构之间有隔板，转动演示不代表测量值。',[0,.41,.57,.16])
  impeller(rotor)
  const drive=part(m,'隔板与传动齿轮','隔板把水与上部计数机构隔开。齿轮对改变传动速度，图中省略其余轮系。','留意两只齿轮的相对转向。',[0,1.02,-.12,.07])
  const wheels=transmission(drive)
  const dial=part(m,'计数器与表盘','计数机构累积转动并在表盘上显示。这里保留字轮窗口和指针的位置。','指针只演示传动响应。是否合格要查看表号对应的测试记录。',[0,1.63,0,0])
  const needle=register(dial)
  on(u=>{
   const drop=full?.63*(1-smooth((u-.26)/.45)):0
   rotor.position.y=drop
   drive.position.y=drop+(full?0:.32*(1-smooth(u/.37)))
   dial.position.y=drop+(full?0:.53*(1-smooth((u-.34)/.36)))
   const phase=smooth((u-.72)/.28)*2*pi
   rotor.rotation.y=wheels[0].rotation.y=phase
   wheels[1].rotation.y=-phase*10/18
   needle.rotation.y=-phase*.2
  })
  return done(full?'机芯落入剖开的表壳，注意活接、止口和密封圈。':'叶轮、传动机构和表盘分层对齐，末段演示传动响应。')
 }
 if(match('19b-04','21a-04','21b-04','34a-04','34b-03','43a-04','21b-01','34b-02','35b-02','37b-03','38b-03','40b-02','43a-03','43a-02','40b-03','39b-03','35b-03','35a-05','38b-04','37b-02','35a-02','41a-03','24b-03','42b-02')){
  bench();consoleAt()
  const hoist=match('35b-03','35a-05','38b-04','42b-02'),magnet=id==='42b-02',vertical=match('34a-04','40b-02','40b-03')
  const weld=match('35a-02','37b-02')
  b(f,ink,0,.886,0,3.163,.082,1.512)
  for(let i=-6;i<=6;i++)b(f,steel,i*.232,.943,0,.158,.048,1.435)
  for(let s of S)for(let j of S){
   const x=s*.936,z=j*.557
   b(f,navy,x,1.048,z,.209,.163,.174)
   cy(f,steel,x,1.146,z,.048,.094)
   b(f,safety,x-s*.089,1.204,z,.269,.033,.111)
   bolt(f,x,1.236,z,.028,'y')
  }
  const head=bridge(1.719,hoist?3.116:2.451)
  const jaw=group(m),rigging=[]
  if(hoist){
   const drum=roll(head,0,.247,0.162,.519,alu)
   for(let j=-4;j<=4;j++)ring(head,ink,0,.247,j*.052,.166,.011,'z')
   for(let s of S){
    const cable=cy(m,ink,0,0,.17*s,.015,1)
    rigging.push(u=>{const t=smooth((u-.299)/.341);cable.position.x=head.position.x;cable.position.y=(2.894+jaw.position.y)*.5;cable.scale.y=2.894-jaw.position.y;drum.rotation.z=t*5})
   }
   if(magnet)cy(jaw,safety,0,0,0,.343,.169)
   else for(let j of S)rod(jaw,ink,[0,0,0],[.51*j,-.236,0],.023)
  }else{
   for(let s of S)cy(jaw,steel,s*.089,.399,0,.038,.823)
   cy(head,navy,0,-.444,0,.149,.543)
   if(weld){
    cy(jaw,copper,0,-.169,0,.033,.274)
    cy(jaw,ink,0,-.057,0,.082,.18)
    pipe(head,ink,[[0,-.353,0],[.256,-.217,0],[.251,.234,0],[0,.343,0]],.036)
   }else if(id==='41a-03'||id==='24b-03'){
    funnel(-1.128,2.874,0,.401,white)
    pipe(f,alu,[[-1.128,2.56,0],[-1.128,2.404,-.491],[0,2.404,-.491],[0,2.426,-.161]],.067)
    cy(jaw,steel,0,-.124,0,.071,.307)
   }else if(vertical){
    cy(jaw,navy,0,-.092,0,.176,.161)
    cy(jaw,steel,0,-.198,0,.032,.16)
   }else for(let s of S){
    b(jaw,steel,s*.261,-.121,0,.071,.244,.306)
    b(jaw,navy,s*.229,-.237,0,.114,.046,.317)
   }
  }
  b(jaw,blue,0,0,0,.677,.103,.389,.014)
  const before=sample(m,input),after=sample(m,output)
  const sc=vertical?1.031:hoist?.849:.891
  for(const p of [before,after]){p.scale.setScalar(sc);p.position.y=.978}
  const h=Math.max(...[before,after].map(p=>new T.Box3().setFromObject(p).max.y))
  if(vertical){
   cy(f,ink,0,.979,0,.484,.121)
   before.position.y=after.position.y=1.051
   face(-1.148,1.623,0,.199);cy(f,steel,-1.148,1.231,0,.037,.768)
  }
  if(id==='43a-02'||id==='34b-02'||id==='43a-03')for(let s of S){
   cy(f,navy,s*1.093,1.379,0,.17,.438,'x')
   b(f,blue,s*1.209,1.19,0,.263,.439,.366)
   cy(f,steel,s*.852,1.381,0,.081,.231,'x')
  }
  on((u,a)=>{
   const x=weld?.918*u-.459:hoist?-.627*(1-smooth(u/.464)):0
   head.position.x=jaw.position.x=x
   const height=hoist?2.583:1.946
   jaw.position.y=height-(height-h-(vertical?.352:.292))*a
   if(hoist){
    const land=smooth((u-.42)/.183)
    jaw.position.y=2.573-(2.573-h-(magnet?.092:.24))*land*smooth((.932-u)/.219)
    before.position.set(x,.978+Math.max(0,2.573-h-(magnet?.092:.24))*(1-land),0)
    for(const move of rigging)move(u)
   }
   before.visible=u<(hoist?.618:.552);after.visible=!before.visible
  })
  return done(hoist?'观察吊具沿横梁移动、下降、回升。装配结果由工件切换表示。':weld?'定位夹具固定样件，焊头沿接合位置移动。':'观察工装定位、组件进给和装配前后对照。')
 }
 if(match('13b-01','25b-01','28b-01','16c-01','22b-01','23b-02','26a-01','29c-01','31b-01','42b-01','42b-04','33a-04','34a-02','14a-05','16b-04','16b-08')){
  consoleAt()
  if(match('33a-04','34a-02','14a-05','16b-04','16b-08')){
   const cheese=id==='14a-05',bin=id==='16b-04'||id==='16b-08'
   const n=cheese?5:bin?2:3
   for(let j of S)for(let s of S){
    b(f,blue,s*1.623,1.364,j*.73,.154,2.72,.151)
    for(let i=0;i<12;i++)bolt(f,s*1.623,.216+i*.207,j*.816,.014)
   }
   for(let j of S)rod(f,steel,[-1.621,.246,-.73*j],[1.621,2.58,-.73*j],.021)
   for(let i=0;i<n;i++){
    const y=.204+i*2.423/n
    b(f,ink,0,y,0,3.252,.117,1.468)
    const tray=group(m,0,y+.113,0)
    b(tray,cheese?kraft:navy,0,0,0,2.925,.092,1.314)
    if(bin){
     for(let s of S){
      b(tray,steel,0,.414,s*.616,2.953,.796,.074)
      b(tray,navy,s*1.449,.413,0,.061,.792,1.193)
     }
     const leaves=b(tray,input==='flake'?wet:kraft,0,.188,0,2.809,.272,1.102)
     on((u,a)=>{leaves.scale.y=.279+.454*a;leaves.position.y=.049+leaves.scale.y/2})
    }else for(let j=-1;j<=1;j++){
     const load=sample(tray,output)
     load.position.set(j*.913,.058,0);load.scale.setScalar(cheese?.46:.551)
    }
    on((u,a)=>tray.position.z=i===1?.669*a:0)
   }
   return done(bin?'柜体收纳分层物料，跟随抽出层查看其中的物料。':'货架托盘抽出，区分不同批次的暂存位置。')
  }
  if(match('22b-01','23b-02')){
   bench()
   for(let i=-1;i<=1;i++){
    const x=i*1.104
    for(let s of S)b(f,ink,x+s*.468,1.192,0,.044,.677,1.07)
    for(let n=0;n<13;n++)b(f,id==='22b-01'?pulp:white,x,.874+n*.035,0,.851,.029,1.043)
    const arm=group(m,x,0,0)
    b(arm,navy,0,0,0,.621,.102,.867)
    for(let s of S){
     cy(arm,steel,s*.199,-.133,0,.029,.272)
     cy(arm,ink,s*.199,-.272,0,.076,.046)
     cy(arm,steel,s*.211,.254,0,.036,.457)
    }
    const page=b(arm,white,0,-.309,0,.848,.023,1.027)
    on(u=>{const t=(u+(i+1)/3)%1;arm.position.y=1.627+.292*Math.sin(pi*t);page.visible=t<.82;page.position.z=.974*smooth((t-.248)/.492)})
   }
   for(let s of S)b(f,navy,s*1.751,1.586,0,.101,1.508,.198)
   b(f,blue,0,2.289,0,3.632,.201,.273)
   return done('每组吸头按相位差抬起顶层纸片，向前交接。')
  }
  if(match('13b-01','25b-01','28b-01','16c-01')){
   const count=id==='28b-01'?3:2,r=count===2?.595:.42
   belt(f,0,.488,0,3.94,.93)
   for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*3.291/count
    funnel(x,1.329,0,r)
    cy(f,alu,x,2.251,0,r,1.339)
    cy(f,steel,x,3.021,0,r*.291,.223,'y',3.43)
    for(let j=0;j<5;j++)ring(f,ink,x,1.659+j*.302,0,r,.017)
    for(let s of S)for(let j of S)b(f,navy,x+s*r*.705,.869,j*.603,.071,1.721,.077)
    for(let j of S)b(f,blue,x,1.653,j*.432,r*1.609,.119,.45)
    cy(f,ink,x,.947,0,.123,.166)
    granular(x,.872,0,.349,id==='25b-01'?ink:kraft)
    pipe(f,steel,[[x,3.09,0],[x,3.359,0],[x,3.359,-.93],[x,.508,-.93]],.063)
    flange(f,x,3.211,0,.099)
   }
   return done('立仓下方收口与给料口连接，颗粒落至下方输送带。')
  }
  const heavy=id.startsWith('42b')||id==='31b-01'
  const y=heavy?.25:.875
  if(!heavy)bench()
  for(let j of S)for(let s of S){
   cy(f,steel,s*1.465,y+.064,j*.642,.124,.141)
   cy(f,navy,s*1.465,y+.132,j*.642,.152,.052)
   if(heavy)b(f,ink,s*1.465,.126,j*.642,.441,.254,.318)
  }
  const pan=group(m)
  b(pan,steel,0,0,0,3.569,.139,1.661,.021)
  for(let i=-5;i<=5;i++)b(pan,ink,i*.289,.073,0,.027,.008,1.453)
  for(let s of S)b(pan,safety,0,.111,s*.787,3.548,.098,.056)
  if(id==='31b-01'){
   cy(pan,ink,0,.583,0,.671,.762,'y',.772)
   for(let i=0;i<4;i++)ring(pan,steel,0,.306+i*.21,0,.576+i*.038,.028)
  }
  const item=sample(pan,input);item.scale.setScalar(heavy?1.204:1.004)
  item.position.y=id==='31b-01'?.929:.092
  b(f,ink,-1.449,.861,-.889,.092,1.721,.093)
  b(f,navy,-1.449,1.811,-.884,.921,.394,.171,.017)
  b(f,dark,-1.449,1.811,-.789,.791,.298,.033)
  for(let i=0;i<8;i++){
   const seg=b(m,green,-1.739+.08*i,1.807,-.757,.043,.12,.013)
   on((u,a)=>seg.visible=i<7*a)
  }
  on((u,a)=>{pan.position.y=y+.262-.042*a;item.position.y=(id==='31b-01'?.929:.092)+.241*(1-a)})
  return done('秤台下方四个支点承载，显示条随载荷状态变化，位移已夸张。')
 }
 if(match('14b-03','30b-03','32b-04','39a-04','15a-04','16e-05','20a-02','35a-04','37a-01')){
  const spray=id==='35a-04'||id==='37a-01',n=spray?2:id==='39a-04'?5:3
  belt(f,0,.82,0,4.149,1.453);consoleAt()
  const part=sample(m,input);part.scale.setScalar(.672)
  on(u=>part.position.set(-1.614+3.228*u,.862,0))
  const w=3.18/n
  for(let j=0;j<n;j++){
   const x=w*(j-(n-1)/2)
   casing(x,1.494,-.884,w-.017,1.488,.342)
   b(f,white,x,2.294,0,w-.028,.276,2.101,.021)
   b(f,navy,x-w/2,1.533,.909,.066,1.498,.091)
   if(!spray){
    const glass=ovenGlass
    b(f,glass,x,1.514,.922,w-.06,1.207,.026)
    for(let y of [.951,2.094])b(f,navy,x,y,.927,w,.058,.053)
    b(f,alu,x,2.288,1.059,w*.691,.119,.014)
    b(f,ink,x,2.286,1.071,w*.593,.053,.013)
    for(let s of S)cy(f,j===n-1?blue:copper,x+s*w*.221,2.049,0,.023,1.344,'z')
   }
   cy(f,navy,x,2.539,-.297,.229,.273)
   ring(f,ink,x,2.718,-.297,.214,.019)
   const fan=group(m,x,2.674,-.297)
   for(let i=0;i<6;i++){
    const wing=group(fan);wing.rotation.y=i*pi/3
    b(wing,alu,.118,.016,0,.176,.023,.072,.009).rotation.x=.421
   }
   for(let i=-3;i<=3;i++)b(f,ink,x+i*.053,2.727,-.297,.014,.016,.418)
   on(u=>fan.rotation.y=u*16)
  }
  b(f,navy,1.581,1.516,.921,.081,1.389,.106)
  if(spray){
   const guns=group(m)
   b(guns,blue,0,1.902,0,.175,.183,1.367)
   for(let j=-2;j<=2;j++){
    cy(guns,steel,0,1.749,j*.239,.039,.166)
    cy(guns,sprayMist,0,1.476,j*.239,.013,.381,'y',11)
   }
   on(u=>guns.position.x=.722*Math.sin(u*14))
  }
  return done(spray?'喷头横向往返，透明锥体表示覆盖区域。':'半透明观察侧展示各段输送空间和顶部风机，未模拟温度场。')
 }
 if(match('14a-02','14b-01','29a-01','29b-01','26b-01')){
  const cheese=id==='14a-02',knead=id==='14b-01',rubber=id==='29a-01'
  consoleAt()
  casing(-1.53,1.031,-.176,.888,2.03,1.292)
  if(cheese||knead||rubber){
   feet(f,.334,-.043,2.778,1.801,.546)
   b(f,steel,.332,.677,0,2.651,.194,1.514,.089)
   for(let s of S){
    b(f,alu,.336+s*1.267,1.181,0,.117,.945,1.49,.042)
    b(f,s===1?vatGlass:steel,.335,1.173,s*.723,2.546,.953,.049)
    b(f,ink,.337,1.678,s*.722,2.637,.087,.112)
   }
   const medium=b(m,rubber?dark:cheese?'#efe4be':pulp,.321,.838,0,2.412,.148,1.338,.039)
   for(let s of S){
    const rotor=group(m,.309,1.197,s*.339)
    cy(rotor,steel,0,0,0,.079,2.926,'x')
    cy(f,ink,1.686,1.197,s*.339,.146,.122,'x')
    for(let i=0;i<12;i++){
     const frame=group(rotor,i*.182-1,0,0)
     frame.rotation.x=i*(cheese?.027:.513)
     if(cheese){
      b(frame,steel,0,0,0,.018,.609,.022)
      for(let j of S)b(frame,steel,0,j*.284,0,.182,.016,.016)
     }else b(frame,rubber?ink:alu,0,0,0,.208,.596,.136,.044)
    }
    on(u=>rotor.rotation.x=s*u*(cheese?4:10))
   }
   if(rubber){
    funnel(.334,2.219,0,.541,dark)
    b(f,navy,.334,1.796,0,1.816,.219,1.616)
   }else motor(f,-1.531,2.264,0,.206,'x')
   on((u,a)=>medium.scale.y=.162+.165*a)
  }else{
   const tank=group(f,.296,0,0)
   cy(tank,steel,0,.59,0,.892,.704,'y',.254)
   for(let s of S)for(let j of S)cy(tank,ink,.554*j,.437,.547*s,.056,.875)
   const shell=mesh(tank,alu,new T.CylinderGeometry(.887,.887,1.396,64,1,true,.981,4.461),0,1.621,0)
   shell.geometry.userData.release=true
   for(let y of [.936,2.307])ring(tank,ink,0,y,0,.895,.044)
   b(tank,navy,0,2.384,0,2.008,.143,.327)
   motor(tank,0,2.782,0,.234,'y')
   const mixer=group(m,.296,0,0)
   cy(mixer,steel,0,1.574,0,.056,1.713)
   for(let h of [1.201,1.816])b(mixer,ink,0,h,0,1.442,.115,.106)
   for(let s of S)b(mixer,steel,s*.673,1.574,0,.082,.926,.098)
   const charge=cy(m,id==='26b-01'?green:white,.296,1,0,.856,.326)
   on((u,a)=>{mixer.rotation.y=14*u;charge.scale.y=.322+.489*a;charge.position.y=.949+charge.scale.y/2})
   pipe(f,alu,[[-1.452,2.019,0],[-1.452,2.671,0],[-.315,2.671,0],[-.315,2.299,0]],.061)
   flange(f,-1.45,2.329,0,.126)
  }
  return done(cheese?'横置双轴带动栅格式切割架回转，前侧剖开显示槽内结构。':rubber||knead?'观察双转子相向转动和槽内物料位置。':'观察锚式搅拌器、锥底与上部驱动。')
 }
 if(match('16c-02','16c-03','16d-03','33a-03','21a-02','14b-02','29a-02','31a-05','16e-03','20b-03','22b-02','23a-02','24a-04','16e-04','17b-02','20a-03','23a-03','24a-02')){
  const sticks=match('16c-02','16d-03','16c-03')
  const print=match('22b-02','23a-02','24a-04')
  const coat=match('16e-04','17b-02','20a-03','23a-03','24a-02')
  const mill=match('31a-05','29a-02')
  bench(4.126,2.126,.84);consoleAt(1.801,1.34)
  if(sticks||id==='33a-03'||id==='21a-02'){
   casing(0,1.307,-.611,3.838,.923,.616,4)
   b(f,ink,0,1.093,.104,3.606,.462,.776)
   if(id==='33a-03'){
    b(f,steel,0,1.391,-.141,2.981,.331,.173)
    const die=group(m,0,1.393,.285)
    b(die,blue,0,0,0,1.616,.341,.362)
    for(let i=-14;i<=14;i++)b(die,steel,i*.051,0,-.19,.032,.31,.031).rotation.z=.176
    const screw=group(m)
    cy(screw,steel,0,1.522,0,.089,.379)
    cy(screw,ink,0,1.748,0,.157,.086,'y',1,6)
    on(u=>{die.position.x=1.222*u-.611;screw.position.x=die.position.x*.5;screw.rotation.y=8*u})
   }else if(id==='21a-02'){
    const plank=tableMotion(input,.023,1.346,1.129,.83)
    for(let i=-4;i<=4;i++){
     cy(f,navy,i*.363,1.418,.521,.131,.173)
     cy(f,steel,i*.363,1.528,.521,.055,.062)
    }
    cy(f,white,-1.404,1.821,-.492,.382,.126)
    b(f,wet,0,1.371,.371,3.212,.067,.017)
   }else{
    const join=id==='16c-03'
    reel(-1.366,2.138,-.653,.362,.269,white)
    b(f,white,-1.021,1.805,-.201,.116,1.336,.012).rotation.x=-.911
    for(let j=-2;j<=2;j++){
     const x=.531*j
     if(join){
      const drum=rotor(x,1.671,.149,.249,.581,steel,j%2?1:-1)
      for(let i=0;i<12;i++)cy(drum,white,.252*Math.sin(i*pi/6),.252*Math.cos(i*pi/6),0,.028,.41,'z')
     }else{
      b(f,blue,x,1.387,.131,.224,.123,.454)
      ring(f,alu,x,1.528,.139,.066,.016,'x')
     }
    }
    if(!join){
     cy(f,white,0,1.526,.139,.044,3.668,'x')
     for(let j=0;j<6;j++){
      const mark=cy(m,id==='16d-03'?steel:wet,0,1.526,.139,.046,.038,'x')
      on(u=>mark.position.x=-1.714+3.451*((u+j/6)%1))
     }
    }
   }
  }else{
   const color=id==='31a-05'?steel:id==='29a-02'?dark:id==='14b-02'?pulp:input==='plank'?kraft:white
   const n=print?3:2
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*(print?1.292:1.988),r=print?.218:.298
    const drum=rotor(x,1.624+r,0,r,1.201,print?[blue,copper,ink][i]:mill?steel:navy,1)
    rotor(x,1.564-r,0,r,1.201,alu,-1)
    if(mill||print)rotor(x,1.652+3*r,0,r,1.19,print?ink:steel,-1)
    if(mill)for(let s of S){
     for(let j of S)b(f,blue,x+s*.403,1.732,j*.777,.154,1.761,.214)
     b(f,navy,x,2.656,s*.777,1.024,.163,.239)
     cy(f,steel,x,2.846,s*.777,.123,.271)
    }
    if(id==='14b-02')for(let j=0;j<12;j++)for(let s=-2;s<=2;s++){
     const a=j*pi/6
     cy(drum,wet,r*Math.sin(a),r*Math.cos(a),s*.197,.066,.019).rotation.z=-a
    }
   }
   b(f,color,0,1.595,0,3.932,.048,1.048)
   if(coat){
    b(f,ink,0,1.184,0,1.212,.363,1.185)
    b(f,id==='23a-03'?white:wet,0,1.37,0,1.154,.013,1.143)
    rotor(0,1.392,0,.181,1.02,steel,-1)
    rotor(0,1.852,0,.226,1.123,navy,1)
    if(id==='23a-03')reel(-.479,2.284,0,.251,1.04)
   }
   if(id==='20b-03'||id==='16e-03'){
    funnel(0,2.451,0,.516,id==='20b-03'?kraft:white)
    for(let s of S)b(f,steel,0,1.51,s*.678,.093,1.36,.073)
    b(f,ink,0,2.122,0,.416,.081,1.481)
    granular(0,2.085,0,.452,kraft)
   }
   for(let i=0;i<8;i++){
    const x=b(m,id==='14b-02'?wet:print?blue:ink,0,1.621,0,.061,.008,.873)
    on(u=>x.position.x=3.756*((i/8+u)%1)-1.878)
   }
  }
  return done(sticks?'观察连续成形段或转鼓交接处，省略内部参数。':print?'各组印刷滚筒依次与纸幅接触。':'观察材料经过导向、辊面及接收位置。')
 }
 if(match('21a-01','29b-04','32b-01','32b-03','37b-01')){
  const sheet=id==='21a-01',tube=id==='29b-04'||id==='37b-01'
  bench(4.116,2.018);consoleAt()
  for(let j=-6;j<=6;j++){
   const x=j*.306
   if(j)rotor(x,1.029,0,.114,1.174,steel,.371)
  }

  for(let j of S){
   const part=group(m)
   if(sheet)b(part,kraft,j*.782,1.212,0,1.559,.132,1.216)
   else if(tube){
    const tubeWall=mesh(part,id==='29b-04'?blue:steel,new T.CylinderGeometry(.166,.166,1.554,48,1,true),j*.782,1.308,0)
    tubeWall.geometry.userData.release=true;tubeWall.rotation.z=pi/2
    for(let q of [0,1])ring(part,steel,j*(.008+1.548*q),1.308,0,.156,.011,'x')
   }else cy(part,alu,j*.782,1.289,0,.151,1.551,'x')

   for(let k of S){
    const clamp=group(m,j*.552,1.26,0)
    b(clamp,ink,0,0,0,.269,.255,.162,.021)
    b(clamp,blue,0,-.169,k*.117,.272,.114,.474)
    on((u,a)=>clamp.position.z=k*((sheet?.919:.598)-.204*a))
   }
   on(u=>part.position.x=j*.379*smooth((u-.79)/.21))
  }
  const head=bridge(1.429,2.604)
  const saw=group(m)
  cy(saw,alu,0,0,0,.384,.035,'x',1,64)
  for(let i=0;i<42;i++){
   const a=i*pi/21
   b(saw,steel,0,.387*Math.sin(a),.387*Math.cos(a),.036,.045,.049).rotation.x=.391-a
  }
  cy(saw,navy,0,0,0,.108,.147,'x')
  const drive=group(m)
  motor(drive,-.341,0,0,.182,'x')
  b(drive,blue,-.332,.299,0,.273,.479,.221)
  b(head,steel,-.332,-.289,0,.099,.858,1.771)
  on((u,a)=>{
   const down=smooth((u-.193)/.149)*smooth((.792-u)/.135)
   saw.position.y=drive.position.y=2.079-.593*down
   saw.position.z=drive.position.z=sheet?1.349*smooth((u-.342)/.315)-.675:0
   saw.rotation.x=u*26
  })
  return done('滚道支承工件，夹具合拢，锯片退回之后两段分开。')
 }
 if(match('31a-04','31b-04','32a-05','29b-03','30b-02','42a-04','25b-03','30a-04')){
  const cast=id==='31a-04'||id==='31b-04',al=id==='32a-05',wash=id==='42a-04',glass=id==='30b-02',tube=id==='29b-03'
  const hot='#cf6532'
  consoleAt()
  if(cast){
   const wide=id==='31a-04'
   for(let j of S){
    b(f,navy,-1.466,1.403,j*.779,.172,2.746,.168)
    b(f,ink,-.936,2.513,j*.788,1.837,.14,.186)
    b(f,steel,-.368,1.26,j*.779,.134,2.466,.138)
   }
   b(f,ink,-1.078,2.737,0,1.697,.367,1.361,.059)
   b(f,hot,-1.078,2.927,0,1.461,.036,1.155)
   for(let n of wide?[0]:[-.362,.362]){
    const width=wide?1.106:.228
    b(f,copper,-1.172,2.174,n,.341,.528,width+.139)
    b(f,hot,-1.172,2.215,n,.191,.734,width)
    const curve=new T.CatmullRomCurve3([new T.Vector3(-1.172,1.432,n),new T.Vector3(-1.052,.945,n),new T.Vector3(-.611,.717,n),new T.Vector3(.12,.681,n),new T.Vector3(1.914,.681,n)])
    for(let i=0;i<34;i++){
     const seg=b(m,i<16?hot:'#914e39',0,0,0,.108,.145,width)
     on(u=>{const t=(i+u*5)%34/34;seg.position.copy(curve.getPointAt(t));const d=curve.getTangentAt(t);seg.rotation.z=Math.atan2(d.y,d.x)})
    }
    b(f,hot,-1.172,1.624,n,.191,.425,width)
   }
   for(let j=-2;j<=5;j++){
    const x=.26+j*.313
    const roll1=roll(m,x,.483,.121,1.269,steel)
    on(u=>roll1.rotation.z=-u*4.14)
    for(let s of S)b(f,ink,x,.243,s*.712,.114,.489,.113)
   }
   return done(wide?'观察中间包下方的宽板坯由垂直段转入水平辊道。':'两股方坯通过弧形段送至出坯辊道。')
  }
  feet(f,0,0,3.989,1.742,.38)
  b(f,ink,0,.599,0,3.954,.347,1.633,.044)
  for(let j of S){
   b(f,navy,0,.96,j*.803,3.948,.481,.087)
   for(let i=-5;i<=5;i++)b(f,steel,i*.349,.869,j*.863,.063,.689,.044)
  }
  if(wash||glass||tube){
   b(f,glass?steel:'#558d99',0,.909,0,3.837,.261,1.514)
   if(wash){
    for(let j of S){
     const paddles=group(m,j*.879,1.243,0)
     cy(paddles,steel,0,0,0,.061,1.864,'z')
     for(let i=0;i<3;i++)b(paddles,alu,0,0,0,.079,.746,1.251).rotation.z=i*pi/3
     on(u=>paddles.rotation.z=-u*5)
     joint(f,j*.879,1.243,.892,.14)
    }
    for(let i=0;i<38;i++){
     const chip=b(m,i%2?white:green,0,1.055,.634*Math.sin(i),.086,.018,.067)
     on(u=>chip.position.x=3.682*((u+i*.061)%1)-1.837)
    }
   }else{
    if(tube){
     cy(f,blue,0,1.103,0,.127,4.167,'x')
     for(let j of S)rotor(j*1.543,1.411,0,.181,.797)
    }else b(f,'#89b8b4',0,1.086,0,4.071,.058,1.186)
    for(let j=-2;j<=2;j++){
     const mark=b(m,alu,0,1.121,tube?.125:0,.029,.009,tube?.026:1.131)
     on(u=>mark.position.x=3.813*((u+(j+2)*.2)%1)-1.913)
    }
   }
  }else{
   for(let i=0;i<12;i++){
    const cart=group(m)
    b(cart,navy,0,.908,0,.296,.164,1.371)
    if(al)b(cart,alu,0,1.038,0,.211,.127,1.155,.031)
    else for(let j=-2;j<=2;j++)cy(cart,j%2?ink:wet,0,1.067,j*.226,.122,.142,'y',.681,6)
    on(u=>cart.position.x=3.638*((u+i/12)%1)-1.818)
   }
   if(!al)for(let j=-2;j<=2;j++)pipe(f,steel,[[j*.572,1.133,-.78],[j*.572,1.859,-.78],[j*.572,1.859,.804],[j*.572,1.133,.804]],.059)
  }
  return done(wash?'桨轮转动时，漂浮碎片随槽面移动。':tube?'管材经过冷却槽，由两端辊组承接。':'观察长槽中连续物料或分列承载模具的运动。')
 }
 if(match('13a-01','13a-03','13b-03','15a-05','16e-01','25b-04','13a-05','33a-05')){
  const camera=id==='13a-05',boltSort=id==='33a-05'
  if(camera||boltSort){
   bench();consoleAt()
   funnel(-1.394,2.182,0,.422,camera?white:steel)
   for(let s of S)b(f,navy,-1.397,1.363,s*.433,.088,1.038,.079)
   const incline=group(f,-.473,1.534,0)
   incline.rotation.z=-.37
   b(incline,alu,0,0,0,2.266,.087,1.054)
   for(let i=-4;i<=4;i++)b(incline,ink,0,.064,i*.129,2.198,.047,.014)
   const scanner=bridge(.892,2.448)
   scanner.position.x=.169
   for(let j=-3;j<=3;j++){
    b(scanner,blue,0,-.412,j*.139,.147,.481,.119)
    cy(scanner,ink,0,-.672,j*.139,.051,.127)
   }
   for(let j=0;j<37;j++){
    const reject=j%7===1
    const part=cy(m,boltSort?steel:reject?wet:white,0,0,0,.028,boltSort?.133:.066,'x',1,8)
    on(u=>{const t=(u*2+j/37)%1;part.position.set(-1.417+2.969*t,1.989-1.138*t+.366*Math.max(0,t-.69),(j%7-3)*.129+(reject?Math.max(0,t-.65)*2.33:0))})
   }
   for(let s of S)b(f,navy,1.179,.94,s*.414,1.171,.166,.722,.032)
   return done('分槽送料后进入检测区，分流由预设样件决定，不执行真实识别。')
  }
  const hopper=id==='25b-04',flour=id==='13b-03'
  for(let n=0;n<(flour?3:2);n++){
   const y=1.249+n*.211
   const spout=group(f,1.775,y,-.168)
   spout.rotation.z=-.328
   b(spout,steel,0,0,0,.507,.041,1.267)
   for(let j of S)b(spout,ink,0,.057,j*.62,.511,.114,.033)
  }
  if(hopper||flour){
   b(f,white,0,2.237,-.189,2.877,.139,1.495)
   for(let i of S)for(let j of S)b(f,navy,1.38*i,1.571,-.193+j*.734,.043,1.271,.042)
   pipe(f,alu,[[.613,2.267,-.164],[.613,2.831,-.164],[1.327,2.831,-.164],[1.327,2.831,-1.119],[1.327,.471,-1.119]],.106)
  }
  if(id==='13a-01'||id==='16e-01'){
   casing(-.021,1.932,-1.074,1.227,.776,.374)
   for(let j of S)cy(f,steel,.331*j,1.561,-1.106,.041,1.923)
  }
  return augment('筛面末端分层料槽分别承接不同高度的物料。')
 }
 if(match('15a-02','16b-02','16b-03','16b-06','16b-07','20b-02','42a-02','30a-03')){
  const kiln=id==='30a-03',dry=match('16b-06','20b-02','30a-03')
  const feed=match('16b-03','16b-07')
  for(let s of S){
   b(f,blue,s*1.574,1.949,.313,.269,.076,.021)
   for(let i=0;i<5;i++)b(f,steel,s*1.574,1.165+i*.089,.324,.217,.034,.027)
  }
  if(dry||id==='42a-02'||id==='15a-02'){
   const x=kiln?1.496:1.247
   pipe(f,steel,[[1.599,1.77,-.196],[1.599,2.394,-.196],[1.599,2.394,-1.039],[x,2.394,-1.039],[x,2.74,-1.039]],.107)
   cy(f,navy,x,2.564,-1.039,.293,.77)
   cy(f,steel,x,2.033,-1.039,.291,.421,'y',.323)
   cy(f,ink,x,1.108,-1.039,.099,1.442)
   cy(f,alu,x,3.097,-1.039,.121,.404)
   for(let h of [2.267,2.856])ring(f,steel,x,h,-1.039,.292,.021)
   if(kiln)for(let j=0;j<3;j++){
    const h=3.398-j*.402
    cy(f,blue,-.88+j*.718,h,-1.041,.244,.522)
    cy(f,alu,-.88+j*.718,h-.431,-1.041,.244,.348,'y',.233)
    cy(f,ink,-.88+j*.718,(h-.511)/2,-1.041,.066,h-.511)
   }
  }else{
   pipe(f,steel,[[-1.527,1.557,.171],[-1.527,2.326,.171],[1.588,2.326,.171],[1.588,1.89,.171]],.039)
   valve(.251,2.326,.171)
   face(.846,2.465,.172,.119)
   if(feed)funnel(1.59,2.612,-.362,.349,id==='16b-03'?wet:pulp)
  }
  return augment(dry?'观察筒体外缘托轮和出口侧的分离器。':'观察筒体和端部进出料连接。')
 }
 if(match('17a-01','17a-02','20b-01','30a-01','32a-01','42a-03')){
  if(id==='17a-02'){
   for(let j of S)for(let i=-4;i<=4;i++)cy(f,alu,j*1.09+i*.031,2.186,0,.019,1.139,'z')
   motor(f,-1.113,1.162,-1.131,.175)
  }else{
   const bin=group(f,-.278,.924,.432)
   bin.rotation.z=-.074
   b(bin,alu,0,0,0,1.551,.054,.269)
   for(let s of S)b(bin,navy,s*.733,.083,0,.059,.193,.263)
   for(let i=-4;i<=4;i++)b(f,ink,i*.177-.26,1.985,.398,.096,.066,.027)
   const x=1.242
   casing(x,1.872,-.218,.671,.569,.914)
   pipe(f,steel,[[x,2.109,-.273],[x,2.537,-.273],[x,2.537,-1.017],[x,.435,-1.017]],.074)
   if(id==='42a-03'||id==='17a-01')cy(f,white,x,2.547,-1.017,.229,.439)
  }
  return augment('观察辊组周围的传动端、收集或导向机构。')
 }
 if(match('14a-01','26b-03','26a-02','26a-04','15b-01','16e-02','26b-02','15b-02','15b-03','26a-05','26b-04')){
  if(match('15b-01','16e-02','26b-02','15b-02')){
   const n=id==='15b-02'?5:3
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*(n===3?.908:.581)
    pipe(f,steel,[[x,.754,-.318],[x,.754,.364],[x,.544,.364]],.044)
    flange(f,x,.754,.22,.072,'z')
   }
   pipe(f,steel,[[-1.627,.754,.368],[1.546,.754,.368],[1.546,.318,.368]],.054)
   valve(1.318,.754,.368)
   if(id==='26b-02')face(-1.48,1.042,.368,.131)
  }else if(match('15b-03','26a-05','26b-04')){
   for(let j of S){
    const x=j*1.477
    cy(f,steel,x,1.317,.181,.023,.752)
    b(f,navy,x,1.516,.149,.085,.123,.171)
    cy(f,green,x,1.519,.241,.023,.027,'z')
    cy(f,steel,x,1.009,.187,.019,.082,"x")
   }
   for(let i=0;i<16;i++)bolt(f,Math.cos(i*pi/8)*.529,2.664,-.43+Math.sin(i*pi/8)*.529,.014,'y')
   if(id==='26a-05'){
    cy(f,white,-1.524,2.151,-1.153,.213,.826)
    for(let s of S)flange(f,-1.524,2.151+s*.371,-1.153,.245)
    pipe(f,alu,[[-1.524,2.545,-1.153],[-1.524,2.904,-1.153],[-1.097,2.904,-1.153]],.041)
   }
  }else{

   const x=1.549
   pipe(f,steel,[[1.064,.887,-.334],[x,.887,-.334],[x,.887,-.944],[x,1.958,-.944],[1.062,1.958,-.944],[1.062,1.958,-.361],[1.062,1.781,-.361]],.047)
   flange(f,x,1.307,-.944,.087)
   if(id==='26a-04'||id==='14a-01'){
    b(f,steel,.954,1.331,.296,.814,.048,.369)
    for(let j=-1;j<=1;j++)cy(f,white,.963+j*.214,1.468,.321,.074,.221)
   }
  }
  return augment('前部管件与仪表用于识别设备连接位置。')
 }
 function augment(extra){return {extra}}
 if(match('31a-06','17b-03')){
  if(id==='31a-06'){
   motor(f,1.086,1.914,-1.096,.222)
   for(let s of S){
    b(f,navy,1.088,1.515,s*.924,.263,1.978,.088)
    b(f,steel,1.088,1.977,s*.981,.053,.989,.041)
    b(f,ink,1.089,2.531,s*.91,.353,.163,.287)
   }
   for(let i=0;i<6;i++)cy(f,steel,-.59+i*.183,1.373,0,.078,1.224,'z')
  }else{
   for(let s of S){
    b(f,blue,1.647*s,1.163,.139,.142,.328,.207)
    cy(f,steel,s*1.588,1.351,-.239,.051,.223,'x')
    cy(f,navy,s*1.694,1.351,-.239,.071,.099,'x',1,6)
   }
   for(let j=-6;j<=6;j++)cy(f,steel,j*.219,1.231,-.199,.014,.168,'x')
  }
  return augment(id==='31a-06'?'观察卷径增加与两侧导向立柱。':'观察引纬口与钢筘间的位置关系。')
 }
 if(match('28b-02','29b-02','29c-02')){
  if(id==='28b-02'){
   for(let j=0;j<5;j++)ring(f,steel,-.835,1.747+j*.065,-.302,.297,.015)
   for(let j of S){
    cy(f,navy,-.835+.311*j,1.228,-.301,.062,.596,'z')
    for(let i=0;i<4;i++)cy(f,alu,-.836+j*.261,.926+i*.084,-.303,.017,.562,'z')
   }
  }else{
   for(let j of S){
    b(f,ink,1.656,1.056,-.319+j*.411,.082,.575,.116)
    if(j===1)cy(f,alu,1.656,1.188,-.319,.066,.857,"z")
    if(j===1&&id==='29c-02')cy(f,alu,1.656,1.476,-.319,.066,.847,'z')
   }
   if(id==='29b-02')for(let j of [1.376,1.443])ring(f,copper,j,1.374,-.317,.136,.027,'x')
  }
  return augment('观察出口附近的导向结构。')
 }
 if(match('25b-02','30b-01','31a-01','31a-02','31a-03','31b-03','32a-04','31b-02','32a-03','32a-02')){
  if(id==='32a-02'){
   for(let j of S)for(let i=0;i<5;i++){
    const x=j*1.712
    b(f,navy,x,.507+i*.557,-1.061,.178,.146,.206)
    cy(f,steel,x,.524+i*.557,-1.061,.056,.654)
   }
   rail(f,-1.82,1.813,-1.342,3.636)
  }else if(id==='25b-02'||id==='32a-03'){
   for(let i=-3;i<=3;i++){
    const x=i*.45
    if(id==='25b-02'){
     pipe(f,ink,[[x,2.311,-.393],[x,2.776,-.393],[x,2.776,-1.003]],.073)
     flange(f,x,2.567,-.393,.108)
     for(let h of [1.469,1.956])b(f,steel,x,h,.159,.311,.051,.078)
    }else{
     b(f,copper,x,2.513,-.393,.083,.388,.131)
     for(let s of S)bolt(f,x,2.537+s*.074,-.322)
    }
   }
   if(id==='25b-02')cy(f,steel,0,2.776,-1.003,.117,3.657,'x')
   else b(f,copper,0,2.686,-.393,3.659,.197,.197)
  }else if(id==='30b-01'||id==='31a-01'){
   for(let j of S){
    b(f,ink,1.823*j,1.507,-.827,.074,2.934,.079)
    b(f,ink,j*1.364,2.834,-.651,1.066,.094,.472)
   }
   for(let h of [1.223,2.713]){
    const band=ring(f,steel,0,h,-.254,h>2?.517:.863,.066)
    if(id==='31a-01')band.userData.split=h>2?[0,1.32,0,0]:[0,.35,0,.21]
   }
   if(id==='31a-01')for(let i=0;i<10;i++){
    const a=i*pi/5
    const cap=group(f,.914*Math.sin(a),1.219,-.254+.914*Math.cos(a))
    cap.rotation.y=a
    cap.userData.split=[.87*Math.sin(a),.35,.87*Math.cos(a),.1]
    cy(cap,copper,0,0,0,.071,.381,'z')
    cy(cap,ink,0,0,.194,.104,.04,'z')
    if(precise){
     ring(cap,steel,0,0,.171,.092,.01,'z')
     cy(cap,copper,0,0,.22,.062,.022,'z')
     cy(cap,ink,0,0,.233,.041,.007,'z',1,24)
     for(let j=0;j<6;j++)cy(cap,alu,.083*Math.sin(j*pi/3),.083*Math.cos(j*pi/3),.221,.01,.016,'z',1,6)
    }
   }
  }else{
   if(id==='31b-02'||id==='31b-03'){
    b(f,navy,0,1.891,-1.167,.265,3.731,.239)
    b(f,blue,0,3.712,-.624,.377,.241,1.428)
    if(id==='31b-03')for(let j=-1;j<=1;j++)cy(f,ink,j*.196,3.086,0,.059,1.104)
   }else if(id==='31a-02'){
    cy(f,steel,0,3.116,-.226,.093,1.571)
    for(let h of [3.162,3.729])flange(f,0,h,-.226,.129)
    b(f,ink,0,3.897,-.777,.248,.134,1.376)
    b(f,navy,0,2.106,-1.321,.146,3.671,.174)
   }else{
    motor(f,1.557,1.171,-.291,.218,'y')
    cy(f,ink,1.553,.721,-.296,.137,.502)
    cy(f,steel,1.376,1.477,-.297,.162,.458,'x')
   }
  }
  return augment('查看支承、外部连接及上部结构。')
 }
}
