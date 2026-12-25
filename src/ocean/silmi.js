import {crossingLevel} from './tide.js'

// The mapped route runs west to east. Use a single strip at bends so
// adjacent cross sections share their vertices without gaps or overlaps.
export const silmiPath=[[-9170,9664],[-9113,9676],[-9025,9707],[-8863,9795],[-8822,9810]]
export const silmiWidth=19
const west=silmiPath[0][0],east=silmiPath.at(-1)[0]
const half=silmiWidth*.56,crest=2
function section(x){
 const i=silmiPath.findIndex((p,i)=>i>0&&x<=p[0])
 const [a,b]=silmiPath[i-1],[u,v]=silmiPath[i]
 const z=b+(v-b)*(x-a)/(u-a)
 // Existing beach meshes reach the channel near x=-9113 and -8863.
 const t=Math.max(0,1-Math.abs(x+8996)/111)
 const y=-.14+(crossingLevel+.14)*t*t*(3-2*t)
 return {x,z,y}
}
export const silmiSections=Array.from({length:east-west+1},(_,i)=>section(west+i))

// A flat crown leaves room to pass at the last instant before closure.
// The sides descend linearly, matching both triangles in each mesh quad.
function drop(r){return .32*Math.max(0,Math.abs(r)-crest)/(half-crest)}
export function silmiHeight(x,z){
 if(x< -9135||x> -8848||z<9650||z>9820)return
 const i=Math.floor(x)-west,a=silmiSections[i],b=silmiSections[i+1],f=x-a.x
 const r=z-(a.z+(b.z-a.z)*f)
 if(Math.abs(r)>half)return
 return a.y+(b.y-a.y)*f-drop(r)
}

export function silmiExit(x,z){
 const island={x:-9140,z:9670},muui={x:-8840,z:9803}
 return Math.hypot(x-island.x,z-island.z)<Math.hypot(x-muui.x,z-muui.z)?island:muui
}

export function silmiBands({x,z,y}){
 const margin=half+7+1.7*Math.sin(x*.084)+1.2*Math.cos(z*.317)
 const band=(r,color)=>[z+r,y-drop(r),color]
 return [[z-margin,-1.91,0x807263],band(-half,0x9c896c),band(-crest,0xc9b38b),
  band(crest,0xd3bd93),band(half,0x9e8d73),[z+margin,-1.91,0x806e5c]]
}
