import {stacker} from '../stacker.js'
import {signals,initial} from '../station-sim.js'
import {hardware} from '../stack/hardware.js'
export function stackMotion(root){
  const pose=stacker(null,null,hardware,null,root)
  const state=initial()
  state.run=true
  return u=>{state.t=u*24;pose(signals(state))}
}
