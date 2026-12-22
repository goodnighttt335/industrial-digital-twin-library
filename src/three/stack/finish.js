import {hardware} from './hardware.js'
import * as T from 'three'
import {applySharedEnv} from '../shared/env.js'
export function enhance({scene,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black}){
 const releaseEnv = applySharedEnv(scene,1.03,.65,null,r)
 r.toneMappingExposure=.9
 const key=scene.children.filter(c=>c.isDirectionalLight).at(-1)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.002;key.shadow.bias=-.00015
 Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-3,near:.2,far:20});key.shadow.camera.updateProjectionMatrix()
 const floor=new T.Mesh(new T.PlaneGeometry(24,24),new T.ShadowMaterial({opacity:.28,color:0x121c26}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const animate = hardware({scene,r,box,cyl,label,pipe,heads,feeds,term,beam,io,base,cpu,body,tableBase,white,grey,blue,ink,al,orange,black})
 animate.dispose = releaseEnv
 return animate
}
