// Both the server and renderer use the same timetable. One side takes 318 s
// including half the turn. The last four seconds of each cycle are for unloading.
export const interval=20000,capacity=4,duration=636000
// A four-seat bike leaves on demand. A full bike triggers a short dispatch queue.
export function reserve(now,bookings,target=null){
 const seats=new Map()
 for(const b of bookings)if(b&&b.depart+duration>now){
  if(!seats.has(b.depart))seats.set(b.depart,new Set())
  seats.get(b.depart).add(b.seat)
 }
 function free(depart){
  for(let seat=0;seat<capacity;seat++)if(!seats.get(depart)?.has(seat))return {depart,seat}
  return null
 }
 if(target!==null)return seats.has(target)?free(target):null
 const recent=[...seats.keys()].filter(d=>d<=now&&now-d<interval).sort((a,b)=>b-a)[0]
 if(recent===undefined)return free(now)
 if(now-recent<2600&&free(recent))return free(recent)
 if(seats.get(recent).size<capacity&&now-recent>=2600)return free(now)
 for(let d=recent+interval;;d+=interval)if(free(d))return free(d)
}
export function trip(elapsed){
 const t=Math.max(0,Math.min(duration,elapsed))/1000
 const u=Math.min(t,636-t)
 // Four-second linear acceleration, four-second braking into the semicircle.
 const cruise=(2800-8)/312
 let distance,speed
 if(u<4){
  speed=cruise*u/4;distance=speed*u/2
 }else if(u<312){
  speed=cruise;distance=cruise*(u-2)
 }else if(u<316){
  const v=u-312
  speed=cruise+(2-cruise)*v/4;distance=310*cruise+(speed+cruise)*v/2
 }else{
  speed=2;distance=2800-(318-u)*2
 }
 return {distance:t>318?5600-distance:distance,speed}
}
