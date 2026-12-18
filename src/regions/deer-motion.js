import {coastPoint} from './coast-trail.js'
const {sin,cos,hypot}=Math
// Offsets stay on the planted side of the two paths. Each range is kept
// clear of the station, waterfall, playing fields and the camping pitches.
export const habitats=[
 [57,-39],[118,-40],[131,-43],[323,-36],[551,-38],[731,-26],
 [1472,-33],[1640,-34],[1860,-51],[2075,-31],[2290,-31],
 [3180,-23],[3720,-29],[4610,-25],[4880,-24],[5360,-21],[5610,-21]
]
const centers=habitats.map(([d,b])=>coastPoint(d,b))
const smooth=t=>t*t*(3-2*t)
const lifetime=16000

// Absolute time keeps the same path even when an animal was culled or a player joined late.
function path(i,ms,event){
 const [home,edge]=habitats[i],t=ms/1000+i*4.1
 const d=home+8*sin(t*.093),b=edge+1.8*sin(t*.23)
 const age=event?ms-event.at:Infinity
 if(age<0||age>=lifetime)return {d,b}
 const run=Math.min(1,age/2300)
 const back=smooth(Math.max(0,(age-3000)/(lifetime-3000)))
 const escape=1-(1-run)**1.5
 return {
  d:d*back+(event.d+event.dir*9*escape)*(1-back),
  b:b*back+(event.b+(edge-7-event.b)*escape)*(1-back)
 }
}
export function deerAt(i,ms,event){
 const {d,b}=path(i,ms,event),next=path(i,ms+50,event)
 const point=coastPoint(d,b),u=next.d-d,v=next.b-b
 const pace=Math.min(1,hypot(u,v)*20)
 const t=ms/1000+i*4.1
 const running=event&&ms-event.at<3000
 const graze=running?0:smooth(Math.max(0,Math.min(1,(sin(t*.53)-.29)/.65)))
 return {d,b,point,t,pace,graze,angle:Math.atan2(-v,u),phase:t*6+(running?(ms-event.at)*.012:0)}
}
export function scareDeer(events,clients,now){
 for(const [i,center] of centers.entries()){
  const previous=events[i]
  if(previous&&now-previous.at>=lifetime)delete events[i]
  if(previous&&now-previous.at<2300)continue
  let current,nearest=6,dir
  for(const {state} of clients){
   if(state.room!=='world'||Math.abs(state.x-center.x)>32||Math.abs(state.z-center.z)>32)continue
   current??=deerAt(i,now,previous)
   const {x,z,yaw}=current.point,dx=x-state.x,dz=z-state.z
   const distance=hypot(dx,dz)
   if(distance>=nearest)continue
   nearest=distance
   dir=dx*cos(yaw)+dz*sin(yaw)>0?1:-1
   if(Math.abs(current.d-habitats[i][0]+dir*9)>18)dir=-dir
  }
  if(dir)events[i]={at:now,d:current.d,b:current.b,dir}
 }
}
// Same timestamp conflicts must resolve identically regardless of cache read order.
export function mergeDeer(events,incoming,now){
 for(const [id,event] of Object.entries(incoming??{})){
  if(now-event.at>=lifetime)continue
  const old=events[id]
  if(!old||event.at>old.at||event.at===old.at&&JSON.stringify(event)>JSON.stringify(old))events[id]=event
 }
}
