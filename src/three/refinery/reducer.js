import * as T from 'three'
import {pi,tau,group,mesh,cyl,ring,rod,box,blue,graphite,stainless,chrome,bronze,yellow,zinc} from './hardware.js'

// Teaching cutaway, with a common pitch for a single-start worm and its wheel.
// The flanks are simplified trapezoids, not manufacturing tooth profiles.
const teeth=26, wheelR=.082, wormR=.028, offset=wheelR+wormR
const pitch=tau*wheelR/teeth, axisHeight=.198

function casting(p,m,shape,y,depth,fine){
  const geometry=new T.ExtrudeGeometry(shape,{
    depth,curveSegments:fine?16:8,bevelEnabled:false
  })
  const part=mesh(p,m,geometry,0,y,0)
  part.rotation.x=-pi/2
  return part
}

// Rounded end around the vertical output shaft, extended on the right to
// house both worm bearings. The wall is hollow all the way to the lower pan.
function outline(radius,right,corner){
  const shape=new T.Shape()
  shape.moveTo(0,radius)
  shape.absarc(0,0,radius,pi/2,3*pi/2,false)
  shape.lineTo(right-corner,-radius)
  shape.quadraticCurveTo(right,-radius,right,-radius+corner)
  shape.lineTo(right,radius-corner)
  shape.quadraticCurveTo(right,radius,right-corner,radius)
  shape.closePath()
  return shape
}

function gearing(p,fine){
  const rim=new T.Shape()
  for(let tooth=0;tooth<teeth;tooth++){
    // At z=0 the worm crest enters the gap between two teeth.
    for(const [phase,r] of [[-.318,.0748],[-.115,.088],[.115,.088],[.318,.0748]]){
      const a=tau*(tooth+.5+phase)/teeth
      const x=r*Math.cos(a),z=-r*Math.sin(a)
      if(!tooth&&phase<-.3)rim.moveTo(x,z)
      else rim.lineTo(x,z)
    }
  }
  rim.closePath()
  const bore=new T.Path()
  bore.absarc(0,0,.045,0,tau,true)
  rim.holes.push(bore)
  const wheel=casting(p,bronze,rim,axisHeight-.017,.034,fine)
  // Align tooth lead with the worm helix across the whole wheel face.
  const pos=wheel.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),a=(pos.getZ(i)-.017)*pitch/(tau*wormR*wheelR)
    pos.setXY(i,x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a))
  }
  wheel.geometry.computeVertexNormals()
  cyl(p,bronze,0,axisHeight,0,.049,.023,'y',24)
  cyl(p,chrome,0,axisHeight,0,.031,.053,'y',20)
  cyl(p,graphite,0,axisHeight+.029,0,.022,.011,'y',6)
  if(fine)box(p,stainless,0,axisHeight+.029,.023,.009,.01,.014)

  cyl(p,stainless,offset,axisHeight,0,.0206,.245,'z',18)
  const turns=8,segments=turns*(fine?24:12)
  const helix=new T.PlaneGeometry(1,1,segments,3)
  const ribbon=helix.attributes.position
  const edge=[[-.318,.0204],[-.115,.034],[.115,.034],[.318,.0204]]
  for(let i=0;i<=segments;i++){
    const t=turns*(i/segments-.5),a=t*tau
    edge.forEach(([phase,r],j)=>{
      ribbon.setXYZ(j*(segments+1)+i,-r*Math.cos(a),r*Math.sin(a),(t+phase)*pitch)
    })
  }
  helix.computeVertexNormals()
  mesh(p,chrome,helix,offset,axisHeight,0)
}

/** Centre of the vertical valve stem at the base. Input handwheel faces +Z. */
export function reducer(body,cap,x,y,z,{fine=true}={}){
  const lower=group(body,x,y,z),upper=group(cap,x,y,z)
  const steps=fine?28:12
  cyl(lower,stainless,0,.062,0,.026,.124,'y',steps)
  cyl(lower,blue,0,.028,0,.061,.056,'y',steps)
  cyl(lower,graphite,0,.006,0,.082,.012,'y',steps)
  cyl(lower,blue,0,.101,0,.086,.045,'y',steps,.69)
  casting(lower,blue,outline(.131,.17,.038),.117,.035,fine)
  const wall=outline(.131,.17,.038)
  wall.holes.push(outline(.11,.15,.022))
  casting(lower,blue,wall,.152,.094,fine)
  cyl(lower,zinc,0,.164,0,.038,.029,'y',steps)
  gearing(lower,fine)
  for(const sign of [-1,1]){
    cyl(lower,zinc,offset,axisHeight,sign*.102,.033,.026,'z',steps)
    cyl(lower,blue,offset,axisHeight,sign*.135,.043,.02,'z',steps)
    cyl(lower,graphite,offset,axisHeight,sign*.146,.03,.007,'z',steps)
  }
  cyl(lower,stainless,offset,axisHeight,.164,.018,.054,'z',steps)
  cyl(lower,yellow,offset,axisHeight,.19,.028,.036,'z',steps)
  cyl(lower,zinc,offset,axisHeight,.213,.017,.012,'z',6)
  ring(lower,yellow,offset,axisHeight,.201,.087,.009,'z',steps)
  for(let i=0;i<5;i++){
    const a=i*tau/5,c=Math.cos(a),s=Math.sin(a)
    rod(lower,yellow,[offset+.02*c,axisHeight+.02*s,.187],
      [offset+.087*c,axisHeight+.087*s,.201],.006,8)
  }

  // The gasket and indication plate lift off with the cover.
  casting(upper,graphite,outline(.13,.169,.038),.246,.004,fine)
  casting(upper,blue,outline(.132,.171,.039),.25,.025,fine)
  cyl(upper,blue,0,.287,0,.066,.024,'y',steps,1.22)
  cyl(upper,zinc,0,.303,0,.057,.01,'y',steps)
  cyl(upper,graphite,0,.31,0,.047,.006,'y',steps)
  box(upper,yellow,0,.315,.014,.011,.004,.057)
  if(fine){
    for(const [u,v] of [[-.12,0],[-.084,.084],[-.084,-.084],[.018,.12],
      [.018,-.12],[.132,.12],[.132,-.12],[.16,0]]){
      cyl(upper,stainless,u,.277,v,.01,.004,'y',10)
      cyl(upper,graphite,u,.284,v,.008,.01,'y',6)
    }
    for(const sign of [-1,1]){
      cyl(lower,zinc,sign*.071,.016,0,.009,.012,'y',6)
      cyl(lower,zinc,0,.016,sign*.071,.009,.012,'y',6)
    }
  }
  return {lower,upper}
}
