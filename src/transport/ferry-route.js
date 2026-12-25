import {berth} from '../regions/port-layout.js'
import * as T from 'three'

// Coordinates in the rotated Eunhasu-ro frame. The ferry backs out along
// the pier, rounds its head and approaches the west shore of Wolmido.
export const route=new T.CatmullRomCurve3([
 berth(0),berth(42),[193,-298],[285,-215],[409,-65],[955,392],
 [1450,952],[1610,1115],[1675,1160],[1730,1160]
].map(([x,z])=>new T.Vector3(x,0,z)))
route.arcLengthDivisions=600
export const duration=84
export function voyageAt(seconds,back=false){
 const t=T.MathUtils.clamp(seconds/duration,0,1)
 const distance=t*t*(3-2*t)
 const u=back?1-distance:distance
 const p=route.getPointAt(u),dir=route.getTangentAt(u)
 return {p,yaw:Math.atan2(-dir.x,-dir.z),power:4*t*(1-t),distance}
}

