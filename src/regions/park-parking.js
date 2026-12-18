import {park,local,point} from './football.js'

// Parking bays and access aisles in park coordinates. Keep the route graph
// on the centre lines while allowing manual steering all the way to a bay.
const aisles=[
 [-75,0,105,133],[-100,-70,117,122],[-99,-95,119,148],
 [-129,-117,-104,-21],[-165,-120,-104,-100],
 [-165,-146,-92,-73],[-165,-152,-67,-51]
]
function nearby(x,z){
 return Math.abs(x-park.x)<240&&Math.abs(z-park.z)<240
}
function closest(x,z){
 let best
 for(const [l,r,t,b] of aisles){
  const u=Math.max(l,Math.min(r,x)),v=Math.max(t,Math.min(b,z))
  const edge=Math.hypot(x-u,z-v)
  if(!best||edge<best.edge)best={x:u,z:v,edge}
 }
 return best
}
export function inParkLot(p){
 if(!nearby(p.x,p.z))return false
 const {x,z}=local(park,p)
 return closest(x,z).edge<.01
}
export function withParkParking(project,net){
 return (x,z,yaw,y)=>{
  const road=project(x,z,yaw,y)
  if(!nearby(x,z)||y>.5)return road
  const p=local(park,{x,z}),q=closest(p.x,p.z)
  if(q.edge>2||q.edge>0&&road&&road.edge<q.edge)return road
  const pos=point(park,q.x,q.z)
  const ref=road??net.nearest(x,z,e=>!e.bridge&&!e.platform)
  return {...pos,e:ref.e,s:ref.s,edge:q.edge,level:0,parking:true}
 }
}
