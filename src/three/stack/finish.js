import {hardware} from './hardware.js'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import hdr from '../../../assets/env/empty_warehouse_01_1k.hdr'
export function enhance({scene,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black}){
 const data=new HDRLoader().parse(hdr.buffer)
 const env=new T.DataTexture(data.data,data.width,data.height,T.RGBAFormat,data.type)
 env.mapping=T.EquirectangularReflectionMapping;env.flipY=true;env.colorSpace=T.LinearSRGBColorSpace;env.needsUpdate=true
 scene.environment=env;scene.environmentIntensity=1.03;scene.environmentRotation.y=.65
 r.toneMappingExposure=.9
 const key=scene.children.filter(c=>c.isDirectionalLight).at(-1)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.002;key.shadow.bias=-.00015
 Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-3,near:.2,far:20});key.shadow.camera.updateProjectionMatrix()
 const floor=new T.Mesh(new T.PlaneGeometry(24,24),new T.ShadowMaterial({opacity:.28,color:0x121c26}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 return hardware({scene,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black})
}
