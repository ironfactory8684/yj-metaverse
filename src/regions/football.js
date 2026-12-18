// Field coordinates are in metres. +u points at the blue goal, +v to its right.
const {sin,cos,hypot,abs}=Math
export const park={x:5017,z:65,r:.87}
export const pitches=[
 {name:'축구장',cx:0,cz:0,angle:0,length:52.5,width:34,goal:3.66,bar:2.44},
 {name:'풋살장',cx:36,cz:91,angle:0,length:20,width:10,goal:1.5,bar:2}
]
export function local(site,{x,z}){
 const a=x-site.x,b=z-site.z
 return {x:a*cos(site.r)-b*sin(site.r),z:a*sin(site.r)+b*cos(site.r)}
}
export function point(site,x,z){
 return {x:site.x+x*cos(site.r)+z*sin(site.r),z:site.z-x*sin(site.r)+z*cos(site.r)}
}
export function pitchPoint(i,u,v){
 const {angle:a,cx,cz}=pitches[i]
 return point(park,cx+u*cos(a)-v*sin(a),cz+u*sin(a)+v*cos(a))
}
export function pitchCoords(i,p){
 const {angle:a,cx,cz}=pitches[i],{x,z}=local(park,p)
 return {u:(x-cx)*cos(a)+(z-cz)*sin(a),v:(z-cz)*cos(a)-(x-cx)*sin(a)}
}
export function fieldAt(p){
 if(abs(p.x-park.x)>160||abs(p.z-park.z)>160)return -1
 return pitches.findIndex((f,i)=>{
  const {u,v}=pitchCoords(i,p)
  return abs(u)<f.length+5&&abs(v)<f.width+5
 })
}
const centre=score=>({u:0,v:0,h:0,score,goal:0})
// A kick is an immutable starting state. Every viewer replays the same fixed
// steps, even if the connection changes server while the ball is in flight.
export function ballAt(i,event,now){
 if(!event||now-event.at>300000)return centre([0,0])
 const field=pitches[i],elapsed=Math.max(0,(now-event.at)/1000)
 const score=event.score.slice()
 let {u,v,h,du,dv,dy}=event,goal=0
 const step=1/90
 for(let n=1;n<=Math.min(1080,Math.round(elapsed/step));n++){
  u+=du*step;v+=dv*step;dy-=9.81*step;h+=dy*step
  if(h<0){
   h=0;dy=dy< -1.1?-dy*.46:0
  }
  const speed=hypot(du,dv)
  const friction=h>0 ? .022*speed : 2.25+.007*speed*speed
  const scale=speed?Math.max(0,1-friction*step/speed):0
  du*=scale;dv*=scale
  if(abs(v)>field.width){
   v=Math.sign(v)*field.width;dv*=-.58
  }
  if(abs(u)>field.length){
   if(abs(v)<field.goal-.11&&h+.22<field.bar){
    goal=Math.sign(u);score[goal>0?0:1]++
    if(elapsed-n*step>2.4)return centre(score)
    u=goal*(field.length+.85);h=0;break
   }
   u=Math.sign(u)*field.length;du*=-.58
  }
  if(!dy&&!h&&!scale)break
 }
 return {u,v,h,goal,score}
}
export function kick(i,event,player,kind,now,id){
 if(!Number.isInteger(i)||!pitches[i]||player.room!=='world'||player.mode!=='walk'||player.sitting||
    !['pass','shoot','touch'].includes(kind)||!Number.isFinite(player.yaw)||fieldAt(player)!==i)return
 const b=ballAt(i,event,now),p=pitchCoords(i,player)
 const touch=kind==='touch',delay=now-(event?.at??-Infinity)
 if(b.goal||b.h>1.25||hypot(p.u-b.u,p.v-b.v)>(touch?1.04:2.3))return
 if(touch&&(delay<320||!(player.speed>.35)||b.h>.2))return
 if(!touch&&event?.kind!=='touch'&&delay<170)return
 const a=player.yaw+park.r-pitches[i].angle,shot=kind==='shoot'
 const power=touch?Math.min(5.9,player.speed+.64):shot?(i?13:20):(i?5.7:8.1)
 return {u:b.u,v:b.v,h:b.h,at:now,id,kind,score:b.score,
  du:power*cos(a),dv:power*sin(a),dy:touch?0:shot?(i?2.25:3.3):.65}
}
export function mergeMatches(matches,incoming){
 for(const i of [0,1]){
  const a=matches[i],b=incoming?.[i]
  if(b&&(!a||b.at>a.at||b.at===a.at&&b.id>a.id))matches[i]=b
 }
}
