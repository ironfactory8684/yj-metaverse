// Race rules without any drawing, so that they run in plain unit tests.
import {advance,bend,lane,pads,raceLength,roadAt,start} from '../landmarks/park981-layout.js'

const {abs,sign,min,max}=Math,clamp=(x,a,b)=>max(a,min(b,x))
export const rivals=[{name:'한라',number:'950',tint:0x1f6fe0,skill:1}]
// Side by side on the line; the player is karts[0].
export const grid=course=>[-1.2,1.2].map(offset=>({...start(course),offset}))
// Height, pitch and roll that rest the four tyres on the banked, falling road.
// Seen from the driver, +x of the kart is the left, where the offset grows.
export function attitude(course,d,offset){
 const y=(a,b)=>roadAt(course,d+a*.8,offset+b*.55).y
 const fl=y(1,1),fr=y(1,-1),rl=y(-1,1),rr=y(-1,-1)
 return {y:(fl+fr+rl+rr)/4,pitch:Math.atan((rl+rr-fl-fr)/3.2),roll:Math.atan((fl+rl-fr-rr)/2.2)}
}
const near=(s,o)=>o.distance-s.distance
export const drafting=(s,karts)=>karts.some(o=>o!==s&&near(s,o)>1.8&&near(s,o)<9&&abs(o.offset-s.offset)<.9&&s.speed>5)

// Racing line, then boost plates, then going round whoever is in the way.
export function pilot(s,karts,skill=1){
 const k=bend(s.course,s.distance+s.speed*.4)
 let target=-sign(k)*min(1,abs(k)*25)*(.6+skill)
 const pad=pads(s.course).find(p=>p.at>s.distance&&p.at<s.distance+14)
 if(pad&&skill>.5)target=pad.offset
 const ahead=karts.find(o=>o!==s&&near(s,o)>0&&near(s,o)<6&&abs(o.offset-s.offset)<1.35&&o.speed<s.speed+.5)
 if(ahead)target=ahead.offset>0?ahead.offset-1.7:ahead.offset+1.7
 const steer=clamp((s.offset-clamp(target,-1.9,1.9))*2,-1,1)
 return {steer,drift:skill>.6&&abs(k)>.03&&abs(steer)>.3,boost:s.boost>2.4-skill&&abs(k)<.05,draft:drafting(s,karts)}
}
// level 0..3 follows the licence; a gentle pull keeps the field together.
export const pace=(s,player,skill,level)=>-.75+.22*level+skill*.3+clamp((player.distance-s.distance)*.02,-.35,.35)

export function bump(karts){
 let hit=0
 for(let i=0;i<karts.length;i++)for(let j=i+1;j<karts.length;j++){
  const a=karts[i],b=karts[j],along=near(a,b),side=b.offset-a.offset
  if(abs(along)>2.9||abs(side)>1.3||a.distance>=raceLength||b.distance>=raceLength)continue
  const push=(1.3-abs(side))*.2*(sign(side)||1)
  a.offset=clamp(a.offset-push,-lane,lane);b.offset=clamp(b.offset+push,-lane,lane)
  const [rear,front]=along>0?[a,b]:[b,a],over=rear.speed-front.speed
  if(over>0&&abs(along)>1.6){rear.speed-=over*.7;front.speed+=over*.4;if(!i)hit=max(hit,over)}
  if(!i)hit=max(hit,abs(push)*3)
 }
 return hit
}
// karts[0] is the player. Mutates the list and returns the strength of the player's knock.
export function raceStep(karts,dt,input,level){
 const before=[...karts]
 before.forEach((s,i)=>{
  if(s.distance>=raceLength)return
  const r=rivals[i-1]
  karts[i]=advance(s,dt,i?{...pilot(s,before,r.skill),pace:pace(s,before[0],r.skill,level)}:{...input,draft:drafting(s,before)})
 })
 return bump(karts)
}
// Finished karts by time, then the rest by distance.
export const standings=karts=>karts.map((s,i)=>i).sort((a,b)=>{
 const p=karts[a],q=karts[b],x=p.distance>=raceLength,y=q.distance>=raceLength
 return x&&y?p.elapsed+(p.penalty??0)-q.elapsed-(q.penalty??0):x!==y?(x?-1:1):q.distance-p.distance
})
