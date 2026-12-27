import * as T from 'three'
import {blocks,body,contact,safeSpeed,separate} from '../player/traffic-physics.js'
import {alignVehicle,roadHeight} from '../player/steering.js'
import {distance,point} from '../map/graph.js'
import {avenue} from '../regions/district.js'
import {campLane} from '../regions/play.js'
import {park as stadium} from '../regions/football.js'
import {stopDistance} from '../regions/park-signals.js'

const {sin,cos,PI}=Math
// Metres from the mapped centre line to the right-hand driving lane.
export function laneOffset(e){
 const {crossing,name,width,one}=e
 return crossing?0:avenue(e)?6.02:name.includes('터미널고가도로')?width*.23:one?0:Math.min(width*.23,2.1)
}
export function place(o,obj,dx=0,dz=0){
 const {x,z}=point(obj),{angle}=obj.e,off=laneOffset(obj.e)
 const px=x-sin(angle)*off+dx,pz=z+cos(angle)*off+dz
 o.position.set(px,roadHeight(obj.e,obj.s,px,pz),pz)
 alignVehicle(o,angle,obj.e)
}
export function carBody(o){
 return body(o.position,-o.rotation.y-PI/2)
}

// Ambient cars around the visitor. `state` reads the game's current mode and clock.
export function trafficFlow({cars,net,player,driver,terminalEdges,move,obstacles,rand,state}){
 return function advance(dt,view,seconds){
  const {mode,clock}=state(),fixed=obstacles()
  if(mode==='car')fixed.push(carBody(player))
  const bodies=cars.map(t=>t.e&&t.o.visible?carBody(t.o):null)
  for(const [i,t] of cars.entries()){
   const fresh=!t.e||distance(t.o.position,player.position)>530
   if(fresh){
    if(t.retry>clock)continue
    const a=rand()*2*PI,r=i<10?24+rand()*85:80+rand()*360
    Object.assign(t,net.nearest(player.position.x+cos(a)*r,player.position.z+sin(a)*r,e=>e.width>=7&&!terminalEdges.has(e)))
    place(t.o,t)
    t.velocity=0;t.dx=t.dz=0
   }
   const others=fixed.concat(bodies.filter((b,j)=>b&&j!==i))
   let before=carBody(t.o)
   const reserved=driver.target?.breakfast&&(driver.e.name===t.e.name||driver.path.some(e=>e.name===t.e.name))
   if(fresh&&(reserved||distance(t.o.position,player.position)<(i<10?18:50)||others.some(b=>contact(before,b)))){
    t.o.visible=false;t.e=null;t.retry=clock+.65;bodies[i]=null;continue
   }
   // Return toward the lane gradually after a side impact.
   const offsetX=t.dx||0,offsetZ=t.dz||0
   place(t.o,t)
   const lane=carBody(t.o)
   const decay=Math.exp(-dt*1.6)
   const corrected=separate({...lane,x:lane.x+offsetX*decay,z:lane.z+offsetZ*decay},others)
   t.dx=corrected.x-lane.x;t.dz=corrected.z-lane.z
   place(t.o,t,t.dx,t.dz)
   corrected.y=t.o.position.y
   before=corrected
   const yieldToWalker=mode==='walk'&&!view&&t.o.position.distanceTo(player.position)<6
   const remaining=stopDistance(before,t.e.angle,seconds)
   if(fresh)t.parked=i<4&&distance(t.o.position,stadium)>370
   const limit=Math.hypot(before.x-7200,before.z+200)<175?30/3.6:t.v
   const desired=t.parked||yieldToWalker?0:safeSpeed(before,others,Math.min(limit,t.v,Math.sqrt(8*remaining)))
   t.velocity=T.MathUtils.clamp(desired,t.velocity-6*dt,t.velocity+3.4*dt)
   const meters=Math.min(remaining,t.velocity*dt)
   if(meters===remaining)t.velocity=0
   const steps=Math.ceil(meters/.35)
   for(let n=0;n<steps;n++){
    const {e,s}=t
    move(t,meters/steps);place(t.o,t,t.dx,t.dz)
    const after=carBody(t.o)
    if(blocks(before,after,others)){
     Object.assign(t,{e,s,velocity:0});place(t.o,t,t.dx,t.dz)
     break
    }
    before=after
   }
   t.o.visible=!campLane(t.o.position)
   bodies[i]=before
  }
 }
}
