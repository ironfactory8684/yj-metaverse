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

// Cars are ordered by departure, including on the return track. The trailing
// motor supplies extra thrust until it catches the leader. Contact persists.
export function advanceTrain(cars,dt){
 const ordered=[...cars].sort((a,b)=>a.depart-b.depart)
 for(const [i,c] of ordered.entries()){
  const gap=i?ordered[i-1].distance-c.distance:Infinity
  const limit=Math.min(9,Math.sqrt(4+4*Math.max(0,Math.abs(c.distance-2800)-3.15)),Math.sqrt(4*Math.max(0,5600-c.distance)))
  const target=limit===9&&gap<300?10.8:limit
  c.speed=Math.min(target,c.speed+2.25*dt)
  c.distance=Math.min(5600,c.distance+c.speed*dt)
  c.pushing=false
 }
 for(let i=ordered.length-1;i>0;i--){
  const a=ordered[i-1],b=ordered[i]
  if(a.distance-b.distance>3.15)continue
  a.distance=Math.min(5600,b.distance+3.15)
  a.speed=b.speed=Math.max(a.speed,b.speed)
  a.pushing=b.pushing=true
 }
 for(let i=1;i<ordered.length;i++){
  const a=ordered[i-1],b=ordered[i]
  if(b.distance>=a.distance-3.151){
   b.distance=Math.max(0,a.distance-3.15);b.speed=a.speed
  }
 }
 return ordered
}
export function bikeMotion(depart,now,motions){
 const m=motions?.[depart]
 if(!m)return trip(now-depart)
 return {...m,distance:Math.min(5600,m.distance+m.speed*Math.min(.35,Math.max(0,(now-m.at)/1000)))}
}
