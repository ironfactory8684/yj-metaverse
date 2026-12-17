import lines from './bus-paths.js'

// Position is a pure function of shared time, including when a client was indoors.
const dwell=8
function compile({number,names,paths}){
 let duration=0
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
  const start=duration,ramp=Math.min(5,Math.sqrt(length/2)),speed=ramp*2
  const travel=length/speed+ramp
  duration+=dwell+travel
  return {name:names[i],start,travel,ramp,speed,length,points}
 })
 // Short game headways so pedestrians see regular service.
 return {number,legs,duration,count:Math.ceil(duration/95)}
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
 const t=seconds%duration,i=indexAt(legs,'start',t)
 const {start,travel,ramp,speed,length}=legs[i],u=Math.max(0,t-start-dwell)
 const d=u<ramp?u*u:u>travel-ramp?length-(travel-u)**2:speed*(u-ramp/2)
 const a=sample(legs,i,d-4),b=sample(legs,i,d+4),p=sample(legs,i,d)
 const angle=Math.atan2(b.z-a.z,b.x-a.x)
 return {number,i,stopped:u===0,angle,y:p.y,x:p.x-p.off*Math.sin(angle),z:p.z+p.off*Math.cos(angle)}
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
