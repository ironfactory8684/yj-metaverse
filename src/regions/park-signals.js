import {local,park} from './football.js'

// Seconds on the shared fleet clock. Each direction gets 20 seconds green,
// three yellow and one all-red before the other direction opens.
export const cycle=48
export function phaseAt(seconds){
 const t=seconds%cycle
 return Math.floor(t/24)*3+(t%24<20?0:t%24<23?1:2)
}
export function green(axis,seconds){
 return phaseAt(seconds)===axis*3
}
export function nextGreen(axis,seconds){
 return green(axis,seconds)?seconds:seconds+(axis*24-seconds%cycle+cycle)%cycle
}

// Approach lines in local metres, paired across each junction. The two
// crossings around 225beon-gil enclose ONE junction, not two stop points.
export const streets=[
 {axis:0,name:'하늘중앙로',origin:154.64,slope:-.0126,width:20,lines:[[-195,-152.85],[-44.15,-17.85],[96.85,142]]},
 {axis:1,name:'하늘달빛로',origin:-176.1,slope:-.0058,width:26,lines:[[13.85,24.15],[135.85,172]]},
 {axis:1,name:'자연대로',origin:120.68,slope:.009,width:28.6,lines:[[132.85,169]]}
]
export const clearance=.85
export const busLength=10.9

// Return the nearest line ahead of the front bumper. Ignore the opposite
// direction, other streets and cars already clearing the intersection.
export function approach(position,yaw,halfLength){
 if(Math.abs(position.x-park.x)>370||Math.abs(position.z-park.z)>370||Math.abs(position.y||0)>1)return
 const {x,z}=local(park,position)
 const dx=Math.cos(yaw+park.r),dz=Math.sin(yaw+park.r)
 const axis=Number(Math.abs(dz)>Math.abs(dx)),u=axis?z:x,v=axis?x:z
 const dir=axis?dz:dx
 let nearest
 for(const street of streets){
  if(street.axis!==axis||Math.abs(v-street.origin-street.slope*u)>street.width/2+.5)continue
  for(const pair of street.lines){
   const line=pair[dir>0?0:1],gap=(line-u)/dir-halfLength
   if(gap>=0&&(!nearest||gap<nearest.gap))nearest={axis,line,gap}
  }
 }
 return nearest
}
export function stopDistance(car,yaw,seconds){
 const light=approach(car,yaw,car.l)
 if(!light||green(light.axis,seconds))return Infinity
 return Math.max(0,light.gap-clearance)
}
