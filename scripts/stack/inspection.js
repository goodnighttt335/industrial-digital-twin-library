import * as T from 'three'
const ramp=(v,a,b)=>{const u=Math.min(1,Math.max(0,(v-a)/(b-a)));return u*u*u*(10+u*(6*u-15))}
export function inspection({parts3:groups,heads,base,feeds,io,body,psu,cpu,cover,tableBase,trolley,reel,term,hmi,beam,black,white,grey,al,ink,blue,orange,box,cyl,label,pipe,scene,cam,r,glass,sheets,targets,group}){
 const steel=new T.MeshStandardMaterial({color:'#9ba3a9',metalness:.86,roughness:.3,map:al.map})
 const nickel=new T.MeshStandardMaterial({color:'#e3e4df',metalness:.88,roughness:.23,map:al.map})
 const brass=new T.MeshStandardMaterial({color:'#bc8c4b',metalness:.75,roughness:.29})
 const graphite=new T.MeshStandardMaterial({color:'#283033',metalness:.56,roughness:.58})
 const groove=new T.MeshStandardMaterial({color:'#10171e',metalness:.2,roughness:.73})
 const screw=(g,x,y,z,s=.011,axis='z')=>{
  const a=axis==='z'
  cyl(g,steel,x,y,z,s*1.36,.005,axis,16)
  cyl(g,nickel,x,y+(a?0:.006),z+(a?.006:0),s,.011,axis,6)
  cyl(g,groove,x,y+(a?0:.012),z+(a?.012:0),s*.5,.002,axis,6)
 }
 // Slide bearings, suction manifold, flange faces and captive guides.
 for(let j=0;j<2;j++){
  const [carrier,tip]=heads[j],d=j?1:-1
  for(const i of [-1,1]){
   cyl(carrier,steel,i*.088,1.65,0,.037,.09)
   cyl(carrier,nickel,i*.088,1.612,0,.042,.017)
   cyl(carrier,black,i*.088,1.6,0,.029,.009)
   box(carrier,steel,i*.14,1.838,-.102,.085,.244,.129,.006)
   for(let k=0;k<6;k++)box(carrier,graphite,i*.086,1.778+k*.016,.094,.069,.006,.004)
   for(let k of [-1,1]){
    screw(tip,i*.112,.206,k*.092,.009,'y')
    cyl(tip,brass,i*.116,.084,k*.132,.028,.018,'y',6)
    for(let f=0;f<3;f++)cyl(tip,graphite,i*.116,.022+.012*f,k*.132,.041-.003*f,.007)
   }
   screw(carrier,i*.05,2.077,.105,.009)
  }
  for(let n=0;n<5;n++)box(carrier,steel,0,2.136+n*.022,.08,.156,.006,.015)
  cyl(tip,brass,d*.042,.249,.127,.017,.022,'z',6)
  pipe(tip,ink,[[d*.042,.249,.136],[d*.092,.29,.16],[d*.15,.249,.181],[d*.15,.16,.162]],.007)
  const stop=j?1.39:-1.39
  for(let k=0;k<4;k++)screw(beam,stop+.043*(k%2?1:-1),1.86+Math.floor(k/2)*.15-.075,-.193)
  // Machined grooves and fastened datum strips on both magazines.
  for(let i of [-1,1]){
   const x=d*1.14+i*.241
   box(feeds,steel,x,1.017,0,.028,.038,.566,.004)
   for(let k of [-1,1])screw(feeds,x,1.038,k*.198,.008,'y')
   box(trolley,steel,d*.157,.954,i*.205,.12,.046,.077,.006)
   screw(trolley,d*.157,.955,i*.205+.04,.009)
  }
  if(d===1){
  cyl(tableBase,steel,0,.939,.022,.018,1.42,'x')
  for(let i=0;i<30;i++)cyl(tableBase,nickel,(i-14.5)*.046,.939,.022,.02,.01,'x',12)
  }
  for(let i of [-1,1])for(let y of [.935,2.44])screw(base,i*1.57,y,d*.61+.042)
  box(base,steel,d*1.57,1.7,.644,.048,.016,.004)
 }
 for(let x of [-1.28,-.64,0,.64,1.28]){
  for(let z of [-.59,.59])screw(base,x,.894,z,.014,'y')
  for(let y of [.345,.675])box(base,steel,x-.291,y,.703,.024,.068,.026,.005)
 }
 label(base,'ST-04   /   Z-FOLD',-.045,.528,.698,.436,.107,'#253640')
 label(base,'01   /   LY  INDUSTRIAL',.592,.612,.694,.272,.053,'#243440')
 for(let n=0;n<8;n++)box(base,graphite,.53+.016*n,.551,.696,.006+(n%3)*.002,.041,.004)
 cyl(reel,steel,0,2.205,.313,.064,.041,'z')
 cyl(reel,graphite,0,2.205,.339,.028,.019,'z',6)
 for(let i=0;i<6;i++)screw(reel,.047*Math.cos(i*Math.PI/3),2.205+.047*Math.sin(i*Math.PI/3),.335,.006)
 for(let i=0;i<3;i++){
  const x=1.422+i*.112
  cyl(hmi,nickel,x,1.328,.823,.041,.019,'z')
  label(hmi,['RUN','HOLD','STOP'][i],x,1.262,.798,.084,.028)
 }
 // Cabinet details remain on the cabinet when plug-in units are separated.
 for(const y of [.54,1.05,1.56]){
  for(let d of [-1,1]){
   box(body,steel,0,y+d*.035,-.162,.774,.014,.057)
   screw(body,d*.353,y,-.153)
  }
 }
 for(const x of [-.392,.392]){
  box(body,white,x,1.05,-.11,.05,1.526,.075)
  for(let j=0;j<28;j++)box(body,grey,x,.346+j*.052,-.071,.035,.009,.008)
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.079
  label(io,(i<4?'I':'Q')+String(i%4*4).padStart(2,'0'),x,.928,.034,.058,.022,'#deddd7','#21252a')
  for(let j=0;j<2;j++)cyl(io,steel,x+.016*(j?1:-1),1.181,.031,.009,.01,'z',8)
 }
 for(let j=0;j<13;j++)box(psu,ink,-.195,1.476+j*.008,.028,.117,.003,.006)
 for(let j=0;j<8;j++)box(cpu,brass,.013+j*.008,1.432,.045,.004,.017,.006)
 label(body,'E–01    /    LY SYSTEMS',0,1.81,-.091,.4,.065)
 // Project a depth-tested silhouette. All source materials are restored in the same draw.
 const mask=new T.WebGLRenderTarget(1,1),whiteMask=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),blackMask=new T.MeshBasicMaterial({color:0,side:T.DoubleSide})
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shader=new T.ShaderMaterial({uniforms:{source:{value:mask.texture},pixel:{value:new T.Vector2()}},transparent:true,depthWrite:false,depthTest:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D source;uniform vec2 pixel;
 void main(){
  float m=texture2D(source,v).r,hi=0.,rim=0.;
  for(int i=0;i<12;i++){
   float a=float(i)*.523598776;vec2 d=pixel*vec2(cos(a),sin(a));
   hi=max(hi,texture2D(source,v+d*1.65).r);
   rim=max(rim,texture2D(source,v+d*2.7).r);
  }
  float border=(1.-m)*hi;
  gl_FragColor=vec4(mix(vec3(.32,.205,.03),vec3(1.,.787,.145),border),max(.46*rim*(1.-m),border));
 }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const ring=new T.Group()
 for(let j=0;j<2;j++){
  const hoop=new T.Mesh(new T.RingGeometry(j?.982:.947,1,96).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffc634,transparent:true,depthWrite:false,toneMapped:false}))
  ring.add(hoop)
 }
 ring.visible=false;scene.add(ring)
 const size=new T.Vector2(),center=new T.Vector3(),box3=new T.Box3()
 function overlay(k){
  if(k<0||!groups[k].parent.visible)return
  r.getDrawingBufferSize(size)
  mask.setSize(size.x,size.y)
  shader.uniforms.pixel.value.set(1/r.domElement.clientWidth,1/r.domElement.clientHeight)
  const saved=[],shadow=r.shadowMap.enabled
  try{
   r.shadowMap.enabled=false
   scene.traverseVisible(o=>{
    if(!o.isMesh)return
    let g=o
    while(g&&g.userData.idx===undefined)g=g.parent
    saved.push([o,o.material,o.visible])
    if(o.material.transparent||!g)o.visible=false
    else o.material=g.userData.idx===k?whiteMask:blackMask
   })
   r.setRenderTarget(mask);r.render(scene,cam)
  }finally{
   r.setRenderTarget(null);r.shadowMap.enabled=shadow
   for(const [o,m,v] of saved){o.material=m;o.visible=v}
  }
  r.autoClear=false;r.render(screen,ortho);r.autoClear=true
 }
 const directions=[
  [0,0,0],[0,.94,-.42],[-.82,.27,.48],[.82,.27,.48],[0,1.68,.13],[0,.35,1.24],[0,.48,.27],[.99,-.08,.56],
  [0,0,0],[-.71,.28,.74],[.7,.32,.79],[.88,.02,1.0],[-.29,-.14,1.12]]
 const delays=[0,.34,.21,.21,.02,.49,.53,.01,0,.24,.24,.37,.49]
 const frame=group(base)
 for(const obj of base.children.slice()){
  if(obj===frame||obj===cover)continue
  if(obj.position.y>1.05||obj.position.y>.91&&Math.abs(obj.position.x)>1.53)frame.add(obj)
 }
 const shell=[]
 for(const g of [cover,frame])g.traverse(o=>{
  if(o.isMesh){
   const m=o.material,fade=m.clone()
   fade.transparent=true;fade.depthWrite=false
   shell.push({o,m,fade,shadow:o.castShadow})
  }
 })
 const ids=[...groups.keys()]
 function apply(e,k,now,only,hidden){
  for(const n of ids){
   const g=groups[n],f=ramp(e,delays[n],delays[n]+.46)
   g.position.fromArray(directions[n]).multiplyScalar(f)
   g.visible=!only||n===k
  }
  const off=only&&k===0?0:ramp(e,0,.32)
  cover.visible=(!hidden||only&&k===0)&&off<1
  frame.visible=off<1
  frame.position.y=cover.position.y=off*.72
  for(const {o,m,fade,shadow} of shell){
   fade.opacity=m.opacity*(1-off)
   o.material=off>0?fade:m
   o.castShadow=shadow&&!off
  }
  for(const parent of [base.parent,body.parent])for(const o of parent.children)if(o.isMesh&&o.material.transparent&&o.rotation.x===-Math.PI/2)o.visible=!only
  for(const m of sheets){
   const g=groups[m.userData.idx]
   m.position.add(g.position);m.visible=g.visible
  }
  ring.visible=k>=0&&groups[k].parent.visible&&!only
  if(ring.visible){
   box3.setFromObject(groups[k]);box3.getCenter(center)
   const radius=Math.min(1.32,Math.max(.17,Math.hypot(box3.max.x-center.x,box3.max.z-center.z)*.94))
   ring.position.set(center.x,k>=8&&k!==8?Math.max(.04,box3.min.y-.043):Math.max(.018,box3.min.y-.08),center.z)
   ring.scale.setScalar(radius)
   const phase=(now%1700)/1700
   ring.children[1].scale.setScalar(1+phase*.29)
   ring.children[1].material.opacity=.5*(1-phase)
  }
 }
 return {apply,overlay,ramp}
}
