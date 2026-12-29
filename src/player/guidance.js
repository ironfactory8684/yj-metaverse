import {body,contact,safeSpeed} from './traffic-physics.js'
import {point,wrap} from '../map/graph.js'
const {sin,cos}=Math

// Route guidance keeps the destination through contacts, detours and manual steering.
const waitLimit=2,handsOff=1.2
export function guidance({net,driver,laneOffset}){
 let held=false,waited=0,passing=0,released=0,shift=0
 const position=()=>{
  const {x,z}=point(driver),a=driver.e.angle,off=laneOffset(driver.e)
  return {x:x-sin(a)*off,z:z+cos(a)*off}
 }
 return {
  get offset(){return shift},
  get passing(){return passing>0},
  reset(){waited=passing=released=shift=0},
  // Brake behind a vehicle in this lane, but only as hard as the car can.
  limit(speed,here,others,dt){
   held=false
   if(speed<=0)return speed
   if(passing)return Math.min(speed,Math.max(20,speed-30*dt))
   const safe=safeSpeed(here,others,60)
   held=safe<12
   return Math.min(speed,Math.max(safe,speed-30*dt))
  },
  // Drift around a lasting obstruction or slow vehicle, then return once the lane is clear.
  // ponytail: contacts are ignored while passing; add gap finding if oncoming overlaps matter.
  step(dt,speed,gas,others,y){
   if(gas>0&&speed> -.6&&speed<(held?12:.6)&&!passing)waited+=dt
   else waited=0
   let started=false
   if(waited>waitLimit){waited=0;passing=.001;started=true}
   if(passing){
    passing+=dt
    const lane=body({...position(),y},driver.e.angle,14,2.4)
    if(passing>1.5&&!others.some(o=>contact(lane,o)))passing=0
   }
   const room=laneOffset(driver.e)+driver.e.width/2-1.1
   const goal=passing?-Math.max(0,Math.min(3,room)):0
   shift+=(goal-shift)*(1-Math.exp(-dt*Math.min(2.4,Math.abs(speed)*.5)))
   return started
  },
  // After the wheel is released, plan again from wherever the car now is.
  resume(dt,input,speed,pose,at){
   released=input||speed<0?0:released+dt
   if(released<handsOff||(released<4&&Math.abs(wrap(driver.e.angle-pose.yaw))>.5))return null
   released=0
   const path=net.route(driver,driver.target)
   if(path){
    const {x,z}=point(driver),a=driver.e.angle
    shift=Math.max(-12,Math.min(12,(at.z-z)*cos(a)-(at.x-x)*sin(a)-laneOffset(driver.e)))
   }
   return path??false
  }
 }
}
