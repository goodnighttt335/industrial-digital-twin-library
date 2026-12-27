import * as T from 'three'

// One reusable close-up footprint. Capture only the fixed supports from below,
// not the base, moving samples or shadow receivers. No per-frame depth pass.
export function contactShadow(renderer, scene) {
  const target=new T.WebGLRenderTarget(384,320,{
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
  })
  const camera=new T.OrthographicCamera(-2.27,2.27,1.86,-1.86,.005,.71)
  camera.layers.set(2)
  camera.up.set(0,0,1)
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
  const plane=new T.Mesh(new T.PlaneGeometry(4.54,3.72),new T.ShaderMaterial({
    uniforms:{footprint:{value:target.texture}},
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=vec2(uv.x,1.-uv.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D footprint;
      varying vec2 st;
      void main(){
        float edge=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
        float nearShade=textureLod(footprint,st,1.85).r;
        float broad=textureLod(footprint,st,3.65).r;
        float a=(nearShade*nearShade*.71+broad*.40)*smoothstep(0.,.035,edge);
        gl_FragColor=vec4(.046,.059,.076,min(a,.79));
        #include <colorspace_fragment>
      }`
  }))
  plane.visible=false
  plane.rotation.x=-Math.PI/2
  scene.add(plane)
  let captured=-1
  function capture(cell){
    const x=cell.p.position.x
    camera.position.set(x,-.009,0)
    camera.lookAt(x,1,0)
    const old=renderer.getRenderTarget(),shadow=renderer.shadowMap.enabled
    const override=scene.overrideMaterial,meshes=[]
    try{
      cell.f.traverseVisible(o=>{
        if(o.isMesh&&!o.material.transparent&&!o.layers.isEnabled(2)){
          o.layers.enable(2)
          meshes.push(o)
        }
      })
      scene.overrideMaterial=depth
      renderer.shadowMap.enabled=false
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      captured=cell.p.id
      plane.position.set(x,.002,0)
    }finally{
      for(const o of meshes)o.layers.disable(2)
      renderer.setRenderTarget(old)
      scene.overrideMaterial=override
      renderer.shadowMap.enabled=shadow
    }
  }
  return cell=>{
    plane.visible=!!cell
    if(cell&&captured!==cell.p.id)capture(cell)
  }
}

