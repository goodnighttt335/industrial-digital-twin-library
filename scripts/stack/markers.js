export function markers(viewer,parts){
 const host=document.getElementById('markers'),svg=document.getElementById('leaders')
 const tags=parts.map(([name],i)=>{
  const b=document.createElement('button')
  b.dataset.part=i;b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span>'+name+'</span>';b.title=name
  host.append(b);return b
 })
 let last=''
 return (mode,k,e,only,labels)=>{
  const w=host.clientWidth,h=host.clientHeight,small=w<570
  const list=[]
  tags.forEach((b,i)=>{
   const [u,v,z]=viewer.project(i),x=Math.round(w*u),y=Math.round(h*v)
   b.hidden=only||!labels||i!==k&&e<.5||i<8&&mode==='cab'||i>=8&&mode==='machine'||z>1||u<0||u>1||v<0||v>1
   if(!b.hidden)list.push({x,y,i,b,right:u>.5})
  })
  const stamp=[w,h,k,...list.map(({x,y,i})=>[i,x,y].join('/'))].join('|')
  if(last===stamp)return
  last=stamp
  let html=''
  for(const right of [true,false]){
   const side=list.filter(a=>a.right===right).sort((a,b)=>a.y-b.y)
   const space=Math.min(42,(h-122)/Math.max(1,side.length-1))
   let prev=55-space
   side.forEach(({i,x,y,b},j)=>{
    const cy=Math.round(Math.max(prev+space,Math.min(y,h-64-space*(side.length-1-j))))
    prev=cy
    b.className=i===k?'picked':''
    const width=small?30:119
    b.style.transform='translate('+(right?w-width-12:12)+'px,'+(cy-15)+'px)'
    const end=right?w-width-12:width+12,mid=x+Math.sign(end-x)*Math.min(Math.abs(end-x)*.8,Math.abs(y-cy))
    html+='<g class="'+(i===k?'active':'')+'"><path d="M'+x+' '+y+' L'+mid+' '+cy+' H'+end+'"/><circle cx="'+x+'" cy="'+y+'" r="'+(i===k?5:3.5)+'"/></g>'
   })
  }
  svg.innerHTML=html
 }
}
