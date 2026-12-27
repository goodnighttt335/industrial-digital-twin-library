import {meterSample} from './meter.js'
import {group,b,cy,pi,ring,rod,pipe,motor,ink,navy,blue,trim,white,steel,alu,dark,safety,gold,green,kraft,pulp,wet,water,batch} from './kit.js'
export const tint={milk:'#fff6df',water,curd:'#f6e3a7',powder:'#ecddbb',dough:'#d6ae72',leaf:'#76a453',tea:'#587a3d',leaves:'#be8032',shred:'#b57430',flake:'#d7a14d',grain:'#d89d44',rice:'#fff5d9',brown:'#bd8046',riceMix:'#dbb66f',rock:'#867e77',sand:'#ceae7e',pellets:'#cfdfed',chips:kraft,rubber:dark,paint:'#49a7db',soap:'#6bc7ab',oil:'#483222',amber:'#b96a21',coal:'#343c49',hot:'#ff6226',lava:'#ff7a26',liquid:alu,flakes:'#41a3bb',scrap:'#597185',fiber:white,cotton:white,pills:white}
const sides=[-1,1]
export function sample(parent,key){
 const p=group(parent)
 const box=(...a)=>b(p,...a),cyl=(...a)=>cy(p,...a),loop=(...a)=>ring(p,...a)
 const one=(...k)=>k.includes(key)
 function wheel(x,y,z,r){
  cyl(dark,x,y,z,r,.146,'z');cyl(steel,x,y,z,r*.64,.169,'z')
  cyl(ink,x,y,z,r*.3,.176,'z')
 }
 function can(x,z,color,h=.47,r=.112){
  cyl(color,x,h/2,z,r,h);cyl(color,x,h+.043,z,r*.59,.09,'y',1.66)
  cyl(navy,x,h+.102,z,r*.48,.06);cyl(white,x,.23,z,r*1.012,.139)
 }
 if(one('rawPulp','cleanPulp')){
  cyl(steel,0,.068,0,.548,.139)
  cyl(key==='rawPulp'?'#a36d3d':'#d4a371',0,.174,0,.521,.127)
  for(let j=0;j<49;j++){
   const h=j*2.4,r=Math.sqrt(j)*.066
   box(key==='rawPulp'&&j%4===0?dark:j%2?'#f2ce99':'#bc7c41',Math.sin(h)*r,.241+j%4*.004,Math.cos(h)*r,key==='rawPulp'?.113:.054,.011,key==='rawPulp'?.035:.014).rotation.y=h
  }
  loop(alu,0,.247,0,.545,.031)
 }else if(one('wetPaper','dryPaper')){
  const col=key==='wetPaper'?wet:pulp
  for(let j=0;j<17;j++){
   const x=(j-8)*.082
   box(col,x,.064+(j>12?.013*(j-12)**2:0),0,.087,.035,.949).rotation.z=j>12?Math.atan(.318*(j-12)):0
  }
  if(key==='wetPaper')for(let j=0;j<11;j++)cyl(water,-.489+.07*j,.087,Math.cos(j*7)*.363,.021,.014)
 }else if(key==='paperRoll'){
  cyl(kraft,0,.456,0,.456,.984,'z',1,64)
  for(let s of sides){
   cyl('#e4b479',0,.456,s*.493,.455,.014,'z',1,64)
   for(let j=0;j<14;j++)loop(kraft,0,.456,s*.502,.117+j*.024,.004,'z')
  }
  cyl(ink,0,.456,0,.094,1.015,'z')
 }else if(one('water','milk','paint','soap','oil','amber','lava','liquid')){
  const col=tint[key]
  cyl(col,0,.159,0,.384,.301);loop(steel,0,.315,0,.394,.025)
  cyl(steel,0,.035,0,.414,.07)
  for(let j of sides)box(ink,j*.403,.17,0,.043,.268,.116)
 }else if(key in tint){
  for(let i=0;i<35;i++){
   const x=(i%7-3)*.15,z=(Math.floor(i/7)-2)*.145,y=.065+.076*Math.cos(i*.92)**2
   let color=key==='riceMix'&&i%2?white:tint[key]
   if(one('grain','brown','rice','riceMix','pellets','pills','powder','sand','curd')){
    cyl(color,x,y*.5,z,.079,y,'y',1,8)
   }else if(one('cotton','fiber','dough')){
    cyl(color,x*.83,y,z*.81,.154,y*2,'y',.81,10)
   }else{
    let thin=one('tea','leaf','leaves','shred','flake','chips','flakes')
    let o=box(color,x,thin?.061:y*.5,z,.158,thin?.038:y,key==='shred'?.025:.107)
    o.rotation.set(.21*Math.sin(i),i*.72,thin?.48*Math.cos(i):0)
   }
  }
 }else if(one('bottle','detergent','bottles','clear')){
  for(let j of [-1,0,1])for(let i of sides)can(j*.31,i*.15,key==='detergent'?green:trim)
 }else if(key==='bucket'){
  cyl(white,0,.32,0,.33,.64,'y',.91);cyl(blue,0,.649,0,.345,.06);cyl(blue,0,.31,0,.323,.31)
 }else if(one('sack','box','parcel','pack','flatpack','bale','bundle','compressed')){
  const h=key==='flatpack'?.22:key==='parcel'?.32:.6,col=key==='compressed'?steel:key==='sack'?white:one('pack','parcel')?'#e4cb97':kraft
  if(one('bale','bundle'))for(let j=0;j<7;j++)box(j%2?kraft:pulp,0,.045+j*.085,0,1.17,.078,.78,.012)
  else box(col,0,h/2,0,1.16,h,.781,key==='sack'?.115:.024)
  for(let j of sides)box(one('bundle','bale')?ink:navy,j*.355,h*.5,0,.049,h+.014,.796)
  box(white,0,h*.5,.406,.38,h*.47,.012)
  for(let j=0;j<8;j++)box(ink,-.13+j*.032,h*.49,.415,j%3?.009:.019,h*.24,.008)
 }else if(one('paper','board','wet','web','colorpaper','card','printboard','folded','blank','bookblock','book','gauze')){
  for(let j=0;j<5;j++)box(one('card','board','folded','printboard','wet')?(j%2?kraft:pulp):white,0,.016+j*.035,0,1.23,.032,.83)
  if(one('colorpaper','printboard','book')){
   box(navy,0,.182,0,1.22,.026,.82)
   for(let j=0;j<4;j++)box(j?white:gold,0,.199,(j-2)*.136,.8-j*.09,.008,.067)
  }
 }else if(one('coil','cloth','warp','yarn','spool','log')){
  const col=one('yarn','spool','warp')?'#e1d9b8':key==='cloth'?blue:key==='log'?wet:steel
  for(let i of (key==='yarn'?[-.34,.34]:[0])){
   const r=key==='yarn'?.282:.377
   cyl(col,i,r,0,r,.845,'z')
   for(let j=0;j<10;j++)loop(key==='log'?kraft:alu,i,r,0,r*j*.086,.009,'z').position.z=.427
   cyl(key==='log'?pulp:ink,i,r,0,.093,.88,'z')
  }
 }else if(one('cheese','biscuit','cookie','trays','blister')){
  if(key==='cheese')cyl('#ffbe4d',0,.17,0,.417,.33)
  else{
   if(one('trays','blister'))box(steel,0,.022,0,1.126,.044,.758,.017)
   for(let i=-1;i<2;i++)for(let j of sides)cyl(key==='cookie'?kraft:key==='biscuit'?'#ebc68b':white,i*.359,.085,j*.181,.147,.095)
  }
 }else if(one('rod','sticks','pencils','colored','bar','tubes','pipe','profile','cable','terminal','tow','wire','harness','tufts','shaft','rotor','rivet','bolt','bolts')){
  if(one('bar','shaft','rotor','rivet','bolt')){
   cyl(steel,0,.195,0,.079,1.28,'x')
   if(key==='rotor')cyl(navy,0,.195,0,.21,.587,'x')
   if(one('rivet','bolt'))cyl(alu,.48,.195,0,.162,.187,'x',1,6)
   if(key==='bolt')for(let j=0;j<13;j++)loop(dark,-.56+j*.052,.195,0,.08,.01,'x')
  }else{
   for(let i=-3;i<=3;i++){
    const col=key==='colored'?[safety,blue,green][(i+3)%3]:one('wire','terminal','harness','cable')?'#dc7131':one('pencils')?kraft:one('profile','tubes','bolts')?steel:one('pipe')?navy:white
    cyl(col,0,.074,i*.114,.052,1.28,'x')
    if(one('pipe','tubes'))cyl(dark,0,.074,i*.114,.038,1.289,'x')
    if(one('terminal','harness','sticks'))cyl(key==='sticks'?pulp:steel,.513,.074,i*.114,.055,.239,'x')
   }
   if(key==='harness')for(let j of sides)box(ink,j*.556,.086,0,.175,.156,.819)
  }
 }else if(one('shirt','fabric','patch','leather','hide','shell','canopy','foam','cushion')){
  const col=one('leather','hide')?wet:key==='foam'?'#f4db9b':blue
  box(col,0,.038,0,1.1,one('foam','cushion')?.288:.072,.714,.028)
  if(key==='shirt')for(let j of sides)box(col,-.35,.042,j*.414,.417,.063,.34).rotation.y=-j*.41
 }else if(one('upper','shoe','shoes')){
  for(let z of key==='shoes'?[.22,-.22]:[0]){
   box(ink,0,.05,z,1,.1,.354,.047);box(wet,0,.16,z,.937,.226,.34,.11);box(wet,-.245,.299,z,.42,.22,.34,.109)
  }
 }else if(one('bag','handbag')){
  box(wet,0,.273,0,.93,.551,.4,.08);loop(wet,0,.5,0,.254,.039,'z')
  if(key==='handbag')box(gold,0,.29,.205,.17,.092,.022)
 }else if(one('plank','woodstack','panel','chipboard','drill','groove','plate','steelpart','slab','strip','billet','plastic','glass','tread','foil','stack','cell','base','panelcar')){
  const col=one('plank','woodstack','panel','chipboard','drill','groove')?kraft:one('slab','strip')?'#e36525':key==='tread'?dark:one('plastic','glass')?trim:alu
  let n=key==='stack'?7:key==='woodstack'?4:1,h=one('cell','slab','base')?.26:key==='foil'?.018:n>1?.055:.085
  box(col,0,h/2,0,1.34,h,.85,.009)
  for(let j=1;j<n;j++)box(j%2?ink:col,0,h*(j+.5)+j*.004,0,1.32,h,.84)
  if(one('drill','groove','tread'))for(let j=-2;j<=2;j++)key==='drill'?cyl(ink,j*.22,h,0,.035,.006):box(key==='tread'?steel:wet,j*.217,h,0,.035,.01,.77)
  if(one('cell','stack'))for(let j of sides)box(j===1?steel:wet,.724,.126,.24*j,.14,.032,.12)
  if(key==='panelcar')for(let j of sides)box(steel,0,.19,j*.377,1.28,.315,.067)
 }else if(one('frame','sofa','cabinet')){
  const col=key==='sofa'?blue:wet
  box(col,0,.143,0,1.31,.191,.73,.034);box(col,0,.39,-.312,1.31,.48,.14,.03)
  for(let j of sides)box(col,j*.59,.28,0,.15,.56,.71,.036)
  if(key==='cabinet'){box(kraft,0,.57,0,1.31,.114,.74);box(kraft,0,.32,0,.084,.48,.74)}
 }else if(key==='toy'){
  for(let [x,y,r] of [[0,.28,.29],[0,.66,.22],[-.19,.81,.09],[.19,.81,.09],[-.28,.38,.117],[.28,.38,.117]])cyl(kraft,x,y,0,r,.24,'z')
  for(let j of sides)cyl(dark,j*.078,.68,.132,.026,.026,'z')
 }else if(one('meterKit','meterCore','watermeter')){
  meterSample(p,key)
 }else if(key==='buckles'){
  for(const x of [-.32,0,.32])for(const z of [-.17,.17]){
   for(const s of sides){
    box(gold,x+s*.112,.035,z,.026,.041,.233)
    box(gold,x,.035,z+s*.105,.224,.041,.024)
   }
   box(alu,x,.058,z,.022,.02,.213)
  }
 }else if(one('ring','bearing','tire','winding')){
  const col=key==='tire'?dark:key==='winding'?'#b46831':steel
  for(let j=-3;j<=3;j++)loop(col,0,.42,j*.043,.338,key==='tire'?.092:.052,'z')
  if(key==='bearing'){
   loop(ink,0,.42,.123,.166,.048,'z')
   for(let j=0;j<13;j++)cyl(alu,.246*Math.cos(j*.483),.42+.246*Math.sin(j*.483),.09,.048,.112,'z')
  }
 }else if(one('motor','pump')){
  box(ink,0,.062,0,1.08,.121,.61);motor(p,-.18,.348,0,.232,'x')
  if(key==='pump'){cyl(blue,.336,.329,0,.32,.29,'x');cyl(blue,.336,.599,0,.094,.351);cyl(steel,.336,.798,0,.126,.047)}
 }else if(one('whitecar','car','body')){
  const col=key==='whitecar'?white:blue
  box(col,0,.232,0,1.64,.281,.731,.078);box(col,-.046,.526,0,.764,.067,.665,.026)
  for(let s of sides){
   for(let j of sides){
    rod(p,col,[j*.563,.318,s*.329],[j*.34-.05,.51,s*.305],.034)
    if(key==='car')wheel(j*.521,.152,s*.337,.159)
   }
   if(key==='car')box(dark,0,.426,s*.301,.795,.146,.022)
   box(white,.824,.288,.21*s,.018,.065,.134)
  }
 }else if(one('pcb','pcba','screen','display','on')){
  box(one('pcb','pcba')?'#007459':dark,0,.06,0,1.28,.116,.84,.029)
  if(one('pcb','pcba')){
   for(let i=0;i<4;i++){
    const x=-.433+i*.277,z=i%2?.115:-.12
    for(let j=-3;j<=3;j++)for(let s of sides)box(gold,x+s*.103,.122,z+j*.039,.048,.009,.018)
    for(let n=-2;n<=2;n++)box('#4c977d',x+n*.037,.122,-z,.011,.01,.321)
    box(white,x,.122,z+.174,.199,.011,.009)
   }
   for(let s of sides)for(let j of sides)cyl(gold,s*.586,.119,j*.363,.029,.014)
   if(key==='pcba')for(let j=0;j<4;j++)box(ink,-.433+j*.277,.163,j%2?.115:-.12,.202,.118,.342)
  }else box(key==='on'?water:ink,0,.129,0,1.18,.013,.727)
 }else if(one('windingSet','core','transformer')){
  box(ink,0,.085,0,1.31,.17,.65)
  for(let j=-1;j<=1;j++){cyl(wet,j*.399,.414,0,.167,.561);for(let i=0;i<6;i++)loop(safety,j*.399,.2+i*.084,0,.17,.011)}
  box(steel,0,.733,0,1.27,.12,.47)
  if(key==='transformer')for(let j=-1;j<=1;j++)cyl(navy,j*.39,.898,0,.076,.206)
 }else if(key==='gauge'){
  cyl(steel,0,.375,0,.342,.266,'z');cyl(white,0,.375,.14,.301,.04,'z')
  box(dark,.066,.438,.176,.027,.23,.022).rotation.z=-.69
 }else if(one('hull','section','ship')){
  box(navy,0,.204,0,1.63,.389,.654,.15);box(steel,0,.365,0,1.632,.114,.642)
  if(key==='ship'){box(white,-.4,.562,0,.436,.293,.468);box(ink,-.4,.62,0,.466,.05,.475);cyl(safety,-.453,.8,0,.069,.269)}
 }else if(one('digger','boom','yellowboom')){
  if(key==='digger'){box(ink,-.27,.154,0,.989,.304,.684,.145);box(safety,-.27,.398,0,.923,.21,.56);box(ink,-.45,.645,0,.41,.32,.463,.047)}
  rod(p,key==='boom'?steel:safety,[-.19,.411,0],[.39,.981,0],.093)
  rod(p,key==='boom'?steel:safety,[.39,.981,0],[.689,.19,0],.072)
  box(dark,.673,.111,0,.312,.205,.396)
 }else if(key==='bike'){
  pipe(p,blue,[[-.71,.1,0],[-.26,.746,0],[.673,.652,0],[-.19,.108,0],[-.71,.1,0]],.045)
  rod(p,blue,[-.19,.108,0],[-.26,.746,0],.043)
 }else if(key==='injection'){
  box(ink,0,.139,0,1.43,.28,.651);box(blue,-.372,.482,0,.678,.412,.613)
  cyl(alu,.285,.455,0,.117,.782,'x');cyl(steel,.548,.738,0,.187,.427,'y',.37)
 }else if(key==='sink'){
  box(steel,0,.111,0,1.14,.22,.71,.1);box(ink,0,.228,0,.943,.018,.542,.008)
 }else if(one('brush','handle')){
  box(blue,0,.045,0,1.19,.089,.23,.044)
  if(key==='brush')for(let j=0;j<7;j++)box(white,.193+j*.053,.182,0,.04,.216,.17)
 }else if(key==='umbrella'){
  cyl(ink,0,.47,0,.017,.94);cyl(blue,0,.805,0,.068,.314,'y',9,9)
 }else throw Error('缺少物料 '+key)
 batch(p);return p
}
