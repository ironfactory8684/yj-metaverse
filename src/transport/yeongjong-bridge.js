import * as T from '../../node_modules/three/build/three.module.js'
import {heightAt} from '../airport/airport-roads.js'
import {bridgeKit,signSheet,laneSignal,led} from './bridge-kit.js'
import {body} from '../player/traffic-physics.js'
const {abs,sin,cos,PI,min,max}=Math
const steel=0xb9c4cb,white=0xe7edee,iron=0x4c5961,navy=0x14468c,amber=0xf8b731
const road='인천국제공항고속도로'

// Sample the actual two lower carriageways at a common easting. Their
// centre line also defines the alignment of the two railway tracks.
export function doubleDeck({edges,group,kit,c}){
 const {bar,block,quad,boxes}=kit,sheet=signSheet()
 const line=(lower,dir)=>edges.filter(e=>(e.width<10)===lower&&(e.b.x-e.a.x)*dir>0)
 const lines=[line(true,1),line(true,-1),line(false,1),line(false,-1)]
 function sample(x,index){
  const e=lines[index].find(e=>(x-e.a.x)*(x-e.b.x)<=0)
  const s=(x-e.a.x)/cos(e.angle)
  return {x,z:e.a.z+s*sin(e.angle),y:heightAt(e,s),a:e.angle}
 }
 const cross=x=>{
  const a=sample(x,0),b=sample(x,1)
  return {x,z:(a.z+b.z)/2,y:(a.y+b.y)/2,a:(a.a+b.a-PI)/2}
 }
 const offset=({x,y,z,a},r,h)=>[x-r*sin(a),y+h,z+r*cos(a)]
 const track=(x,r,h)=>offset(cross(x),r,h)
 const box=(x,h,r,size,color)=>block(track(x,r,h),size,cross(x).a,color)
 const first=5830,last=8650
 for(let x=first;x<last;x+=10){
  const p=(r,h)=>track(x,r,h),q=(r,h)=>track(x+10,r,h)
  quad(p(-5,0),q(-5,0),q(5,0),p(5,0),0x54595b)
  for(const dir of [-1,1]){
   const r=dir*2.25
   for(const k of [-.72,.72])bar(p(r+k,.23),q(r+k,.23),.1,0x91999d)
   for(const h of [5.4,5.85])bar(p(r,h),q(r,h),.04,iron)
   for(let i=0;i<10;i++)box(x+i,.09,r,[.23,.18,2.9],0x83807a)
   if(x%30===0){
    bar(p(dir*4.65,0),p(dir*4.65,6.4),.17,steel)
    bar(p(dir*4.65,6.2),p(r,5.85),.1,iron)
    bar(p(r,5.85),p(r,5.4),.05,iron)
   }
  }
 }
 // The side trusses enclose the lower roads. The soffit spans the
 // space between the railway and each outer chord.
 for(let i=0;i<2;i++){
  const side=i?-1:1
  for(let x=6420;x<8590;x+=10){
   const foot=sample(x,i),end=sample(x+10,i)
   const h=sample(x,i+2).y-foot.y-.6,H=sample(x+10,i+2).y-end.y-.6
   const p=(r,y)=>offset(foot,r,y),q=(r,y)=>offset(end,r,y)
   quad(p(-14,h),p(5.9,h),q(5.9,H),q(-14,H),0x68737e)
   quad(p(-10,-.22),p(5.6,-.22),q(5.6,-.22),q(-10,-.22),0x626a75)
   for(const r of [-3.8,.1,3.8])bar(p(r,h-.09),q(r,H-.09),.13,iron,boxes)

   quad(p(5.9,h),p(5.9,h+.55),q(5.9,H+.55),q(5.9,H),steel)
   quad(p(5.9,h+.55),p(-10,h+.55),q(-10,H+.55),q(5.9,H+.55),0x9ba5ac)
   bar(p(5.3,-.8),q(5.3,-.8),.85,steel)
   bar(p(5.3,h),q(5.3,H),.66,steel)
   const up=x%20===0
   bar(p(5.3,up?-.6:h),q(5.3,up?H:-.6),.72,white,boxes)
   if(up){
    for(const r of [-5.5,5.3]){
     bar(p(r,-.7),p(r,h),.68,white,boxes)
     bar(p(r-.39,.1),p(r-.39,h),.095,iron)
     for(const y of [1.46,h-1.6])block(p(r,y),[.81,.15,.84],foot.a,iron)
     for(const y of [1,h-1])block(p(r,y),[.94,1.6,.77],foot.a,steel)
    }
    bar(p(-5.5,h-.35),p(5.3,h-.35),.55,steel,boxes)
    block(p(0,h-.7),[1.7,.2,.46],foot.a,iron)
    block(p(0,h-.82),[1.55,.07,.38],foot.a,0xfff4d7)
   }
   for(const r of [-4.2,4.18])for(const y of [.63,1,1.3])bar(p(r,y),q(r,y),.095,steel)
   if(x%500===0||x===6930){
    const upper=sample(x,i+2),P=(r,y)=>offset(upper,r,y)
    bar(P(5.25,0),P(5.25,5),.16,iron)
    block(P(5.25,.91),[.58,1.8,.6],upper.a,0xb32b29)
    block(P(5.25,4.2),[.14,1.6,1.12],upper.a,navy)
    const face=P(5.25,4.2)
    face[0]-=.09*cos(upper.a);face[2]-=.09*sin(upper.a)
    sheet.board(face,upper.a,1.1,1.58,'sos',[144,208],ctx=>{
     ctx.fillStyle='white';ctx.font='bold 38px sans-serif';ctx.fillText('SOS',72,32)
     ctx.font='72px sans-serif';ctx.fillText('☎',72,102)
     ctx.font='bold 29px sans-serif';ctx.fillText('긴급전화',72,176)
    })
    for(let j=0;j<5;j++)block(P(6.3+j*.72,.52),[.7,1,.59],upper.a,j%2?white:0xcb4939)
   }
   if(x===7000||x===8100){
    const label=side>0?'서울 · 청라':'인천국제공항'
    for(const [level,base] of [['상부',sample(x,i+2)],['하부',foot]]){
     const P=(r,y)=>offset(base,r,y)
     for(const r of [-4.55,4.55])bar(P(r,0),P(r,6.5),.17,steel)
     bar(P(-4.55,6.45),P(4.55,6.45),.25,iron)
     block(P(0,6.45),[.3,1.6,7.4],base.a,iron)
     const f=P(0,6.45);f[0]-=.17*cos(base.a);f[2]-=.17*sin(base.a)
     sheet.board(f,base.a,7.25,1.5,label+level,[512,106],led([[label+' ↑','#58ef96'],['영종대교 '+level+'도로','#ffbc42']],42))
    }
   }
  }
 }
 sheet.finish(group)
 const view=(x,i,label,yaw=0)=>{
  const p=sample(x,i)
  return [...offset(p,0,2.25),p.a+yaw,0,label]
 }
 c.deckViews=[view(6912,2,'영종대교 상부도로'),view(6910,0,'영종대교 하부도로'),view(7340,0,'공항철도 통과',-.93)]
 // Two independently phased six-car trains follow the grades car by car.
 const cars=[]
 for(const dir of [1,-1])for(let i=0;i<6;i++){
  const car=new T.Group(),model=bridgeKit()
  const B=(x,h,r,l,H,w,color)=>model.block([x,h,r],[l,H,w],0,color)
  B(0,2.36,0,19.5,3.2,2.98,white);B(0,.71,0,18.9,.53,2.75,iron)
  for(const side of [-1,1]){
   B(0,1.45,side*1.5,19.5,.43,.04,navy)
   B(0,1.77,side*1.5,19.5,.14,.04,0x36b8df)
   for(let j=-8;j<=8;j+=2)B(j,2.76,side*1.51,1.65,1.21,.05,0x18344c)
   for(const j of [-7,-3,3,7])B(j,2.23,side*1.53,.08,2.74,.04,iron)
   B(side*6,4.14,0,3.3,.36,1.85,steel)
   if(i===0||i===5){
    const end=i===0?1:-1
    B(end*9.8,2.88,0,.14,1.7,2.86,0x132a42)
    B(end*9.9,1.56,side*1.02,.13,.22,.44,i?0xee3830:0xfffbd4)
   }
  }
  if(i===1||i===4)for(const sign of [-1,1]){
   model.bar([-1,4,sign*.55],[.5,4.7,sign*.55],.09,iron)
   model.bar([.5,4.7,sign*.55],[-1,5.39,sign*.55],.09,iron)
  }
  model.finish(car);group.add(car);cars.push({car,i,dir})
 }
 c.updateRail=time=>{
  for(const {car,i,dir} of cars){
   const x=7340+dir*((time*23+(dir>0?0:1460)+1700)%3400-1700-i*18.5)
   car.visible=x>first+10&&x<last-10
   if(!car.visible)continue
   const p=cross(x),slope=(cross(x+9).y-cross(x-9).y)*cos(p.a)/18
   car.position.set(...offset(p,-dir*2.25,0))
   car.rotation.set(0,-p.a+(dir<0?PI:0),dir*Math.atan(slope),'YXZ')
  }
 }
 c.updateRail(0)
}

// The source map is clipped at z=-8200 before the airport toll station.
// Compress the remaining approach into a bend and a straight five-lane fan.
const gx=13600,gz=-8440
export const airportPoint=(side,d,r=0)=>[gx+side*d,gz+side*(11+r)]
export function airportRoads(data){
 for(const s of [1,-1]){
  const path=[s>0?[12563.2,-8200]:[12533.3,-8200]]
  for(let i=1;i<=32;i++){
   const t=i/32
   path.push([12548+680*t+s*15*(1-t),gz+240*(1-t)**2+s*11*t])
  }
  for(let d=-350;d<=450;d+=10)path.push([gx+d,gz+s*11])
  if(s<0)path.reverse()
  for(let j=1;j<path.length;j++){
   const w=14.8+6.2*max(0,min(1,(165-abs(path[j][0]-gx))/105))
   data.roads.push([road,'motorway',w,1,0,[path[j-1],path[j]]])
  }
 }
}
export const airportView=[gx-56,2.45,gz+11,0,.045,'인천공항 요금소']
export function airportPlaza(scene){
 const group=new T.Group(),kit=bridgeKit(),{block,bar}=kit,sheet=signSheet(),islands=[],arms=new Map()
 group.name='airport-toll';scene.add(group)
 block([gx,-.44,gz],[1670,.6,300],0,0x859260)
 block([gx,-.1,gz],[370,.16,54],0,0x898986)
 for(const s of [1,-1]){
  const angle=s>0?0:PI
  const p=(d,h,r)=>{const [x,z]=airportPoint(s,d,r);return [x,h,z]}
  const B=(d,h,r,size,color)=>block(p(d,h,r),size,angle,color)
  const sign=(d,h,r,w,H,key,size,draw)=>sheet.board(p(d,h,r),angle,w,H,key,size,draw)
  B(0,.048,0,[120,.02,21],0xa39e94)
  for(const r of [-6.3,-2.1,2.1,6.3]){
   for(let d=-56;d<60;d+=8)B(d,.081,r,[4,.012,.15],white)
  }
  B(0,6.52,4.2,[12,.69,13.4],steel)
  B(0,7.38,-6.15,[15,.44,9],navy)
  B(-7.44,7.27,-6,[.32,1.46,8.62],navy)
  for(const r of [-8.4,-4.2,0]){
   B(-4,5.1,r,[.36,.18,.41],iron)
   B(-4,5.63,r,[.14,1.2,.14],steel)
  }
  for(const r of [-2.1,2.1,6.3,10.5]){
   B(-9,1.3,r,[.6,2.1,.58],navy)
   B(-9.36,2,r,[.18,.32,.39],white)
   B(-10,2.36,r,[.12,4.1,.12],steel)
   sign(-10.1,3.6,r,1.1,1.5,'slow',[144,192],ctx=>{
    ctx.fillStyle='white';ctx.fillRect(0,0,144,192)
    ctx.strokeStyle='#c21c25';ctx.lineWidth=10;ctx.beginPath();ctx.arc(72,110,57,0,PI*2);ctx.stroke()
    ctx.fillStyle='#14223d';ctx.font='bold 29px sans-serif';ctx.fillText('천천히',72,26)
    ctx.font='bold 60px sans-serif';ctx.fillText('30',72,110)
   })
  }
  for(let i=-7;i<=7;i++){
   const h=7.38+.78*(1-(i/7)**2)
   B(i,h,-6.15,[1.08,.22,9],0x345085)
   for(const r of [-10.2,-2.1])bar(p(i,.12,r),p(i,h,r),.12,steel)
  }
  B(-6.2,8.15,4,[.5,1.85,11.9],iron)
  sign(-6.48,8.15,4,11.7,1.79,'welcome',[720,110],led([['인천공항영업소','#ffbd42'],['차로 확인   안전운전','#54ee87']],43))
  sign(-7.65,7.32,-6,8.4,1.29,'fast',[512,80],led([['하이패스  무정차 통과','#67f595']],48))
  for(const r of [-10.5,-2.1,2.1,6.3,10.5]){
   B(0,.18,r,[25,.34,1.02],0xc1bcb0)
   for(const d of [-4,4])bar(p(d,.2,r),p(d,6.65,r),.36,steel)
   for(let j=0;j<6;j++)B(-12+j*.36,.65,r,[.37,1,1.03],j%2?iron:amber)
   for(let d=-14;d>=-40;d-=2.4){
    B(d,.46,r,[.105,.85,.105],0xe56832);B(d,.73,r,[.12,.1,.12],white)
   }
   for(let d=-10;d<=10;d+=5){
    const [x,z]=airportPoint(s,d,r)
    islands.push(body({x,z},angle,5,.85))
   }
  }
  for(let lane=1;lane<=5;lane++){
   const r=(lane-3)*4.2,pass=lane<=3
   if(pass){
    B(-21,.071,r,[76,.015,1.13],0x378fda)
    for(let d=-54;d<0;d+=10)for(const k of [-1,1])bar(p(d,.092,r+k*.53),p(d+1,.092,r),.14,white)
    B(-4,5.41,r,[.8,.4,.93],white)
    B(-4,5.74,r,[.18,.4,.16],iron)
   }else{
    B(0,1.43,r-2.1,[3,2.34,1.22],navy)
    B(0,1.92,r-2.1,[3.06,1.04,1.26],0x293e50)
    B(0,2.72,r-2.1,[3.4,.24,1.52],white)
    const arm=new T.Group(),beam=bridgeKit()
    for(let j=0;j<10;j++)beam.block([0,0,s*(.16+j*.32)],[.1,.14,.32],0,j%2?white:0xe24032)
    beam.finish(arm);arm.position.set(...p(3,1.25,r-1.6));group.add(arm);arms.set(s*lane,arm)
    B(3,.8,r-2.1,[.5,1.4,.6],amber)
   }
   B(-6.35,5.96,r,[.27,.94,3.66],iron)
   sign(-6.51,5.96,r+.37,2.61,.79,pass?'hp':'cash',[256,76],led([[pass?'하이패스':'일반 · 카드',pass?'#51ec9a':'#ffbe32']],49))
   sign(-6.52,5.96,r-1.32,.74,.74,'go',[96,96],laneSignal(true))
  }
  for(let d=-320;d<=420;d+=40){
   bar(p(d,0,13),p(d,13,13),.19,iron)
   bar(p(d,13,13),p(d,13.5,9),.14,iron)
   B(d,13.43,9,[.42,.17,1.45],white)
  }
  for(const r of [-10.75,11])B(0,.45,r,[730,.83,.26],steel)
  B(0,3,38,[41,6,12],0xced0c7)
  for(const y of [2,4.8])B(0,y,31.97,[38,1.42,.15],0x365162)
 }
 kit.finish(group);sheet.finish(group)
 let key=0,paid=false,elapsed=0
 function reset(){
  if(arms.has(key))arms.get(key).rotation.x=0
  key=0;paid=false;elapsed=0
 }
 function limit({x,z},speed,dt,notify){
  const side=Math.sign(z-gz),d=side*(x-gx),r=abs(z-gz)-11
  if(!side||abs(r)>10.5||d< -58||d>17){if(key)reset();return speed}
  const lane=Math.round(r/4.2)+3
  if(key!==side*lane){
   reset()
   if(d>0||lane<1||lane>5)return speed
   key=side*lane
   notify('인천공항영업소 · '+lane+'차로 '+(lane<=3?'하이패스':'일반 정차'))
  }
  if(paid||speed<0)return speed
  if(lane<=3){
   if(d< -5)return min(speed,Math.sqrt((lane===3?69.44:278)+10*max(0,-d-15)))
  }else{
   if(d< -1.2)return min(speed,Math.sqrt(10*(-d-1)))
   elapsed+=dt
   arms.get(key).rotation.x=-side*1.55*min(1,max(0,(elapsed-.4)/.55))
   if(elapsed<1)return 0
  }
  paid=true;notify((lane<=3?'하이패스':'일반')+' · 인천공항 통행료 3,200원 결제 완료')
  return speed
 }
 return {limit,reset,islands,near:({x,z})=>abs(x-gx)<130&&abs(z-gz)<70}
}

// Existing one-way service loop on the airport-bound lower approach.
export const restView=[9496,3.1,-7061,-2.86,.17,'영종대교휴게소']
export function restStop(scene){
 const group=new T.Group(),kit=bridgeKit(),sheet=signSheet()
 group.name='yeongjong-rest';scene.add(group)
 const a=-2.76
 const p=(d,h,r)=>[9463+d*cos(a)-r*sin(a),h,-7079+d*sin(a)+r*cos(a)]
 const B=(d,h,r,size,color)=>kit.block(p(d,h,r),size,a,color)
 B(0,-.2,0,[132,.35,126],0x939c81)
 B(0,.015,0,[42,.03,51],0x83888a)
 B(5,5.65,0,[19,11.3,32],0xd5d3c7)
 for(const h of [2.2,6.2,9.8]){
  B(-4.55,h,0,[.22,2.96,31.8],0x284e65)
  for(let i=-15;i<=15;i+=2)B(-4.72,h,i,[.22,3,.13],steel)
  B(-4.8,h+1.55,0,[1.6,.33,33],white)
 }
 B(5,11.52,0,[21,.6,34],steel)
 B(-6.1,3.86,0,[4,.37,18],navy)
 for(const r of [-8,8])B(-7.5,2,r,[.24,4,.24],steel)
 B(-4.96,8,0,[.28,2.3,17.4],navy)
 sheet.board(p(-5.13,8,0),a,17,2.2,'rest',[768,100],(ctx,w,h)=>{
  ctx.fillStyle='white';ctx.font='bold 51px sans-serif';ctx.fillText('영종대교휴게소',w/2,33)
  ctx.font='26px sans-serif';ctx.fillText('YEONGJONG BRIDGE REST AREA',w/2,78)
 })
 for(let i=-4;i<=4;i++)B(-17,.05,i*2.8,[5,.03,.1],white)
 // Faceted metal bears, oriented towards the parking court.
 const sphere=new T.IcosahedronGeometry(1,2)
 function bear(base,k,color){
  function part(d,h,r,l,H,w,tint=color){
   const m=new T.Mesh(sphere,new T.MeshStandardMaterial({color:tint,flatShading:true,metalness:.18}))
   m.position.set(...p(-11+d*k,base+h*k,-15+r*k));m.rotation.y=-a;m.scale.set(l*k,H*k,w*k)
   group.add(m)
  }
  part(0,6,0,3.7,5.2,4.1);part(0,13,0,3.8,3.8,4.1)
  part(-3.4,12.4,0,1.03,1.46,2.12,white);part(-4.4,12.9,0,.46,.52,.78,iron)
  for(const s of [-1,1]){
   part(0,15.7,3.05*s,1.12,1.35,1.33)
   part(-3.52,14,1.41*s,.26,.33,.31,iron)
   part(-1,1.6,2.24*s,2.87,1.62,1.79)
   part(-.4,7.2,3.65*s,1.45,3.33,1.22)
  }
 }
 bear(.06,1,0x237bc0);bear(16.25,.43,0xef8122)
 kit.finish(group);sheet.finish(group)
}
