import * as T from 'three'
// Directional brush marks, powder coat grain and concrete pores. Deterministic in Node as well as WebGL.
const textures=new Map()
export function finish(kind){
 if(textures.has(kind))return textures.get(kind)
 let seed=1743
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const n=kind==='satin'?1024:512,a=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++){
  const stroke=kind==='satin'?(rand()-.5)*32:kind==='steel'?(rand()-.5)*78:0
  let trail=0
  for(let x=0;x<n;x++){
   trail=.91*trail+9*(rand()-.5)
   const p=4*(y*n+x),v=kind==='satin'?208+stroke+trail*.7+12*rand():kind==='floor'?202+rand()*42-(rand()<.01?48:0):kind==='steel'?195+stroke+trail+18*rand():216+36*rand()
   a[p]=a[p+1]=a[p+2]=Math.min(255,v);a[p+3]=255
  }
 }
 const tex=new T.DataTexture(a,n,n,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.repeat.set(kind==='floor'?3:1,kind==='steel'||kind==='satin'?2:1);tex.anisotropy=4;tex.needsUpdate=true
 textures.set(kind,tex);return tex
}
export function studio(T,scene,R,RoomEnvironment){
 if(RoomEnvironment){
 const env=new RoomEnvironment()
 const pm=new T.PMREMGenerator(R)
 scene.environment=pm.fromScene(env,.025).texture
 scene.environmentIntensity=1.04;env.dispose();pm.dispose()}
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.03
 scene.add(new T.HemisphereLight(0xe1edff,0x807766,.47))
 const lamp=(x,y,z,col,power)=>{const l=new T.DirectionalLight(col,power);l.position.set(x,y,z);scene.add(l);return l}
 lamp(3,4,-6,0xd0e5ff,2.14)
 return lamp(-5,8,4,0xffedd8,2.12)
}
