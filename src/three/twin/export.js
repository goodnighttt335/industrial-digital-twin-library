import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
// Bake instance matrices for clients without EXT_mesh_gpu_instancing. Exclude presentation geometry.
export async function exportStation(cell,key,title){
 const scene=new T.Scene()
 scene.name=title;scene.userData={
  station:key,quality:cell.quality,creator:'良夜工业 / Liangye Industrial',
  source:'https://github.com/goodnighttt335/industrial-digital-twin-library',
  license:'https://creativecommons.org/licenses/by/4.0/',
  usage:'Teaching model, illustrative scale, static snapshot',
 }
 const materials=new Map(),textures=new Map()
 // Convert once per image and preserve the linear normal and packed MR channels.
 function imageMap(tex){
  if(!tex?.isDataTexture)return tex
  if(!textures.has(tex)){
   const canvas=document.createElement('canvas')
   const {width,height,data}=tex.image
   canvas.width=width;canvas.height=height
   canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),width,height),0,0)
   const baked=new T.CanvasTexture(canvas)
   baked.flipY=tex.flipY;baked.repeat.copy(tex.repeat);baked.wrapS=tex.wrapS;baked.wrapT=tex.wrapT
   baked.colorSpace=tex.colorSpace;baked.name=tex.name
   textures.set(tex,baked)
  }
  return textures.get(tex)
 }
 cell.p.updateWorldMatrix(true,true)
 const inv=cell.p.matrixWorld.clone().invert()
 const sources=[[cell.f,'固定结构'],[cell.m,'运动部件与样件']]
 // The continuous batch / vehicle lives in line space. Rebase its pose too.
 if(cell.carrier?.visible){
  cell.carrier.updateWorldMatrix(true,true)
  sources.push([cell.carrier,'随线物料'])
 }
 for(const [source,name] of sources){
  const group=new T.Group();group.name=name;scene.add(group)
  source.traverseVisible(o=>{
   if(!o.isMesh)return
   if(!materials.has(o.material)){
    const m=o.material.clone()
    m.bumpMap=null
    // Legacy grayscale bump maps do not encode metalness or tangent normals.
    if(m.roughnessMap===m.map)m.roughnessMap=null
    for(const slot of ['map','roughnessMap','metalnessMap','normalMap'])if(m[slot])m[slot]=imageMap(m[slot])
    materials.set(o.material,m)
   }
   const frame=inv.clone().multiply(o.matrixWorld)
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const mesh=new T.Mesh(o.geometry,materials.get(o.material)),local=new T.Matrix4()
    if(o.isInstancedMesh)o.getMatrixAt(i,local)
    mesh.applyMatrix4(frame.clone().multiply(local))
    group.add(mesh)
   }
  })
 }
 const raw=await new GLTFExporter().parseAsync(scene,{binary:true,maxTextureSize:512})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([raw],{type:'model/gltf-binary'}));link.download=key+'-'+title+'.glb';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
