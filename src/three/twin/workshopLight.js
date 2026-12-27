import * as T from 'three'

// A linear HDR panorama made of broad window banks, a dark horizon and
// overhead diffusers. Three filters it once per renderer for varying roughness.
function reflectionCards() {
  const w=512,h=256,data=new Uint16Array(w*h*4)
  const half=T.DataUtils.toHalfFloat
  const soft=(x,edge,blur)=>T.MathUtils.smoothstep(x,edge-blur,edge+blur)
  const strip=(x,center,width,blur)=>1-soft(Math.abs(x-center),width,blur)
  for(let y=0;y<h;y++){
    const v=(y+.5)/h
    const base=.02+.27*(1-soft(v,.38,.07))+.11*soft(v,.57,.07)
    const wall=soft(v,.425,.009)*(1-soft(v,.754,.02))
    const ceiling=strip(v,.81,.054,.018)
    for(let x=0;x<w;x++){
      const u=(x+.5)/w
      const cool=wall*(strip(u,.915,.031,.003)*5.9+strip(u,.512,.018,.003)*7.5
        +strip(u,.254,.032,.005)*3.8+strip(u,.857,.007,.002)*4.1)
      const warm=wall*(strip(u,.707,.05,.006)*3.6+strip(u,.137,.013,.004)*6.5)
      const white=ceiling*(.5+3.6*strip(u,.745,.139,.013)+4.3*strip(u,.227,.121,.012))
      const p=(y*w+x)*4
      data[p]=half(base*.94+cool*.78+warm*1.08+white)
      data[p+1]=half(base+cool*.92+warm+white)
      data[p+2]=half(base*1.08+cool*1.08+warm*.88+white)
      data[p+3]=half(1)
    }
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  map.name='Industrial softboxes'
  map.mapping=T.EquirectangularReflectionMapping
  map.colorSpace=T.LinearSRGBColorSpace
  map.needsUpdate=true
  return map
}

export function workshopLight(renderer,scene,sun,floorMat) {
  const fill=scene.children.find(o=>o.isHemisphereLight)
  const rim=scene.children.find(o=>o.isDirectionalLight&&o!==sun)
  const keyPosition=sun.position.clone(),rimPosition=rim.position.clone()
  const shadow=sun.shadow, cam=shadow.camera
  scene.add(sun.target)
  let cards
  function apply(fine,dark,warehouse) {
    scene.environment=fine?(cards??=reflectionCards()):warehouse
    scene.environmentRotation.y=fine?.045:.62
    scene.environmentIntensity=fine?(dark?.48:.61):(dark?.78:.98)
    renderer.toneMappingExposure=fine?(dark?.96:1.01):1.03
    fill.intensity=fine?.185:.47
    if(fine)rim.position.set(2.7,2.5,-5)
    else rim.position.copy(rimPosition)
    rim.intensity=fine?1.02:2.14
    sun.intensity=(fine?3.35:2.12)*(dark?.86:1)
    sun.color.setHex(fine?0xfff2df:0xffedd8)
    floorMat.color.setHex(dark?0x05070a:0x334864)
    floorMat.opacity=fine?(dark?.57:.32):(dark?.46:.28)
  }
  function focus(fine,center,length,close) {
    // A long line's full shadow frustum wastes most texels when a single
    // station fills the screen. Move the light and target together.
    const tight=fine&&close
    const w=tight?4.1:length*2.55+1,h=tight?4.25:length+6
    const x=tight?center:0
    sun.target.position.set(x,tight?1.4:0,0)
    if(fine)sun.position.set(-15,22,13).add(sun.target.position)
    else sun.position.copy(keyPosition)
    shadow.bias=tight?-.000065:-.00035
    shadow.normalBias=tight?.004:.019
    Object.assign(cam,{left:-w,right:w,top:h,bottom:-h})
    cam.updateProjectionMatrix()
  }
  return {apply,focus}
}

