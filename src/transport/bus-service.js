import {terrainHeight} from '../terrain/elevation.js'
import {approach,busLength,clearance,cycle,green,nextGreen} from '../regions/park-signals.js'
import lines from './bus-paths.js'

// Position is a pure function of shared time, including when a client was indoors.
const dwell=8
function compile({number,names,paths,curbs},index){
 // Stagger new departures from the shared depot and arena.
 const added=index>=4
 const gap=cycle*(added?(number.startsWith('영종')||number.startsWith('M')?10:7):2)
 const offset=added?(index*37)%gap:({203:32,204:64})[number]??0
 let duration=offset
 const legs=paths.map((path,i)=>{
  const points=[]
  let length=0
  for(const [x,z,y,offset] of path){
   const p=points.at(-1)
   if(p){
    const delta=Math.hypot(x/10-p.x,z/10-p.z)
    if(delta<.05)continue
    length+=delta
   }
   points.push({x:x/10,z:z/10,y:y/10,off:offset/10,d:length})
  }
  return {name:names[i],curb:curbs[i]/10,length,points}
 })
 // Choose a loop boundary with room to distribute slack away from signals.
 if(added){
  const hits=legs.map((_,i)=>signalStops(legs,i).length)
  let best=0,cut=0,span=0
  for(let i=0;i<2*legs.length;i++){
   const j=i%legs.length
   span=hits[j]?0:span+legs[j].length
   if(span>best){best=span;cut=j+1}
  }
  legs.push(...legs.splice(0,cut))
 }
 // A periodic schedule lets every client sample the same bus, even if the
 // player joins during a red light. Plan the waits before publishing stop times.
 let lastSignal=-1
 for(const [i,leg] of legs.entries()){
  leg.start=duration
  leg.runs=[]
  let from=0,time=duration+dwell
  for(const signal of signalStops(legs,i)){
   lastSignal=i
   const direct=profile(from,leg.length,time)
   const crossing=time+timeAt(direct,signal.d+clearance)
   if(green(signal.axis,crossing))continue
   const braking=profile(from,signal.d,time)
   leg.runs.push(braking)
   time=nextGreen(signal.axis,braking.end)
   from=signal.d
  }
  const final=profile(from,leg.length,time)
  leg.runs.push(final)
  duration=final.end
  leg.travel=duration-leg.start-dwell
 }
 // Headways are multiples of the signal cycle. Spread remaining time over
 // the unsignalled return legs rather than changing the eight-second dwell.
 const count=Math.max(2,Math.ceil((duration-offset)/gap))
 const tail=legs.slice(lastSignal+1)
 if(!tail.length)throw Error('No signal-free return leg on '+number)
 const extra=(count*gap+offset-duration)/tail.length
 for(const [i,leg] of tail.entries()){
  leg.start+=i*extra
  leg.travel+=extra
  leg.runs=[profile(0,leg.length,leg.start+dwell,leg.travel)]
 }
 return {number,legs,duration:count*gap,count}
}

// Accelerate and brake at 2 m/s² with a 10 m/s cruise limit.
function profile(from,to,start,travel){
 const length=to-from,ramp=Math.min(5,Math.sqrt(length/2)),speed=2*ramp
 const normal=length/speed+ramp
 const scale=travel?travel/normal:1
 return {from,to,start,ramp,speed,normal,scale,end:start+normal*scale}
}
function timeAt(run,d){
 const a=d-run.from,b=run.to-d,lim=run.ramp**2
 return run.scale*(a<lim?Math.sqrt(a):b<lim?run.normal-Math.sqrt(b):a/run.speed+run.ramp/2)
}
function signalStops(legs,i){
 const {points}=legs[i],stops=[]
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j]
  const yaw=Math.atan2(b.z-a.z,b.x-a.x)
  const hit=approach(a,yaw,busLength/2)
  if(!hit||hit.gap<clearance||hit.gap-clearance>b.d-a.d)continue
  let d=a.d+hit.gap-clearance
  // Refine the centreline distance with the bus's actual curb offset.
  for(let k=0;k<2;k++){
   const p=positionAt(legs,i,d),actual=approach(p,p.angle,busLength/2)
   if(actual?.line===hit.line)d+=actual.gap-clearance
  }
  stops.push({d,axis:hit.axis})
 }
 return stops
}
export const routes=lines.map(compile)
function indexAt(list,key,value){
 let a=0,b=list.length
 while(a+1<b){
  const mid=(a+b)>>1
  if(list[mid][key]<=value)a=mid
  else b=mid
 }
 return a
}
function sample(legs,i,d){
 if(d<0){i=(i+legs.length-1)%legs.length;d+=legs[i].length}
 if(d>legs[i].length){d-=legs[i].length;i=(i+1)%legs.length}
 const {points}=legs[i],j=Math.min(points.length-2,indexAt(points,'d',d))
 const a=points[j],b=points[j+1],f=(d-a.d)/(b.d-a.d)
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:a.y+(b.y-a.y)*f,off:a.off+(b.off-a.off)*f}
}
export function busAt({legs,duration,number},seconds){
 const elapsed=seconds%duration
 const t=elapsed<legs[0].start?elapsed+duration:elapsed,i=indexAt(legs,'start',t)
 const {start,runs}=legs[i],run=runs[indexAt(runs,'start',t)]
 const {ramp,normal,speed,from,to}=run
 const u=Math.max(0,(t-run.start)/run.scale)
 const d=u>=normal?to:u<ramp?from+u*u:u>normal-ramp?to-(normal-u)**2:from+speed*(u-ramp/2)
 return {number,i,stopped:t<=start+dwell,waitingForSignal:t>=run.end&&to<legs[i].length,...positionAt(legs,i,d)}
}
function positionAt(legs,i,d){
 const {length}=legs[i]
 const a=sample(legs,i,d-4),b=sample(legs,i,d+4),p=sample(legs,i,d)
 // Ease into the curb lane on the widened approaches to the four park stops.
 const curb=leg=>leg.name.trim()==='우미린2단지정문'?11.55:leg.name==='영종하늘체육공원'?8.55:leg.curb
 const approaching=d>length/2
 const target=curb(legs[approaching?(i+1)%legs.length:i])
 if(target){
  const gap=approaching?length-d:d
  const t=Math.max(0,Math.min(1,(gap-6)/32))
  p.off+=(target-p.off)*(1-t*t*(3-2*t))
 }
 // At a dead end the two samples coincide. Blend the incoming and
 // outgoing bearings through a left U-turn instead of flipping the curb side.
 let angle=Math.atan2(b.z-a.z,b.x-a.x)
 if(d<4||length-d<4){
  const delta=d<4?d:d-length,center=d-delta
  const prev=sample(legs,i,center-4),tip=sample(legs,i,center),next=sample(legs,i,center+4)
  const incoming=Math.atan2(tip.z-prev.z,tip.x-prev.x)
  const outgoing=Math.atan2(next.z-tip.z,next.x-tip.x)
  if(Math.cos(outgoing-incoming)<-.99){
   const turn=(outgoing-incoming+Math.PI*2)%(Math.PI*2)-Math.PI*2
   angle=incoming+turn*(delta+4)/8
  }
 }
 const x=p.x-p.off*Math.sin(angle),z=p.z+p.off*Math.cos(angle)
 return {angle,y:p.y+terrainHeight(x,z),x,z}
}

// A trip is identified by its phase in the shared fleet, not the local mesh pool.
export function boarding(route,leg,ms){
 const gap=route.duration/route.count
 const index=((Math.ceil((leg.start-ms/1000)/gap)%route.count)+route.count)%route.count
 const phase=index*gap
 const p=busAt(route,ms/1000+phase)
 if(!p.stopped||route.legs[p.i]!==leg)return
 return {route,phase,room:'bus-'+route.number+'-'+index}
}

export function journeyAt(trip,ms){
 const {route,phase}=trip,seconds=ms/1000+phase
 const p=busAt(route,seconds)
 const next=route.legs[(p.i+1)%route.legs.length]
 const remaining=(next.start-seconds%route.duration+route.duration)%route.duration
 return {...p,next,arrival:ms+remaining*1000}
}


// The roadside screen and the player's arrival list share this clock.
export function arrivals(services,ms){
 return services.map(({route,leg})=>{
  const gap=route.duration/route.count
  const elapsed=((ms/1000-leg.start)%gap+gap)%gap
  const wait=elapsed<=dwell?0:Math.ceil(gap-elapsed)
  const next=route.legs[(route.legs.indexOf(leg)+1)%route.legs.length].name
  return {number:route.number,wait,next,text:route.number+'번 '+(wait?wait+'초 후 도착':'정차 중')}
 }).sort((a,b)=>a.wait-b.wait)
}
