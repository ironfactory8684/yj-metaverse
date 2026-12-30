import * as T from 'three'
import {approach} from './port-layout.js'

// Ship-shaped gate over the pier road, March 2026 street view. Its bow points
// to the market side. r is metres across the road, y metres above it.
const half=7.4
// The lowest point keeps the 6.6 m clearance the chase camera needs.
const keel=r=>6.6+(r<0?1.75*(-r/half)**2.3:.5*(r/half)**2)
const depth=r=>r<0?.8-.66*(-r/half)**1.4:.8+.75*(r/half)**1.6
const sheer=r=>keel(r)+depth(r)

export function pierGate(group,box,sign){
 const at=82,yaw=approach.yaw,land=yaw-Math.PI/2,sea=yaw+Math.PI/2
 const [cx,cz]=approach.at(at)
 const gate=new T.Group();gate.position.set(cx,0,cz);gate.rotation.y=land;group.add(gate)
 // Local +x runs towards the bow and +z faces the town.
 const steps=Array.from({length:41},(_,i)=>-half+i*half/20)
 function solid(low,high,thick,color,points=steps,bevel=.03){
  const shape=new T.Shape(points.map(r=>new T.Vector2(r,low(r))).concat([...points].reverse().map(r=>new T.Vector2(r,high(r)))))
  const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
  g.translate(0,0,-thick/2)
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.5}))
  o.castShadow=o.receiveShadow=true;gate.add(o)
 }
 solid(keel,r=>keel(r)+depth(r)*.34,.86,0xa52a30)
 solid(r=>keel(r)+depth(r)*.34,r=>keel(r)+depth(r)*.42,.84,0xe6e2d8,steps,0)
 solid(r=>keel(r)+depth(r)*.42,sheer,.8,0x25335c)
 // Yellow wheelhouse tapering towards the lettering, with a red mast.
 const cabin=Array.from({length:21},(_,i)=>1.9+i*.21)
 solid(sheer,r=>sheer(r)+.04+.86*Math.sin(Math.PI*Math.min(1,(r-1.9)/6.2))**1.2,.62,0xf0b52b,cabin)
 const [mx,mz]=approach.at(at,5.3),mast=sheer(5.3)+.8
 box(mx,mast+.25,mz,.9,.5,.5,0xb23a2e,land)
 box(mx,mast+.95,mz,.12,1.1,.12,0xb23a2e,land)
 // Deck slats run from the stern to the wheelhouse.
 for(let k=1;k<=4;k++){
  const rail=steps.filter(r=>r<3.1-k*.25)
  solid(r=>sheer(r)+k*.235-.05,r=>sheer(r)+k*.235+.05,.14,0x6b3a32,rail,0)
 }
 for(let r=-6.6;r<2;r+=1.65){
  const [x,z]=approach.at(at,r)
  box(x,sheer(r)+.48,z,.09,.98,.2,0x6b3a32,land)
 }
 // Each side reads left to right, so the sea side lists the letters in reverse.
 const slots=[-4,-2.35,-.7,.95]
 for(const [side,rot] of [[-1,land],[1,sea]])for(const [i,ch] of [...'구읍뱃터'].entries()){
  const r=slots[side<0?i:3-i],[x,z]=approach.at(at+side*.3,r)
  sign(ch,x,sheer(r)+.88,z,1.42,1.5,'#1f4030','#ffd23a',rot)
 }
 for(const [side,rot] of [[-1,land],[1,sea]]){
  const [x,z]=approach.at(at+side*.47,5),o=sign('WELCOME',x,keel(5)+depth(5)*.72,z,2.5,.46,'transparent','#ffd23a',rot)
  o.material.transparent=true;o.material.depthWrite=false
 }
 // Posts stand on the verge beside the railings.
 for(const r of [-5.85,5.85]){
  const [x,z]=approach.at(at,r),top=keel(r)+.2
  box(x,top/2,z,.42,top,.42,0x5e2c29,land)
  box(x,.18,z,.75,.36,.75,0xa39f97,land)
  box(x,.62,z,.5,.5,.5,0xe7b52c,land)
 }
}
