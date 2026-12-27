import * as T from 'three'
const V=()=>new T.Vector3()
const visible=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
function transform({o,i},m){
 if(i===undefined)return m.copy(o.matrixWorld)
 o.getMatrixAt(i,m);return m.premultiply(o.matrixWorld)
}
// Draw a silhouette from the selected instances only. No material edits on the model.
function focusPass(r,cam){
 const mask=new T.WebGLRenderTarget(1,1),scene=new T.Scene(),white=new T.MeshBasicMaterial({side:T.DoubleSide})
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{tex:{value:mask.texture},stepUV:{value:new T.Vector2()},uColorA:{value:new T.Color(0.06,0.16,0.31)},uColorB:{value:new T.Color(0.14,0.31,0.56)}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D tex;uniform vec2 stepUV;uniform vec3 uColorA;uniform vec3 uColorB;
 void main(){float m=texture2D(tex,v).a;float rim=0.;float glow=0.;
 for(int i=0;i<12;i++){float a=float(i)*.523599;vec2 d=stepUV*vec2(cos(a),sin(a));
 rim=max(rim,texture2D(tex,v+d*2.).a);glow=max(glow,texture2D(tex,v+d*4.).a);}
 gl_FragColor=vec4(mix(uColorA,uColorB,max(m,rim)),max(m*.18,(1.-m)*max(rim,.32*glow)));}`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);screen.add(quad)
 let active
 const sz=new T.Vector2()
 function paint(part){
  if(!part)return
  if(active!==part){
   scene.clear();active=part
   for(const {o} of part.items){
    const p=new T.Mesh(o.geometry,white)
    p.matrixAutoUpdate=false;p.frustumCulled=false;scene.add(p)
   }
  }
  part.items.forEach((entry,i)=>{
   const p=scene.children[i];p.visible=visible(entry.o)
   transform(entry,p.matrix);p.matrixWorldNeedsUpdate=true
  })
  r.getDrawingBufferSize(sz);mask.setSize(sz.x,sz.y)
  const dark=document.documentElement.getAttribute('data-theme')==='dark'
  mat.uniforms.uColorA.value.setRGB(dark?0.55:0.06,dark?0.44:0.16,dark?0.25:0.31)
  mat.uniforms.uColorB.value.setRGB(dark?0.88:0.14,dark?0.77:0.31,dark?0.56:0.56)
  mat.uniforms.stepUV.value.set(1/r.domElement.clientWidth,1/r.domElement.clientHeight)
  const alpha=r.getClearAlpha(),auto=r.autoClear
  try{
   r.setClearAlpha(0);r.setRenderTarget(mask);r.render(scene,cam)
   r.setRenderTarget(null);r.autoClear=false;r.render(screen,ortho)
  }finally{r.setRenderTarget(null);r.autoClear=auto;r.setClearAlpha(alpha)}
 }
 paint.dispose=()=>{mask.dispose();mat.dispose();white.dispose();quad.geometry.dispose()}
 return paint
}
export function callouts(host,r,cam,parts,invalidate,onSelect){
 const root=host.closest('.floatView')
 if(!root||!parts.length)return
 const canvas=r.domElement,events=new AbortController(),signal=events.signal
 const listen=(el,type,fn,capture=false)=>el.addEventListener(type,fn,{signal,capture})
 const layer=document.createElement('div')
 layer.className='partLayer'
 layer.innerHTML='<svg aria-hidden="true"></svg><section class="partNote" hidden><button aria-label="关闭部件讲解">×</button><b></b><p></p><div class="partLook" hidden></div></section>'
 const svg=layer.firstChild,note=layer.lastChild
 const panel=root.querySelector('.stationReadout')
 const overview=panel?.querySelector('[data-ui=detail]')?.parentElement
 const solo=panel?.querySelector('[data-ui=solo]')
 const close=note.querySelector('button')
 if(solo)note.append(solo)
 // Keep the explanation outside the independently scrolling equipment panel.
 note.setAttribute('aria-label','部件讲解')
 const index=document.createElement('span')
 index.className='noteIndex'
 note.prepend(index)
 const toggle=document.createElement('button')
 toggle.className='tagSwitch';toggle.type='button'
 toggle.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 4h10l9 9-9 9-10-10z"/><circle cx="8" cy="9" r="1.4"/></svg>标签'
 root.append(layer,toggle)
 let scope,hover,locked,expanded=false,show=false,down,scheduled=0,point,paint
 for(const part of parts)part.items=part.items.flatMap(t=>t.o.isInstancedMesh&&t.i===undefined?Array.from({length:t.o.count},(_,i)=>({o:t.o,i})):[t])
 const lookup=new Map(),ray=new T.Raycaster(),m=new T.Matrix4(),box=new T.Box3(),b=new T.Box3(),pos=V()
 function update(){invalidate()}
 function mode(value){show=value;toggle.setAttribute('aria-pressed',String(show));update()}
 function describe(){
  const p=locked||hover
  note.hidden=!p
  if(overview)overview.hidden=!!p
  note.style.pointerEvents=locked?'auto':'none'
  close.hidden=!locked
  if(p){
   index.textContent='部件讲解　/　'+String(parts.indexOf(p)+1).padStart(2,'0')
   note.scrollTop=0
   note.querySelector('b').textContent=p.name
   note.querySelector('p').textContent=p.desc
   const look=note.querySelector('.partLook')
   look.hidden=!p.look;look.textContent=p.look||''
  }
 }
 function highlight(p){if(p!==hover){hover=p;canvas.style.cursor=p?'pointer':'';describe();update()}}
 function pin(p,notify=true){
  locked=p;describe()
  if(notify)onSelect?.(p?parts.indexOf(p):-1)
  update()
 }
 toggle.onclick=()=>mode(!show)
 close.onclick=()=>{highlight(null);pin(null)}
 listen(window,'keydown',e=>{
  if(e.key==='Escape'&&(locked||hover)&&!root.querySelector('.cameraMenu:not([hidden])')){
   e.stopImmediatePropagation();highlight(null);pin(null)
  }
 },true)
 parts.forEach((p,k)=>{
  for(const {o,i} of p.items){
   if(!lookup.has(o))lookup.set(o,new Map())
   lookup.get(o).set(i,p)
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  }
  const tag=document.createElement('button');tag.className='partTag';tag.hidden=true
  tag.innerHTML='<small>'+String(k+1).padStart(2,'0')+'</small><span></span>'
  tag.lastChild.textContent=p.name;tag.setAttribute('aria-label',p.name)
  tag.onpointerenter=e=>{if(e.pointerType!=='touch')highlight(p)}
  tag.onpointerleave=()=>highlight(null)
  tag.onclick=()=>pin(locked===p?null:p)
  layer.append(tag)
  const line=document.createElementNS(svg.namespaceURI,'g')
  line.innerHTML='<path/><circle r="4"/>'
  svg.append(line);Object.assign(p,{tag,line})
 })
 const targets=[...lookup.keys()]
 function hit(e){
  const rect=canvas.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam)
  for(const {object:o,instanceId:i} of ray.intersectObjects(targets,false)){
   if(!visible(o))continue
   const dict=lookup.get(o),p=dict.get(i)??dict.get(undefined)
   if(p)return p
  }
 }
 listen(canvas,'pointerdown',e=>{down=e;point=null;highlight(null)})
 listen(canvas,'pointermove',e=>{
  if(e.buttons||e.pointerType==='touch')return
  point=e
  if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;if(point)highlight(hit(point))})
 })
 listen(canvas,'pointerleave',()=>{point=null;highlight(null)})
 listen(canvas,'pointerup',e=>{
  if(down&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<5){
   const p=hit(e);pin(locked===p?null:p)
  }
  down=null
 })
 // Leave vertical space for the compact note without moving the desktop view.
 let lift=0
 function fitNote(){
  const next=locked&&root.clientWidth<620&&root.clientHeight>515
   ?Math.min(84,Math.round(note.offsetHeight*.36)):0
  const view=cam.view
  if(!view?.enabled)return
  if(next===lift&&view===lastView&&view.offsetY===lastY)return
  const base=view===lastView&&view.offsetY===lastY?view.offsetY-lift:view.offsetY
  lift=next;lastView=view;lastY=base+lift
  if(view.offsetY!==lastY){view.offsetY=lastY;cam.updateProjectionMatrix();update()}
 }
 let lastView,lastY
 const obs=new MutationObserver(layout)
 if(panel)obs.observe(panel,{attributes:true,attributeFilter:['hidden']})
 let dock=root.querySelector('.splitDock')
 if(dock)obs.observe(dock,{subtree:true,attributes:true,attributeFilter:['hidden']})
 function layout(){
  fitNote()
  const w=root.clientWidth-(parseFloat(root.style.getPropertyValue('--inset'))||0),h=root.clientHeight
  const mobile=w<620,focus=hover||locked
  dock??=root.querySelector('.splitDock')
  const top=(dock?.offsetTop||85)+(dock?.offsetHeight||44)+(expanded?100:26)
  const bottom=h-(mobile?101:132)
  const captions=mobile?scope?.compact:scope?.overview
  const sides=[[],[]]
  for(const p of parts){
   p.line.style.display='none'
   if((!show||captions&&!captions.includes(p.name))&&p!==focus&&p!==locked){p.tag.hidden=true;continue}
   box.makeEmpty()
   for(const item of p.items)if(visible(item.o))box.union(b.copy(item.o.geometry.boundingBox).applyMatrix4(transform(item,m)))
   if(box.isEmpty()){p.tag.hidden=true;continue}
   box.getCenter(pos)
   let best=Infinity
   for(const item of p.items)if(visible(item.o)){
    const center=item.o.geometry.boundingBox.getCenter(tmp).applyMatrix4(transform(item,m))
    const score=center.distanceToSquared(pos)+.002*center.distanceToSquared(cam.position)
    if(score<best){best=score;anchor.copy(center)}
   }
   anchor.project(cam)
   p.x=(anchor.x+1)*root.clientWidth/2;p.y=(1-anchor.y)*h/2
   if(p.x<0||p.x>w||p.y<0||p.y>h){p.tag.hidden=true;continue}
   const right=Math.abs(p.x-w*.5)<w*.085?parts.indexOf(p)%2:Number(p.x>w*.5)
   sides[right].push(p)
  }
  sides.forEach((list,right)=>{
   const min=right?(root.clientWidth<=850?(root.querySelector('.trainToggle:not([hidden])')?177:142):92):top,gap=mobile?34:42
   list.sort((a,b)=>a.y-b.y)
   const limit=!note.hidden&&(mobile||right&&panel?.hidden)?Math.min(bottom,note.offsetTop-22):bottom
   const cap=Math.max(1,Math.floor((limit-min)/gap)+1)
   if(list.length>cap)list.sort((a,b)=>Number(b===focus)-Number(a===focus))
   list.splice(cap).forEach(p=>p.tag.hidden=true)
   list.sort((a,b)=>a.y-b.y)
   let prev=min-gap
   list.forEach((p,i)=>{
    const y=Math.max(prev+gap,Math.min(limit-gap*(list.length-1-i),p.y))
    prev=y
    const edge=mobile?10:Math.min(68,w*.046),x=right?w-edge:edge
    p.right=right;p.row=y
    const {tag,line}=p
    tag.hidden=false;tag.classList.toggle('hot',p===focus);tag.setAttribute('aria-pressed',String(p===locked))
    tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate('+(right?'-100%':'0')+',-50%)'
    const start=x+(right?-1:1)*tag.offsetWidth
    line.style.display='';line.classList.toggle('hot',p===focus)
    line.firstChild.setAttribute('d','M'+start+' '+y+' H'+(start+(p.x-start)*.42)+' L'+p.x+' '+p.y)
    line.lastChild.setAttribute('cx',p.x);line.lastChild.setAttribute('cy',p.y)
   })
  })
 }
 const anchor=V(),tmp=V()
 toggle.setAttribute('aria-pressed','false')
 return {markers:()=>({
  width:root.clientWidth,height:root.clientHeight,
  pins:parts.flatMap(({tag,x,y,row,right},i)=>tag.hidden?[]:[{n:i+1,x,y,row,right}]),
 }),snapshot:()=>({name:locked?.name,show}),restore(saved,value){
  expanded=!!value
  mode(saved.show)
  if(saved.name)pin(parts.find(p=>p.name===saved.name),false)
 },setScope(next){
  scope=next;point=null;highlight(null);pin(null,false)
 },select:i=>pin(parts[i],false),draw(value){
  if(!!value!==expanded){expanded=!!value;show=expanded;toggle.setAttribute('aria-pressed',String(show))}
  const focus=hover||locked
  if(focus){paint??=focusPass(r,cam);paint(focus)}
  layout()
 },dispose(){if(lift&&cam.view===lastView&&lastView.offsetY===lastY){lastView.offsetY-=lift;cam.updateProjectionMatrix()}events.abort();obs.disconnect();cancelAnimationFrame(scheduled);paint?.dispose();canvas.style.cursor='';note.remove();layer.remove();toggle.remove()}}
}
