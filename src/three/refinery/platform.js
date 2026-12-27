import * as T from 'three'
import {group,mesh,box,cyl,rod,pi,graphite,stainless,zinc,yellow} from './hardware.js'

// The two levels of bars touch at their edges. The open grid casts its own
// shadows and stays open when exported, without alpha textures or a solid backing.
function grating(p,x,level,width,depth,fine){
  if(!fine){
    box(p,zinc,x,level-.014,0,width,.028,depth)
    return
  }
  const count=Math.round(width/.039)
  for(let i=0;i<=count;i++){
    const u=x+(i/count-.5)*(width-.008)
    box(p,zinc,u,level-.017,0,.008,.022,depth)
  }
  for(let i=0;i<=6;i++){
    const z=(i/6-.5)*(depth-.011)
    box(p,stainless,x,level-.003,z,width,.006,.011)
  }
}

function anchor(p,x,z,fine){
  box(p,zinc,x,.008,z,.13,.016,.109)
  if(!fine)return
  for(const side of [-1,1]){
    cyl(p,stainless,x+.046*side,.019,z,.015,.006,'y',10)
    cyl(p,graphite,x+.046*side,.028,z,.011,.012,'y',6)
  }
}

// Rolled corners carry one continuous handrail around the front and left
// edges. Keep the valve side and the landing at the right open.
function railing(p,fine){
  const a=.744,b=.246,top=.877,r=.013,R=.057
  const bar=(start,end,radius=r)=>rod(p,yellow,start,end,radius,fine?10:6)
  const inset=R*(1-Math.SQRT1_2)
  for(const [x,z,end] of [[-a,-b,top-R],[-a+inset,b-inset,top],[0,b,top],[a,b,top-R]]){
    bar([x,.296,z],[x,end,z])
    if(fine){
      box(p,zinc,x,.309,z,.071,.018,.071)
      cyl(p,yellow,x,.347,z,.021,.06,'y',10)
    }
  }
  const elbow=new T.TorusGeometry(R,r,fine?8:5,fine?10:5,pi/2)
  mesh(p,yellow,elbow,a-R,top-R,b)
  mesh(p,yellow,elbow,-a,top-R,-b+R).rotation.y=pi/2
  mesh(p,yellow,elbow,-a+R,top,b-R).rotation.set(pi/2,0,pi/2)
  bar([-a+R,top,b],[a-R,top,b])
  bar([-a,top,-b+R],[-a,top,b-R])
  const corner=new T.TorusGeometry(R,.01,6,8,pi/2)
  mesh(p,yellow,corner,-a+R,.587,b-R).rotation.set(pi/2,0,pi/2)
  bar([-a+R,.587,b],[a,.587,b],.01)
  bar([-a,.587,-b],[-a,.587,b-R],.01)
  box(p,yellow,0,.334,.277,1.57,.071,.011)
  box(p,yellow,-.783,.334,0,.011,.071,.552)
}

/** Small two-step service landing. Origin at floor centre, steps towards +X. */
export function platform(parent,x,z,{fine=true}={}){
  const p=group(parent,x,0,z)
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const u=i*.703,v=j*.211
      anchor(p,u,v,fine)
      box(p,graphite,u,.124,v,.052,.216,.052)
    }
    // Longitudinal channels and transverse angles under the bearing bars.
    box(p,graphite,0,.244,i*.262,1.58,.056,.019)
    box(p,zinc,0,.264,i*.252,1.58,.016,.066)
    if(fine)box(p,zinc,0,.219,i*.254,1.58,.01,.055)
    box(p,zinc,i*.779,.245,0,.021,.054,.5)
    box(p,graphite,i*.698,.234,0,.07,.04,.501)
  }
  grating(p,0,.30,1.58,.545,fine)
  railing(p,fine)

  for(const side of [-1,1]){
    const v=side*.243
    // Stringers meet the end frame at their top and rest on the stair feet.
    anchor(p,1.255,side*.214,fine)
    const beam=box(p,graphite,1.026,.1235,v,.542,.068,.022)
    beam.rotation.z=-Math.atan2(.167,.51)
    for(const [u,h] of [[.92,.2],[1.185,.1]]){
      box(p,zinc,u,h-.042,side*.224,.251,.028,.028)
      if(fine){
        box(p,zinc,u,h-.059,v,.222,.067,.018)
        for(const sign of [-1,1]){
          cyl(p,stainless,u+sign*.07,h-.057,v+side*.015,.012,.017,'z',6)
        }
      }
    }
  }
  for(const [u,h] of [[.92,.2],[1.185,.1]]){
    grating(p,u,h,.25,.472,fine)
    box(p,yellow,u+.124,h-.015,0,.019,.03,.478)
  }
  return p
}
