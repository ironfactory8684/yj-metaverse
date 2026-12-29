import {driveGround} from '../transport/station-levels.js'
import {heightAt} from '../airport/airport-roads.js'
import {wrap} from '../map/graph.js'
import {funnel} from '../transport/toll-plaza.js'
import {terrainHeight} from '../terrain/elevation.js'

// The elevated decks have their own absolute profile above the surrounding ground.
const surfaceHeight=(x,z)=>driveGround(x,z)||terrainHeight(x,z)
const deck=e=>e&&(e.crossing||e.a.level||e.b.level)
export function roadHeight(e,s,x,z){
 return deck(e)?heightAt(e,s):surfaceHeight(x,z)
}

// Local -Z is the bonnet and +X the right wheel. Sample in the car's
// heading, independently of travel direction, so reversing keeps the same tilt.
export function alignVehicle(o,yaw,e){
 const {x,z}=o.position,c=Math.cos(yaw),s=Math.sin(yaw)
 let grade,bank
 if(deck(e)){
  const slope=((e.b.level||0)-(e.a.level||0))/e.length
  grade=slope*Math.cos(e.angle-yaw)
  bank=slope*Math.sin(e.angle-yaw)
 }else{
  grade=(surfaceHeight(x+1.43*c,z+1.43*s)-surfaceHeight(x-1.43*c,z-1.43*s))/2.86
  bank=(surfaceHeight(x-.96*s,z+.96*c)-surfaceHeight(x+.96*s,z-.96*c))/1.92
 }
 const pitch=Math.atan(grade)
 o.rotation.set(pitch,-yaw-Math.PI/2,Math.atan(bank*Math.cos(pitch)),'YXZ')
}

// Index nearby road segments once. Coordinates are metres, heading is positive clockwise.
export function roadSurface(edges){
 const cells=new Map(),size=48
 const cell=v=>Math.floor(v/size)
 for(const e of edges){
  const {a,b}=e
  const pad=e.width/2+2
  const dx=(b.x-a.x)/e.length,dz=(b.z-a.z)/e.length
  const segment={e,dx,dz}
  for(let i=cell(Math.min(a.x,b.x)-pad);i<=cell(Math.max(a.x,b.x)+pad);i++)
   for(let j=cell(Math.min(a.z,b.z)-pad);j<=cell(Math.max(a.z,b.z)+pad);j++){
    const key=i*4096+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(segment)
   }
 }
 return function project(x,z,yaw,y=0){
  let best,score=Infinity
  for(const {e,dx,dz} of cells.get(cell(x)*4096+cell(z))||[]){
   const u=x-e.a.x,v=z-e.a.z
   const s=Math.max(0,Math.min(e.length,u*dx+v*dz))
   const rx=u-s*dx,rz=v-s*dz
   const d=Math.hypot(rx,rz)
   const edge=Math.max(0,d-(e.width/2-.95))
   // The outer lanes of the wide toll plaza belong to it, not to a slip road beneath.
   const cost=edge*10+d*(e.toll?.04:.18)+3*(1-Math.abs(Math.cos(yaw-e.angle)))
   if(cost<score){
    const px=edge?x-rx*edge/d:x,pz=edge?z-rz*edge/d:z
    const level=roadHeight(e,s,px,pz)
    if(Math.abs(level-y)>1)continue
    score=cost
    best={e,s,level,edge,x:px,z:pz}
   }
  }
  if(best?.e.toll)[best.x,best.z]=funnel(best.x,best.z)
  return best
 }
}

// Bicycle steering with speed-sensitive lock. Releasing the wheel assists straightening,
// without forcing a return to the original lane.
export function drive(pose,project,speed,input,dt){
 const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps
 let road
 for(let i=0;i<steps;i++){
  const lock=.54/(1+(Math.abs(speed)/10.8)**1.8)
  pose.wheel+=(input*lock-pose.wheel)*(1-Math.exp(-h*(input?8:12)))
  const yawRate=speed*Math.tan(pose.wheel)/2.86
  const middle=pose.yaw+yawRate*h/2
  pose.yaw+=yawRate*h
  const dx=speed*h*Math.cos(middle),dz=speed*h*Math.sin(middle)
  road=project(pose.x+dx,pose.z+dz,pose.yaw,pose.level)
  if(!road)break
  pose.level=road.level;pose.x=road.x;pose.z=road.z
  let error=road.parking?0:wrap(road.e.angle-pose.yaw)
  if(Math.abs(error)>Math.PI/2)error=wrap(error+Math.PI)
  if(!input&&Math.abs(error)<.72){
   pose.yaw+=error*(1-Math.exp(-h*Math.min(4.6,Math.abs(speed)*.34)*(pose.assist??1)))
  }
  if(road.edge>.0001){
   // Let the wheels keep turning into a side street while the tyres
   // slide along the edge of the approach road.
   if(!input)pose.yaw+=error*(1-Math.exp(-h*7))
   speed*=Math.exp(-h*(.45+1.65*Math.abs(Math.sin(error))))
  }
 }
 if(road)pose.road=road
 return speed
}
