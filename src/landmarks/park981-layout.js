// 9.81 Incheon Airport (IBC-1, Unseo-dong 2850-22), due to open in spring 2027.
// Massing is read off the developer's two published renderings, so dimensions are
// estimates. +u runs away from Paradise City station, +v south-east along the rail.
export const park981Label='9.81파크 인천공항'
const c=.816,s=.578,origin=[-3550,5864]
export const yaw=Math.atan2(s,c)
export const world=(u,v)=>[origin[0]+u*c+v*s,origin[1]-u*s+v*c]
const aim=(du,dv)=>Math.atan2(-du*s+dv*c,du*c+dv*s)
const at=(u,v)=>{const [x,z]=world(u,v);return {x,z}}

// The figure-of-eight tower is a Cassini oval, sampled at equal arc lengths.
export const center=[151.5,73],axis=[.752,.659]
export const samples=240,deckWidth=11
const raw=Array.from({length:7201},(_,i)=>{
 const t=i*Math.PI/3600,a=40,b=44
 const r=Math.sqrt(a*a*Math.cos(2*t)+Math.sqrt(b**4-a**4*Math.sin(2*t)**2))
 const x=r*Math.cos(t),y=r*Math.sin(t)
 return [center[0]+x*axis[0]-y*axis[1],center[1]+x*axis[1]+y*axis[0]]
})
const arc=[0]
for(let i=1;i<raw.length;i++)arc.push(arc[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))
export const loop=arc.at(-1)
const ring=[]
for(let i=0,j=0;i<samples;i++){
 while(arc[j+1]<i*loop/samples)j++
 ring.push(raw[j])
}
// Position and outward normal at a distance along the centreline.
export function outline(distance,offset=0){
 const q=((distance/loop%1)+1)%1*samples,i=Math.floor(q),f=q-i
 const p=k=>ring[(i+k+samples)%samples]
 const mix=k=>[0,1].map(a=>p(k)[a]+(p(k+1)[a]-p(k)[a])*f)
 const [u,v]=mix(0),a=mix(-2),b=mix(2),l=Math.hypot(b[0]-a[0],b[1]-a[1])
 const n=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
 return {u:u+n[0]*offset,v:v+n[1]*offset,n,t:[-n[1],n[0]]}
}

// ponytail: the track plan is unpublished. Four interleaved two-turn helices match
// the reported four courses and the eight visible decks; replace with the real plan.
export const courses=4,turns=2,storey=4.1,base=.35
export const height=courses*turns*storey,length=turns*loop
// Vehicles, grades, limits and booster missions follow RACE 981 in Jeju
// (981park.com/gravityracer). weave/bends shape the lane inside each deck.
export const classes=[
 {name:'1코스',grade:'중급',kart:'GR-E',max:40,boost:55,weave:1.5,bends:5},
 {name:'2코스',grade:'중상급',kart:'GR-E',max:40,boost:55,weave:1.8,bends:7},
 {name:'3코스',grade:'초급',kart:'GR-D',max:35,boost:50,weave:0,bends:0},
 {name:'X코스',grade:'상급',kart:'GR-X',max:60,boost:60,weave:1.9,bends:8}
]
export const lane=2.2,roadHalf=2.9,runout=45,raceLength=length-runout,sectors=5
// Centre of the outer deck, then of the racing lane weaving within it.
export function trackAt(course,distance,offset=0){
 const p=outline(course*loop/courses+distance,offset)
 return {...p,y:base+height*(1-Math.max(0,Math.min(1,distance/length)))}
}
const weaveAt=(course,d)=>classes[course].weave*Math.sin(classes[course].bends*2*Math.PI*d/loop)*Math.max(0,Math.min(1,(raceLength-d)/25))
const lanePoint=(course,d,offset=0)=>trackAt(course,d,weaveAt(course,d)+offset)
// Signed curvature: positive where the bend throws a kart toward positive offset.
export function bend(course,d){
 const h=2,a=lanePoint(course,d-h),b=lanePoint(course,d),c=lanePoint(course,d+h)
 const u=b.u-a.u,v=b.v-a.v,s=c.u-b.u,t=c.v-b.v
 return 2*(u*t-v*s)/(Math.hypot(u,v)*Math.hypot(s,t)*Math.hypot(u+s,v+t))
}
export function roadAt(course,d,offset=0){
 const bank=Math.max(-.12,Math.min(.12,bend(course,d)*1.8)),p=lanePoint(course,d,offset)
 return {...p,y:p.y+.42+bank*offset,bank}
}

// Height, pitch and roll that rest the four tyres on the banked, falling road.
// Seen from the driver, +x of the kart is the left, where the offset grows.
export function attitude(course,d,offset){
 const y=(a,b)=>roadAt(course,d+a*.8,offset+b*.55).y
 const fl=y(1,1),fr=y(1,-1),rl=y(-1,1),rr=y(-1,-1)
 return {y:(fl+fr+rl+rr)/4,pitch:Math.atan((rl+rr-fl-fr)/3.2),roll:Math.atan((fl+rl-fr-rr)/2.2)}
}

// Boost plates sit off the centre line, so taking one costs a little steering.
export const pads=course=>[.15,.32,.48,.65,.82].map((f,i)=>({at:f*raceLength,offset:(i+course)%2?1.3:-1.3}))
export const gauge=4 // seconds of boost a full gauge holds
export const start=(course=0)=>({course,distance:0,speed:0,offset:0,elapsed:0,g:0,maxG:0,maxSpeed:0,boost:0,turbo:0,drift:0,kerb:false,missions:[],splits:[]})
// steer: -1 left, 1 right. The outside of the oval, positive offset, lies on the left.
// drift swings the kart wide and fills the gauge. Missions belong to GR-X as in Jeju; the rest is game rules.
export function advance(state,dt,{steer=0,brake=false,boost=false,drift=false}={}){
 const s={...state,missions:[...state.missions],splits:[...state.splits]},car=classes[s.course],plates=pads(s.course)
 const gain=x=>{s.boost=Math.min(gauge,s.boost+x)}
 if(boost&&s.boost>0&&!s.turbo){s.turbo=s.boost;s.boost=0}
 for(let left=Math.min(dt,1);left>1e-9&&s.distance<raceLength;){
  const h=Math.min(left,1/60);left-=h;s.elapsed+=h
  const k=bend(s.course,s.distance),v=s.speed,sliding=drift&&Math.abs(steer)>.3&&v>5&&!s.kerb
  let a=9.81*(height/length-.011)-.0034*v*v-(brake?5:0)+Math.max(0,5-v*.5)
  if(s.startup&&s.elapsed<2)a+=1.5
  if(s.turbo){a+=7;s.turbo=Math.max(0,s.turbo-h)}
  s.drift=sliding?s.drift+h:0
  if(sliding){a-=.7;gain(Math.min(.6,Math.abs(k)*v*.9)*h)}
  const limit=(s.turbo?car.boost:Math.min(car.max,40))/3.6
  s.speed=Math.max(.8,v>limit?Math.max(limit,v+Math.min(a,-2.5)*h):Math.min(limit,v+a*h))
  s.offset+=(k*v*v*(sliding?.26:.2)-steer*Math.min(v,6)*(sliding?.85:.6))*h
  s.kerb=Math.abs(s.offset)>lane
  if(s.kerb){s.offset=Math.sign(s.offset)*lane;s.speed=Math.max(.8,s.speed*(1-.045*h)-Math.max(0,Math.min(.35,.05*v))*h)}
  s.g=Math.abs(k)*v*v/9.81*(sliding?1.25:1);s.maxG=Math.max(s.maxG,s.g);s.maxSpeed=Math.max(s.maxSpeed,s.speed)
  if(car.kart==='GR-X'){
   if(!s.missions.includes(1)&&s.speed>=39.5/3.6){s.missions.push(1);gain(2)}
   if(!s.missions.includes(2)&&s.splits.length===2&&s.g>=.92){s.missions.push(2);gain(1.6)}
  }
  const p=lanePoint(s.course,s.distance,s.offset),q=lanePoint(s.course,s.distance+.5,s.offset),from=s.distance
  // An inside line covers the same turn in fewer metres.
  s.distance=Math.min(raceLength,s.distance+s.speed*h*.5/Math.hypot(q.u-p.u,q.v-p.v))
  for(const pad of plates)if(from<pad.at&&s.distance>=pad.at&&Math.abs(s.offset-pad.offset)<.95)s.turbo=Math.max(s.turbo,.9)
  while(s.splits.length<Math.floor(s.distance/raceLength*sectors+1e-9))s.splits.push(s.elapsed)
 }
 return s
}
// Master licence: a clean 2코스 lap at 40 km/h. The time is tuned for this shorter track.
export const masterTime=50
export function licence({runs=0,metres=0,best=[],topSpeed=0}={}){
 if(best[1]<=masterTime&&topSpeed>=39.5)return '마스터'
 return metres>=5000?'베테랑':runs?'비기너':'테스터'
}

export const entrance={u:88,v:128}
export const spawn={...at(80,163),yaw:aim(.22,-1)}
export const landing={...at(96,133),yaw:aim(0,1)}
export function access981(x,z){
 const {x:X,z:Z}=at(entrance.u,entrance.v)
 return Math.hypot(x-X,z-Z)<48?'RACE 981 탑승':undefined
}
function view(u,h,v,tu,th,tv,label){
 return [...world(u,v).toSpliced(1,0,h),aim(tu-u,tv-v),(th-h)/Math.hypot(tu-u,tv-v)+.045,label]
}
export const park981Views=[null,
 view(80,3,163,100,13,100,'9.81파크 · 2027년 봄 개장 예정'),
 view(118,92,262,122,8,82,'남쪽 전경'),
 view(-45,68,118,122,12,72,'역 쪽 전경'),
 view(196,46,16,150,32,72,'8자형 트랙')]

export const whiteBlock=[[48,102],[128,102],[128,128],[48,128]]
export const blackBlock=[[64,101],[126,101],[124,90],[112,82],[98,72],[89,58],[86,46],[89,32],[72,33],[52,50],[60,61],[70,68],[68,80],[52,88]]
// The solar-roofed podium wraps the front of the south-east lobe.
export const skirt=d=>{
 const {n}=outline(d),f=n[1]*.95+n[0]*.31
 return 10*Math.max(0,Math.min(1,f*3))
}
const loopRoad=[[-3491.3,6021.9],world(-12,170),world(14,174),world(188,174),world(210,168),world(226,152),world(233,130),world(238,70),[-3328.7,5740]]
const aisle=[world(29,12),world(29,174)]
loopRoad.splice(3,0,aisle[1])
export const parkingAt=[29,120]
export function park981Site(data){
 const tower=Array.from({length:80},(_,i)=>{
  const d=i*loop/80,p=outline(d,deckWidth/2+.6+skirt(d));return world(p.u,p.v)
 })
 for(const [h,p] of [[8,whiteBlock.map(q=>world(...q))],[8,blackBlock.map(q=>world(...q))],[height+5,tower]])data.buildings.push([h,p,'park981'])
 data.roads.push(['','service',9,0,0,loopRoad],['','service',6,0,0,aisle])
}
