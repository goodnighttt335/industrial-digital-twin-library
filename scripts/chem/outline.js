import * as T from 'three'
export function outline(scene,cam,r,groups){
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
 overlay.dispose=()=>{mask.dispose();whiteMask.dispose();blackMask.dispose();shader.dispose();screen.children[0].geometry.dispose()}
 return overlay
}
