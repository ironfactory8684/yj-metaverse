import * as T from 'three'
import {X,Z,a,c,s,local} from './station-levels.js'
import {body} from '../player/traffic-physics.js'

const world=(u,v)=>({x:X+c*u+s*v,z:Z-s*u+c*v})
const bounds=(u,v)=>u>=76&&u<=145&&v>=26&&v<=46.8
const footprint=(u,v,l,w)=>body(world(u,v),-a,l,w)
export function stationParking(group,box,sign,row){
 const white=0xf3f1e9,navy=0x122f50,black=0x252934,yellow=0xffbf23
 const fixed=[],arms=[],bays=[]
 function solid(u,v,l,w,h,color){
  box(u,h/2,v,l,h,w,color)
  fixed.push(footprint(u,v,l,w))
 }
 function face(u,y,v,w,h,label,side,bg,ink){
  sign(u,y,v,w,h,label,false,bg,ink)
  group.children.at(-1).rotation.y=side*Math.PI/2
 }
 box(114,.002,36.4,62,.055,20.8,0x505459)
 for(const v of [26,46.8])solid(114,v,62,.29,.32,0xcbcbc7)
 solid(83,29,.32,6,.45,white)
 solid(83,44.4,.32,4.8,.45,white)
 // Keep the gate throat enclosed without blocking the access road behind the bays.
 for(const v of [31.9,42.1])solid(89.7,v,13.4,.2,.28,0xb4b5b0)
 solid(145,36.4,.32,20.8,.44,white)
 for(const side of [-1,1]){
  const v=side<0?29.7:44
  if(side<0)box(111,.032,v,26.8,.008,5,0x317262)
  row(97.6,v,10,side,0,(u,z)=>bays.push([u,z,Math.PI/2,2.68,5.05]))
 }
 for(let i=0;i<5;i++){
  const v=28+3*i
  bays.push([140,v,0,3,6])
  box(140,.047,v,6,.02,2.91,i===4?0x22668d:0x606768)
  for(const k of [-1,1]){
   box(140,.063,v+1.46,6,.02,.08,white)
   box(142.44,.11,v+k*.74,.17,.2,.54,black)
  }
  box(143,.064,v,.1,.02,3,white)
 }
 face(144,1.5,40,2,1.1,'P   주차',-1)
 box(144,.76,40,.09,1.5,.09,black)
 // Central island and glazed booth
 solid(91,37,9,2,.21,black)
 for(let i=0;i<18;i++)box(86.82+i*.49,.12,37,.25,.21,2.02,yellow,.36)
 box(91,1.5,37,2.75,2.6,1.68,white)
 box(91,1.84,37,2.78,1.22,1.71,0x28475b)
 for(const x of [89.63,91,92.37])box(x,1.86,37,.075,1.36,1.75,navy)
 box(91,2.77,37,3.06,.53,1.98,navy)
 box(91,3.23,37,1.12,.43,.82,white)
 for(let j=0;j<6;j++)box(91,3.09+j*.05,37,1,.022,.84,black)
 for(const side of [-1,1]){
  sign(91,2.78,37+side,3,.46,'무인카드 전용 유료주차장',side<0,'#092644','#ffd454')
  face(91+side*1.54,2.78,37,1.94,.49,side<0?'P  유료주차장':'카드 전용',side,'#092644','#ffd454')
 }
 for(const dir of [1,-1]){
  const x=91-dir*3.46,v=37+dir*.72,lane=37+dir*3
  box(x,1.08,v,.67,1.76,.54,white)
  box(x,1.47,v,.7,.82,.56,black)
  face(x-dir*.36,1.64,v,.54,.24,dir>0?'번호 인식':'카드 정산',-dir)
  box(x-dir*.37,1.31,v,.05,.15,.22,0x64879c)
  sign(x,1.54,v+dir*.29,.61,.39,dir>0?'입차':'카드 터치',dir<0,'#127296')
  box(x,1.18,v+dir*.32,.36,.055,.14,yellow)
  box(91,.71,v,.49,1.06,.45,white)
  for(const offset of [-4.26,4.26]){
   box(91+offset,.64,v,.1,.91,.1,black)
   box(91+offset,.92,v,.11,.13,.11,yellow)
  }
  const hinge=new T.Group()
  group.add(hinge);hinge.position.set(91,1.12,v)
  const lamp=new T.MeshBasicMaterial({color:0xff3025})
  const signal=new T.Mesh(new T.BoxGeometry(.28,.17,.28),lamp)
  signal.position.set(x,2.05,v);group.add(signal)
  for(let j=0;j<10;j++){
   const stripe=new T.Mesh(new T.BoxGeometry(.095,.14,.41),new T.MeshStandardMaterial({color:j%2?0xdf2925:white}))
   stripe.position.z=dir*(j+.5)*.41;hinge.add(stripe)
  }
  arms.push({dir,hinge,lamp,bar:footprint(91,lane,.17,4),lift:0})
  box(x,.069,lane,.28,.03,3.6,white)
  const arrow=91-dir*6.7
  box(arrow,.07,lane,2,.02,.2,white)
  for(let j=0;j<9;j++)box(arrow+dir*(1+j*.09),.07,lane,.1,.02,1.35-j*.14,white)
 }
 const hud=document.createElement('button')
 hud.id='station-parking';hud.hidden=true
 hud.style.cssText='position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:12;background:#092640ee;color:white;border:1px solid #93c5df;padding:10px 16px;border-radius:12px;max-width:94vw;width:max-content;font:bold 14px/1.6 sans-serif;white-space:pre-line'
 document.body.append(hud)
 let ticket=false,paid=false,minutes=0,scan=0,ready=false,done=0
 function pay(){
  if(!ready)return false
  paid=true;ready=false
  return true
 }
 hud.onclick=pay
 function update(p,yaw,speed,dt,driving){
  const [u,v]=local(p.x,p.z)
  if(ticket&&!paid)minutes+=dt
  done=Math.max(0,done-dt)
  const near=bounds(u,v)&&p.y<1&&driving&&(u>=83||v>31&&v<43)
  if(!near&&Math.hypot(u-110,v-40)>120){ticket=paid=false;minutes=0}
  const stopped=Math.abs(speed)<.25
  const incoming=near&&v>38&&v<42&&u>84&&u<94
  const outgoing=near&&v>32&&v<36&&u>88&&u<98
  scan=incoming?scan+dt:0
  if(near&&u>93.6&&!ticket){ticket=true;minutes=0}
  if(ticket&&near&&u<88.4&&paid){ticket=paid=false;done=4}
  ready=outgoing&&ticket&&!paid&&stopped&&u>93
  for(const arm of arms){
   const {dir,hinge,lamp}=arm
   const open=dir>0?incoming&&(!ticket&&scan>.7||arm.lift===1):outgoing&&(paid||done>0)
   const hold=Math.abs(u-91)<2.7&&(v-37)*dir>0&&p.y<1
   arm.lift=T.MathUtils.clamp(arm.lift+(open||hold&&arm.lift===1?1:-1)*dt*1.3,0,1)
   hinge.rotation.x=-dir*arm.lift*1.53
   lamp.color.setHex(arm.lift===1?0x19ff81:0xff3025)
  }
  hud.hidden=!near
  if(!near)return
  const parked=stopped&&bays.some(([x,z,angle,w,l])=>{
   const t=yaw+a-angle,b=Math.abs(Math.sin(t)),f=Math.abs(Math.cos(t))
   return 2*Math.abs(angle?u-x:v-z)+4.88*b+2.16*f<=w&&2*Math.abs(angle?v-z:u-x)+4.88*f+2.16*b<=l
  })
  const fee=500+200*Math.max(0,Math.ceil((minutes-30)/10))
  const title=done?'출차 완료':paid?'정산 완료':parked?'주차 완료  ·  C 하차':ticket?'영종역 주차장':'영종역  P  유료주차장'
  const hint=done?'안전 운전하세요':paid?'출구 차단기가 열리면 출발하세요':outgoing&&ticket?ready?'E 또는 터치로 카드 정산':'정산기 앞에서 정지하세요':ticket?parked?'출구 화살표를 따라 정산기 앞에 정지하세요':'파란 구획 또는 빈칸에 주차  ·  Space 정지':incoming?arms[0].lift===1?'입차 가능':'차량 번호 인식 중':'오른쪽 차로로 진입하세요'
  const text=title+(ticket?'  ·  게임 '+Math.floor(minutes)+'분  '+fee.toLocaleString('ko-KR')+'원':'')+'\n'+hint
  if(hud.textContent!==text)hud.textContent=text
  hud.style.pointerEvents=ready?'auto':'none'
 }
 return {update,pay,start:{...world(79,40),yaw:-a},
  contains:p=>p.y<1&&bounds(...local(p.x,p.z)),
  obstacles:()=>fixed.concat(arms.filter(t=>t.lift<1).map(t=>t.bar)),
  project(base,net){
   const ref=world(94,37),road=net.nearest(ref.x,ref.z,e=>!e.bridge&&!e.platform)
   return (x,z,yaw,y)=>y<1&&bounds(...local(x,z))?
    {x,z,e:road.e,s:road.s,level:0,edge:0,parking:true}:base(x,z,yaw,y)
  }}
}
