import {track} from '../transport/rail.js'

export const fallsDistance=1257.5, summit=13.5
const origin=track(fallsDistance),c=-Math.cos(origin.yaw),s=Math.sin(origin.yaw)
export const fallsYaw=origin.yaw
export const fallsEntrance={x:origin.x+16*c-12*s,z:origin.z-16*s-12*c}
export function nearFalls(x,z){
 return Math.hypot(x-origin.x,z-origin.z)<45
}
export function fallsLocal(x,z){
 const a=x-origin.x,b=z-origin.z
 if(Math.abs(a)>23||Math.abs(b)>23)return
 return [a*c-b*s,a*s+b*c]
}
export function stairHeight(u){
 return summit*Math.max(0,Math.min(1,(8-u)/15))
}

// The gallery runs beside the stairs and connects only at the top landing.
export function fallsFloor(x,z){
 const p=fallsLocal(x,z)
 if(!p)return
 const [u,v]=p
 // The rock flares past the entrance, so the lane reaches out in front of it.
 if(Math.abs(v+12)<1.12&&u>=-9.35&&u<=12.6)return stairHeight(u)
 if(u>=-9.35&&u<=-7.35&&v>=-13.12&&v<=-8)return summit
 if(u>=-9.35&&u<=9.35&&v>=-9.45&&v<=-5.95){
  if(v< -8.7&&Math.abs(u-4)<1.8)return null
  if(v> -7.12&&(Math.abs(u+4)<.52||Math.abs(u-6)<.52))return null
  return summit
 }
 if(Math.abs(u)<12.4&&(v> -16.6&&v< -4.1||v>4.1&&v<18))return null
}
