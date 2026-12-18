import {CatmullRomCurve3,Vector3} from '../../node_modules/three/build/three.module.js'
import {leg,track} from '../transport/rail.js'

// Same east/south metre grid as the island shoreline. The walkway continues
// past the rail turnaround, inland of the mudflats and the elevated sky deck.
const end=track(leg,8)
const west=new CatmullRomCurve3([[end.x,end.z],[4320,1520],[4170,1539],[3990,1548],
 [3760,1549],[3560,1549],[3360,1565],[3170,1590],[3030,1622],[2939,1619],
 [2820,1689],[2690,1758],[2510,1852],[2310,1958],[2140,2049],[1950,2149],
 [1790,2231],[1610,2300],[1420,2362],[1300,2403]].map(([x,z])=>new Vector3(x,0,z)))
west.arcLengthDivisions=2000
export const trailLength=leg+west.getLength()
export function coastPoint(d,b=0){
 // Curve inland around three small shoreline buildings.
 for(const [center,shift] of [[2146,1.1],[4492,6.8],[4939,2]]){
  const delta=Math.abs(d-center)
  if(delta<40)b-=shift*(1+Math.cos(Math.PI*delta/40))/2
 }
 if(d<=leg)return track(d,8+b)
 const t=Math.min(1,(d-leg)/(trailLength-leg))
 const p=west.getPointAt(t),v=west.getTangentAt(t)
 return {x:p.x+b*v.z,z:p.z-b*v.x,yaw:Math.atan2(v.z,v.x)}
}
export const trailLine=Array.from({length:Math.ceil(trailLength/5)+1},(_,i)=>{
 const {x,z}=coastPoint(i*5)
 return [x,z]
})
export const restStops=[]
for(let d=36;d<trailLength-5;d+=36){
 if(d>=1212&&d<1242||d>=leg&&Math.abs(coastPoint(d).x-2932)<80)continue
 const b=d<leg?2.4:-3.3
 const p=coastPoint(d,b),yaw=p.yaw+(d<leg?1:-1)*Math.PI/2
 restStops.push({d,b,p,yaw})
}
export function benchSeats(x,z){
 const seats=[]
 for(const {p,yaw} of restStops){
  if(Math.abs(p.x-x)>3||Math.abs(p.z-z)>3)continue
  for(const side of [-.55,.55])seats.push({x:p.x+side*Math.cos(p.yaw),z:p.z+side*Math.sin(p.yaw),height:0,yaw})
 }
 return seats
}
