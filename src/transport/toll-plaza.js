// Incheon Bridge toll gate. The position and footprint come from OpenStreetMap,
// the lane order from the posted layout: Hi-pass 1, 2, 5, 7 and staffed 3, 4, 6.
import * as T from '../../node_modules/three/build/three.module.js'
import {bridgeKit,signSheet,limitSign,laneSignal,led} from './bridge-kit.js'
import {body} from '../player/traffic-physics.js'
const {hypot,abs,sin,cos,min,max,PI}=Math
const road='인천대교고속도로'
export const gate={x:1142,z:2209,angle:.9706}
const centre=18,pitch=4.9,ca=cos(gate.angle),sa=sin(gate.angle)
export const hipass=[1,2,5,7]
// u runs toward the bridge and v to the right of it: positive v is bridge-bound.
export const at=(u,v)=>[gate.x+u*ca-v*sa,gate.z+u*sa+v*ca]
export const local=(x,z)=>({u:(x-gate.x)*ca+(z-gate.z)*sa,v:-(x-gate.x)*sa+(z-gate.z)*ca})
export const laneCentre=lane=>centre+(lane-4)*pitch
const islands=Array.from({length:8},(_,i)=>centre+(i-3.5)*pitch)
export const tollRoad=e=>!!e.toll||!!e.reverse?.toll
const isToll=e=>e.name===road&&!e.bridge&&[e.a,e.b].every(p=>abs(local(p.x,p.z).u)<195)

export function tollRoads(data){
 const zone=[],keep=[]
 for(const r of data.roads)(r[0]===road&&!r[4]&&r[5].every(p=>abs(local(...p).u)<195)?zone:keep).push(r)
 // Straighten both roads between the islands, so the middle lane stays clear of them.
 for(const r of zone){
  const [first,last]=[r[5][0],r[5].at(-1)].map(p=>local(...p).u),side=last>first?centre:-centre
  r[5]=r[5].flatMap(p=>p[0]===1127.7?[at(-16,side),at(16,side)]:p[0]===1156.5?[at(-16,side)]:p[0]===1163?[at(28,side)]:[p])
 }
 const dir=r=>local(...r[5].at(-1)).u>local(...r[5][0]).u?1:-1
 const segments=side=>zone.filter(r=>dir(r)===side).flatMap(r=>r[5].slice(1).map((b,i)=>[r[5][i],b]))
 const both={1:segments(1),[-1]:segments(-1)}
 function gap([x,z],side){
  return min(...both[-side].map(([[a,b],[c,d]])=>{
   const l=(c-a)**2+(d-b)**2,t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/l))
   return hypot(a+(c-a)*t-x,b+(d-b)*t-z)
  }))
 }
 for(const side of [1,-1])for(const [a,b] of both[side]){
  const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/12)
  const pts=Array.from({length:n+1},(_,i)=>i===0?a:i===n?b:a.map((v,j)=>v+(b[j]-v)*i/n))
  const width=pts.map(p=>{
   const u=local(...p).u,f=max(0,min(1,1-(abs(u)-45)/(u<0?85:125)))
   return max(11.4,2*min(17.4,gap(p,side)/2-.45)*f*f*(3-2*f))
  })
  for(let i=1;i<=n;i++)keep.push([road,'motorway',Math.round(10*min(width[i-1],width[i]))/10,1,0,[pts[i-1],pts[i]]])
 }
 data.roads=keep
 // The mapped canopy outlines would otherwise become three blocks across the lanes.
 if(data.buildings)data.buildings=data.buildings.filter(([,p])=>!p.every(q=>hypot(q[0]-gate.x,q[1]-gate.z)<45&&abs(local(...q).u)<24))
}

// Solid parts for the car physics. Short pieces keep a slightly angled car
// from mistaking a whole island for something in its own lane. They are slightly
// narrower than the kerb, so brushing past a cushion does not stop the player.
export const tollBodies=[-1,1].flatMap(s=>islands.flatMap(v=>[-2,-1,0,1,2].map(i=>{
 const [x,z]=at(i*5.4,s*v)
 return body({x,z},gate.angle,5.4,.9)
})))
// The delineator posts narrow each lane toward its booth, sliding a drifting car
// back between the islands instead of stopping it on a cushion.
export function funnel(x,z){
 const {u,v}=local(x,z)
 if(abs(u)>=40||abs(v)>laneCentre(7)+pitch/2)return [x,z]
 const lane=max(1,min(7,Math.round((abs(v)-centre)/pitch)+4)),c=laneCentre(lane)
 const room=.7+(pitch/2-.7)*max(0,abs(u)-16)/24
 return at(u,Math.sign(v)*max(c-room,min(c+room,abs(v))))
}
export const tollNear=(x,z)=>hypot(x-gate.x,z-gate.z)<600

// Mitre between consecutive pieces of the main road, ignoring merging slip roads.
function mitre(e){
 const other=e.a.links.find(l=>l!==e&&l.name===road&&cos(l.angle-e.angle)<-.55),x=-sin(e.angle),z=cos(e.angle)
 if(!other)return [x,z]
 const scale=1-cos(other.angle-e.angle)
 return [(x+sin(other.angle))/scale,(z-cos(other.angle))/scale]
}
export function tollPlaza(parent,net){
 const group=new T.Group();parent.add(group)
 const kit=bridgeKit(),{bar,block,quad,rounds}=kit,sheet=signSheet()
 const p=(u,h,v)=>{const [x,z]=at(u,v);return [x,h,z]}
 const box=(u,h,v,size,color)=>block(p(u,h,v),size,gate.angle,color)
 const steel=0x858d94,dark=0x2b3036,concrete=0xb9b5aa,blue=0x2f93cf,yellow=0xf2b51d,white=0xf1f1ec
 // Light concrete apron over the mapped road, tapering with the driving width.
 for(const e of net.edges.filter(isToll)){
  e.toll=true
  const half=v=>max(...v.links.filter(l=>l.name===road).map(l=>l.width))/2
  const [ax,az]=mitre(e),[bx,bz]=mitre(e.reverse),w=half(e.a),W=half(e.b)
  const pos=(t,r,h)=>[(e.a.x+r*w*ax)*(1-t)+(e.b.x-r*W*bx)*t,h,(e.a.z+r*w*az)*(1-t)+(e.b.z-r*W*bz)*t]
  const strip=(a,b,h,c)=>quad(pos(0,a,h),pos(1,a,h),pos(1,b,h),pos(0,b,h),c)
  strip(1.03,-1.03,.035,0x9d9a92)
  strip(-1+.5/w,-1+.32/w,.05,0xf39a1c);strip(1-.4/w,1-.24/w,.05,white)
  const mid=local((e.a.x+e.b.x)/2,(e.a.z+e.b.z)/2),inside=abs(mid.u)<14
  if(w>9.5)for(const lane of hipass){
   const c=(laneCentre(lane)-centre)/17.4,r=1.25/w,R=1.25/W
   quad(pos(0,c-r,.048),pos(1,c-R,.048),pos(1,c+R,.048),pos(0,c+r,.048),blue)
   for(const t of [.25,.75])quad(pos(t-.02,c-r,.056),pos(t+.03,c-r,.056),pos(t+.03,c+r,.056),pos(t-.02,c+r,.056),white)
  }
  if(!inside)for(let i=1;i<7;i++){
   const c=(islands[i]-centre)/17.4
   if(w<9.5&&i%2)continue
   quad(pos(.1,c-.07/w,.054),pos(.6,c-.07/w,.054),pos(.6,c+.07/w,.054),pos(.1,c+.07/w,.054),white)
  }
  // Concrete median with the blue Hi-pass guide band, open between the islands.
  if(abs(mid.u)>17){
   const wall=(r,h,R,H,c)=>quad(pos(0,-1-r/w,h),pos(1,-1-r/W,h),pos(1,-1-R/W,H),pos(0,-1-R/w,H),c)
   wall(.12,0,.3,1.1,concrete);wall(.3,1.1,.55,1.1,0xd2cec2);wall(.55,1.1,.55,0,concrete)
   wall(.2,.62,.24,.86,blue)
   bar(pos(0,1+.3/w,.75),pos(1,1+.3/W,.75),.13,steel);bar(pos(0,1+.3/w,0),pos(0,1+.3/w,.85),.07,steel)
  }
 }
 for(const s of [-1,1]){
  // q measures from the gate against the flow of traffic, so arriving cars see it first.
  const travel=s>0?gate.angle:gate.angle+PI
  const P=(q,h,v)=>p(-s*q,h,s*v),B=(q,h,v,size,color)=>box(-s*q,h,s*v,size,color)
  const sign=(q,h,v,w,H,...rest)=>sheet.board(P(q,h,v),travel,w,H,...rest)
  islands.forEach((v,i)=>{
   B(0,.14,v,[27,.28,1.3],concrete)
   // Striped crash cushion.
   for(let k=0;k<6;k++)B(12.1+k*.32,.62-k*.045,v,[.33,.98-k*.09,1.24],k%2?0x202326:yellow)
   B(15.45,.55,v,[3.2,1,.74],0xb63324)
   for(const h of [.26,.5,.74,.98])B(15.45,h,v,[3.2,.1,.85],0xdf4931)
   B(17.1,.55,v,[.14,1,.76],yellow)
   for(const h of [.18,.6])for(const d of [-1,1])bar(P(17.2,h,v+d*.35),P(17.2,h+.33,v),.13,dark)
   for(let q=18;q<40;q+=2.4){
    bar(P(q,.03,v),P(q,.8,v),.085,0xe5502c)
    for(const h of [.52,.68])B(q,h,v,[.09,.08,.09],white)
   }
   for(const q of [-3,3])if(i%2===0)bar(P(q,.2,v),P(q,6.8,v),.31,0xa9adae,rounds)
   const lane=i+1
   if(lane>7)return
   const pass=hipass.includes(lane),c=laneCentre(lane)
   if(pass){
    // Antenna cabinets and the white overhead reader frame.
    B(5,.98,v,[.75,1.4,.65],0xd9dde0);B(1,1.15,v,[1.1,1.75,.75],0x3e75a8)
    for(const r of [v+.35,islands[i+1]-.35])bar(P(8,.2,r),P(8,5.3,r),.085,white)
    bar(P(8,5.3,v+.35),P(8,5.3,islands[i+1]-.35),.085,white)
    for(const r of [-.75,.75])B(8.1,5.02,c+r,[.5,.22,.55],0xe9ecee)
    bar(P(6,.2,v+.4),P(6,2.6,v+.4),.055,steel);B(6,2.7,v+.4,[.5,.25,.25],dark)
    sheet.flat(P(24,.062,c),travel,2,5.5,'road30',[128,256],(c,w,h)=>{c.fillStyle='#fff';c.scale(1,2.2);c.font='bold 100px sans-serif';c.fillText('30',w/2,h/4.4)})
    sheet.flat(P(36,.062,c),travel,2.35,6,'roadpass',[256,384],(c,w,h)=>{c.fillStyle='#fff';c.scale(1,2.3);c.font='bold 62px sans-serif';c.fillText('하이패스',w/2,h/4.6,w)})
   }else{
    // Staffed booth on the driver's left.
    B(0,.75,v,[2.9,.95,1.22],0x3c77a5);B(0,1.75,v,[2.84,1.05,1.16],0x24333d)
    for(const q of [-1.4,-.35,1.4])for(const r of [-.57,.57])B(q,1.75,v+r,[.11,1.05,.1],0xc4cbcf)
    B(0,2.42,v,[3.2,.28,1.36],0xd6dadb)
    B(-3.4,.95,v,[.5,1.35,.5],yellow)
    const hinge=new T.Group(),boom=bridgeKit()
    hinge.position.set(...P(-3.4,1.38,v+.35));hinge.rotation.order='YXZ';hinge.rotation.y=-travel
    hinge.name=s+'/'+lane
    for(let j=0;j<10;j++)boom.block([0,0,.19+j*.38],[.09,.14,.38],0,j%2?white:0xe34234)
    boom.finish(hinge,true);group.add(hinge)
    B(4.2,1.05,v,[.6,1.55,.6],0x59636b)
   }
   // Totem at the island nose.
   bar(P(10.9,.3,v),P(10.9,3.9,v),.06,steel)
   B(10.95,3.62,v,[.1,.68,1.2],0x174f8f)
   sign(11.03,3.62,v,1.18,.62,pass?'hp':'cash',[256,134],(c,w,h)=>{c.fillStyle=pass?'#1766ad':'#24705a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 54px sans-serif';c.fillText(pass?'하이패스':'일반',w/2,h/2)})
   if(pass)sign(11.03,2.68,v,.96,.96,'30',[128,128],limitSign(30))
   else sign(11.03,2.35,v,1.1,1.65,'fare',[200,300],(c,w,h)=>{
    c.fillStyle='#174f8f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 30px sans-serif';c.fillText('통행요금',w/2,30)
    c.font='bold 27px sans-serif';[['경차','1,000'],['소형','2,000'],['중형','3,500'],['대형','4,500']].forEach(([a,b],i)=>{c.textAlign='left';c.fillText(a,14,88+i*54);c.textAlign='right';c.fillText(b,w-12,88+i*54)})
   })
   sign(11.05,1.46,v,.84,.8,'slow',[168,160],(ctx,w,h)=>{
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#c32a29';ctx.lineWidth=10;ctx.beginPath()
    ctx.moveTo(10,8);ctx.lineTo(w-10,8);ctx.lineTo(w/2,h-10);ctx.closePath();ctx.stroke()
    ctx.fillStyle='#182335';ctx.font='bold 30px sans-serif';ctx.fillText('천천히',84,39)
    ctx.font='bold 19px sans-serif';ctx.fillText('Slow',84,69)
   })
   for(const r of [v+.47,v+pitch-.47]){
    B(7,1.14,r,[.26,1.8,.24],0x22334b)
    B(7,1.66,r,[.28,.1,.26],steel)
   }
   B(9,.061,c,[.28,.012,3.5],dark)
   // LED board and arrow under the canopy edge.
   B(6.75,5.75,c,[.22,.78,3.7],dark)
   sign(6.9,5.75,c+.42,2.6,.62,pass?'ledpass':'ledcash',[416,99],led([[pass?'하이패스 전용':'일반 · 카드',pass?'#37ee86':'#ffb52e']],62))
   sign(6.9,5.75,c-1.38,.66,.66,'go',[96,96],laneSignal(true))
  })
  // Roof-mounted boards face arriving traffic in each direction.
  const boards=[[16,13,3.1,'welcome'+s,[768,183],led([[s>0?'안전운행 하세요':'영종도 방문을 환영합니다','#ffb52e'],['인천대교가 함께합니다','#37ee86']],72)],
   [26.6,5.8,1.5,'kr',[384,99],(c,w,h)=>{c.fillStyle='#16407a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 74px sans-serif';c.fillText('인천대교',w/2,h/2)}],
   [33,5.8,1.5,'en',[384,99],(c,w,h)=>{c.fillStyle='#16407a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 54px sans-serif';c.fillText('Incheon Bridge',w/2,h/2)}]]
  for(const [v,w,h,...rest] of boards){
   const y=8.7+h/2
   B(3.4,y,v,[.4,h+.2,w+.25],dark);sign(3.65,y,v,w,h,...rest)
   for(const r of [-w*.35,0,w*.35])bar(P(3.2,7.5,v+r),P(3.2,y,v+r),.12,0xd9dcdd)
  }
  // Tall flood masts and a small service building beside the outer lane.
  for(const q of [-34,34]){
   bar(P(q,0,38.5),P(q,24,38.5),.2,steel);bar(P(q,23.5,38.5),P(q,23.9,38.5),1.3,0x596168,rounds)
   for(let i=0;i<8;i++){const a=i*PI/4;B(q+1.4*cos(a),23.4,38.5+1.4*sin(a),[.5,.35,.5],0xe9ebea)}
  }
 }
 // Long, gently bowed metal canopy with thin tapered ends.
 const n=30,span=38,rib=i=>{
  const v=-span+2*span*i/n,f=1-(v/span)**2
  return {v,low:6.35+.25*f,high:7+.75*f,u:5.5+1.1*f}
 }
 for(let i=0;i<n;i++){
  const a=rib(i),b=rib(i+1)
  const face=(U,h,u,H,color)=>quad(p(U*a.u,a[h],a.v),p(U*b.u,b[h],b.v),p(u*b.u,b[H],b.v),p(u*a.u,a[H],a.v),color)
  face(-1,'low',1,'low',0xc7cbcb);face(-.8,'high',.8,'high',i%2?0x737d82:0x7b858a)
  for(const s of [-1,1]){face(s,'low',s*1.03,'high',0x89949a);face(s*1.03,'high',s*.8,'high',0xaab3b6)}
  if(i%2)for(const u of [-2.6,2.6])box(u,a.low-.05,(a.v+b.v)/2,[.3,.1,1.5],0xfffbe6)
 }
 for(const i of [0,n]){const e=rib(i);quad(p(-e.u,e.low,e.v),p(e.u,e.low,e.v),p(e.u,e.high,e.v),p(-e.u,e.high,e.v),0x89949a)}
 kit.finish(group,true);sheet.finish(group)
 group.name='toll-plaza'
 return group
}
export const tollViews=[
 [...(([x,z])=>[x,9,z])(at(-62,25)),gate.angle-.12,-.03,'인천대교 요금소'],
 [...(([x,z])=>[x,2.1,z])(at(-46,laneCentre(2))),gate.angle,.045,'하이패스 진입']
]

// Each approach is rearmed only after leaving the islands. Amounts are simulated.
export function tollController(plaza,notify){
 let active='',paid=false,wait=0,arm=null
 function reset(){
  if(arm)arm.rotation.x=0
  active='';paid=false;wait=0;arm=null
 }
 function limit({x,z},speed,dt){
  const {u,v}=local(x,z),side=Math.sign(v),q=-side*u
  if(q>40||q< -15||abs(v)<1||abs(v)>35){if(active)reset();return speed}
  const lane=Math.round((abs(v)-centre)/pitch)+4,key=side+'/'+lane
  if(active!==key){
   reset()
   if(q<1||lane<1||lane>7)return speed
   active=key
   arm=plaza.getObjectByName(key)
   notify(lane+'차로 · '+(hipass.includes(lane)?'하이패스 30 km/h':'일반 · 정차 후 결제'))
  }
  if(paid||speed<0)return speed
  if(hipass.includes(lane)){
   if(q<=5){paid=true;notify('하이패스 · 통행료 2,000원 결제 완료')}
   return min(speed,Math.sqrt((30/3.6)**2+10*max(0,q-14)))
  }
  if(q>1.25)return min(speed,Math.sqrt(10*(q-1)))
  wait+=dt
  if(arm)arm.rotation.x=-1.53*min(1,max(0,(wait-.45)/.55))
  if(wait>=1.05){paid=true;notify('일반 차로 · 통행료 2,000원 결제 완료')}
  return 0
 }
 return {limit,reset}
}
