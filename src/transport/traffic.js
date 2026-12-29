import {local,tollRoad} from './toll-plaza.js'
import * as T from 'three'
import {blocks,body,contact,safeSpeed,separate} from '../player/traffic-physics.js'
import {alignVehicle,roadHeight} from '../player/steering.js'
import {distance,point} from '../map/graph.js'
import {avenue} from '../regions/district.js'
import {campLane} from '../regions/play.js'
import {park as stadium} from '../regions/football.js'
import {stopDistance} from '../regions/park-signals.js'

const {sin,cos,PI}=Math
const airportApproach=e=>e.a.x>12800&&e.name==='인천국제공항고속도로'
// Metres from the mapped centre line to the right-hand driving lane.
export function laneOffset(e,s=0){
 const {crossing,name,width,one}=e
 if(tollRoad(e)){
  const t=T.MathUtils.clamp((75-Math.abs(local(e.a.x+s*cos(e.angle),e.a.z+s*sin(e.angle)).u))/42,0,1)
  return 4.9*t*t*(3-2*t)
 }
 return crossing?0:avenue(e)?6.02:name.includes('터미널고가도로')?width*.23:one?0:Math.min(width*.23,2.1)
}
export function bridgeOffset(e,s,lane){
 if(airportApproach(e)&&lane!=null){
  const d=Math.abs(e.a.x+s*cos(e.angle)-13600)
  const t=T.MathUtils.clamp((155-d)/105,0,1)
  return (lane-1)*4.2*t*t*(3-2*t)
 }
 if(e.crossing?.key==='yeongjong'&&lane!=null){
  const fade=T.MathUtils.clamp(roadHeight(e,s,e.a.x,e.a.z)/4,0,1)
  return lane*1.77*fade
 }
 if(!lane)return 0
 if(e.crossing?.key==='sky')return 3.55*lane
 if(e.crossing?.key!=='incheon')return 0
 const width=Math.min(3.6,(e.width-3)/2)
 const fade=T.MathUtils.clamp(roadHeight(e,s,e.a.x,e.a.z)/5,0,1)
 return lane*width*fade
}
export function place(o,obj,dx=0,dz=0){
 const {x,z}=point(obj),{angle}=obj.e,off=laneOffset(obj.e,obj.s)+bridgeOffset(obj.e,obj.s,obj.bridgeLane)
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
  const focus=view&&(view===driver.e?.crossing?.approachView||driver.e?.crossing?.key==='sky'||driver.e?.crossing?.key==='yeongjong'&&driver.e.crossing.views.indexOf(view)>=3)?{x:view[0],z:view[2]}:player.position
  const bodies=cars.map(t=>t.e&&t.o.visible?carBody(t.o):null)
  for(const [i,t] of cars.entries()){
   const fresh=!t.e||distance(t.o.position,focus)>530
   if(fresh){
    if(t.retry>clock)continue
    const a=rand()*2*PI,r=i<10?24+rand()*85:80+rand()*360
    const x=focus.x+cos(a)*r,z=focus.z+sin(a)*r
    const deck=driver.e?.crossing?.key==='yeongjong'&&focus.x>6350&&focus.x<8550
    const candidate=deck&&net.nearest(x,z,e=>e.crossing===driver.e.crossing&&(e.width>10)===(i%4<2)&&(e.b.x>e.a.x)===(i%2===0))
    Object.assign(t,candidate||net.nearest(x,z,e=>e.width>=7&&!terminalEdges.has(e)))
    t.bridgeLane=t.e.crossing?.key==='yeongjong'?(i%8<4?-1:1):i%3-1
    place(t.o,t)
    t.velocity=t.e.crossing?18:0;t.dx=t.dz=0
   }
   const others=fixed.concat(bodies.filter((b,j)=>b&&j!==i))
   let before=carBody(t.o)
   const reserved=driver.target?.breakfast&&(driver.e.name===t.e.name||driver.path.some(e=>e.name===t.e.name))
   if(fresh&&(reserved||distance(t.o.position,focus)<(i<10?18:50)||others.some(b=>contact(before,b)))){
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
   const sky=t.e.crossing?.key==='sky',yj=t.e.crossing?.key==='yeongjong',main=sky||yj||t.e.crossing?.key==='incheon'
   const airport=airportApproach(t.e)
   const cruise=sky?15-t.bridgeLane*1.25+i%3*.2:airport?Math.min(24,Math.sqrt((t.bridgeLane===1?69.44:278)+8*Math.max(0,Math.abs(before.x-13600)-18))):yj?(t.e.width>10?23:19)-t.bridgeLane*2+i%3*.4:main?23.5-2.8*t.bridgeLane+i%4*.42:t.v
   if(fresh)t.parked=Math.hypot(t.o.position.x-2144,t.o.position.z+2448)>145&&!main&&t.e.type!=='motorway'&&!tollRoad(t.e)&&i<4&&distance(t.o.position,stadium)>370
   const limit=tollRoad(t.e)?Math.sqrt((30/3.6)**2+8*Math.max(0,Math.abs(local(before.x,before.z).u)-20)):Math.hypot(before.x-7200,before.z+200)<175?30/3.6:cruise
   const desired=t.parked||yieldToWalker?0:safeSpeed(before,others,Math.min(limit,cruise,Math.sqrt(8*remaining)))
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
