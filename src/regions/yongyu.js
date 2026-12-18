import {point} from './football.js'
import {yongyu,centerFootprint} from './coast-sites.js'

// Metres in the local frame of the blue gable. Share footprints with the atlas.
export const buildings={
 hall:[3,0,24,10.6,8.3],
 kitchen:[28,0,19,7,3.5],
 center:centerFootprint
}
export function yongyuMap(data){
 function xy(x,z){
  const p=point(yongyu,x,z)
  return [p.x,p.z]
 }
 for(const [x,z,w,d,h] of Object.values(buildings)){
  const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>xy(x+i*w/2,z+j*d/2))
  if(x===centerFootprint[0]&&z===centerFootprint[1]){
   ring.splice(1,1,xy(x+14.4,z-d/2),xy(x+14.4,z+7),xy(x+12,z+7))
  }
  data.buildings.push([h,ring,'yongyu'])
 }
 // Connect the courtyard to existing road nodes without moving the bus routes.
 data.roads.push(['','service',5.8,0,0,[[-8688.5,5187.5],xy(11,83),xy(15,47),xy(17,21),xy(21,14),xy(55,14),xy(69,11),xy(74,-23),[-8526.8,5120.5]]])
}
