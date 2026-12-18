import {elevation,templeFloor} from './baegun-layout.js'

// Lift the chase camera enough to clear the entire sightline to the torso.
export function mountainCameraY(x,y,z,cx,cy,cz){
 const pivot=y+1.15
 for(let i=1;i<=12;i++){
  const t=i/12,u=x+(cx-x)*t,v=z+(cz-z)*t
  const ground=templeFloor(u,v)||elevation(u,v)
  cy=Math.max(cy,pivot+(ground+.62-pivot)/t)
 }
 return cy
}
