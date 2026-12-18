import {heightAt} from '../airport/airport-roads.js'
import {wrap} from '../map/graph.js'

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
   const level=heightAt(e,s)
   if(Math.abs(level-y)>1)continue
   const rx=u-s*dx,rz=v-s*dz
   const d=Math.hypot(rx,rz)
   const edge=Math.max(0,d-(e.width/2-.95))
   const cost=edge*10+d*.18+3*(1-Math.abs(Math.cos(yaw-e.angle)))
   if(cost<score){
    score=cost
    best={e,s,level,edge,x:edge?x-rx*edge/d:x,z:edge?z-rz*edge/d:z}
   }
  }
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
   pose.yaw+=error*(1-Math.exp(-h*Math.min(4.6,Math.abs(speed)*.34)))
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
