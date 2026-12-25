import {alignVehicle} from '../player/steering.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {routes,busAt} from './bus-service.js'
import {coach} from './buses.js'
import {busCabin} from './bus-cabin.js'

function destination(number,from,name){
 const line=routes.find(r=>r.number===number)
 const origin=line.legs.findIndex(l=>l.name===from)
 if(origin<0)throw new Error(from)
 // The 202 timetable wraps at 우미린2단지, before the destination.
 const legs=line.legs.slice(origin).concat(line.legs.slice(0,origin))
 const end=legs.findIndex(l=>l.name===name)
 if(end<=0)throw new Error(name)
 const start=legs[0].start
 const meters=legs.slice(0,end).reduce((total,l)=>total+l.length,0)
 return {line,start,name,meters,seconds:(legs[end].start-start+line.duration)%line.duration}
}
export const skyCity=destination('202','인천공항T1(1층13B)','한라비발디')
export const bus=destination('223','인천공항T1(3층14번)','운서역')
export const taxi=destination('223','인천공항T1(3층14번)','국제업무단지(공항청사)')
// Daytime distance component only, using the game's road geometry.
export const fare=meters=>4800+100*Math.ceil(Math.max(0,meters-1600)/135)

export function homeTrip({scene,cam,renderer,car,update}){
 const cab=car(0xffad19),coaches=[coach(skyCity.line.number),coach(bus.line.number)],salon=busCabin()
 scene.add(...coaches)
 function block(parent,x,y,z,w,h,d,color){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z);parent.add(m)
 }
 block(cab,0,1.61,0,.58,.19,.22,0xffea80)
 salon.reset(true)
 const panel=document.createElement('div')
 panel.id='homeTrip'
 panel.innerHTML='<article><a href="./">게임으로</a><small>영종도 · 귀가 체험</small><b></b><p></p><progress max="1" value="0"></progress></article><article><div></div><p></p></article>'
 document.body.append(panel)
 const title=panel.querySelector('b'),[status,note]=panel.querySelectorAll('p')
 const buttons=panel.querySelector('div'),progress=panel.querySelector('progress')
 function action(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;buttons.append(b)
 }
 let byBus,trip,elapsed,inside,done,rate
 const warning='게임 속 예시입니다. 실제 요금과 시간은 목적지·교통·할증에 따라 달라져요.'
 function choose(){
  byBus=true;trip=null;elapsed=0;inside=false;done=false;rate=60
  title.textContent='인천공항 T1에서 출발'
  status.textContent='하늘도시 도착지는 한라비발디예요.'
  buttons.replaceChildren()
  action('202번 · 하늘도시 약 '+Math.round(skyCity.seconds/60)+'분',()=>ride(skyCity))
  action('택시 · 하늘도시',()=>ride(skyCity,false))
  action('223번 · 운서역 약 '+Math.round(bus.seconds/60)+'분',()=>ride(bus))
  action('택시 · 국제업무단지 '+fare(taxi.meters).toLocaleString('ko-KR')+'원',()=>ride(taxi,false))
  note.textContent=warning+' 택시는 주간 거리 요금만 적용합니다.'
 }
 function ride(dest,isBus=true){
  trip=dest;byBus=isBus;inside=isBus
  title.textContent=(byBus?dest.line.number+'번':'택시')+' → '+(dest===skyCity?'하늘도시':dest.name)
  buttons.replaceChildren()
  note.textContent=inside?'소형 캐리어와 함께 탔어요. 실제 버스는 짐 크기·무게와 노선별 반입 기준을 확인하세요.':'버스 경로를 따라가는 게임 예시 · '+(dest.meters/1000).toFixed(1)+'km · 주간 거리 요금 추정치입니다. 대기·저속 요금과 할증은 제외했어요.'
  if(inside)action('외부 보기',e=>{
   inside=!inside;e.target.textContent=inside?'외부 보기':'차내 보기'
  })
  action('60배속',e=>{rate=rate===60?1:rate===1?15:60;e.target.textContent=rate+'배속'})
  action('바로 도착',()=>{elapsed=trip.seconds})
  action('다시 선택',choose)
 }
 function arrive(){
  done=true;inside=false
  title.textContent=(trip===skyCity?'하늘도시 · ':'')+trip.name+' 도착'
  buttons.replaceChildren()
  action('다시 타기',choose)
  if(trip===bus||trip===skyCity){
   const a=document.createElement('a')
   a.href=trip===bus?'?arex=unseo':'?walk';a.textContent=trip===bus?'운서역 둘러보기':'하늘도시 둘러보기';buttons.append(a)
  }
  note.textContent=warning
 }
 choose()
 let last=performance.now(),yaw=busAt(skyCity.line,skyCity.start).angle
 function draw(now){
  const dt=Math.min(.1,(now-last)/1000);last=now
  if(trip&&!done){
   elapsed=Math.min(trip.seconds,elapsed+dt*rate)
   if(elapsed>=trip.seconds)arrive()
  }
  const {line,start}=trip??skyCity
  const p=busAt(line,start+elapsed),fraction=trip?elapsed/trip.seconds:0
  progress.value=fraction
  const vehicle=byBus?coaches[line===skyCity.line?0:1]:cab
  for(const coachModel of coaches)coachModel.visible=vehicle===coachModel&&!inside
  cab.visible=!byBus
  vehicle.position.set(p.x,p.y,p.z)
  alignVehicle(vehicle,p.angle)
  yaw+=Math.atan2(Math.sin(p.angle-yaw),Math.cos(p.angle-yaw))*(1-Math.exp(-dt*10))
  const distance=byBus?13:8
  cam.fov=62;cam.updateProjectionMatrix()
  cam.position.set(p.x-distance*Math.cos(yaw+.38),p.y+distance*.42,p.z-distance*Math.sin(yaw+.38))
  cam.lookAt(p.x,p.y+1.1,p.z)
  const next=line.legs[(p.i+1)%line.legs.length].name
  if(trip){
   const time=Math.round(elapsed/60)
   status.textContent=byBus?'캐리어 동반 · '+time+'분 경과'+(done?'':' · 다음 '+next):
    '게임 내 거리 요금 '+fare(taxi.meters).toLocaleString('ko-KR')+'원 · '+Math.round(fraction*100)+'% 이동'
  }
  if(inside){
   salon.state.yaw=1.14
   salon.view(cam,p,.65,line.number+'번',next,false)
  }
  update(p.x,p.z,elapsed)
  renderer.render(scene,cam)
  if(inside){
   renderer.autoClear=false;renderer.clearDepth()
   renderer.render(salon.scene,salon.cam);renderer.autoClear=true
  }
  requestAnimationFrame(draw)
 }
 draw(last)
}
