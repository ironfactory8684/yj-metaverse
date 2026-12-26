import * as T from '../../node_modules/three/build/three.module.js'
import {advance,bend,classes,courses,landing,length,licence,raceLength,roadAt,sectors,start,world} from '../landmarks/park981-layout.js'
import {gravityKart} from './gravity-kart.js'

const returnSpeed=12/3.6,key='race981'
function load(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
const kmh=v=>Math.round(v*3.6)+' km/h'
// Same interface as zipRide(), so game.js can run either one.
export function gravityRide(scene){
 const rig=new T.Group(),lights=new T.Group(),karts={}
 for(const {kart} of classes)if(!karts[kart]){karts[kart]=gravityKart(kart,kart==='GR-D'?'510':kart==='GR-X'?'962':'912');rig.add(karts[kart])}
 const flame=new T.Mesh(new T.ConeGeometry(.12,.9,12).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x58e6ff,transparent:true,opacity:.8}))
 flame.position.set(0,.5,-1.65);rig.add(flame)
 const post=new T.Mesh(new T.BoxGeometry(1.5,.42,.12),new T.MeshStandardMaterial({color:0x17191d}));lights.add(post)
 const lamps=[-.48,0,.48].map(x=>{
  const m=new T.Mesh(new T.CircleGeometry(.15,24),new T.MeshBasicMaterial());m.position.set(x,0,.065);lights.add(m);return m
 })
 scene.add(rig,lights);rig.visible=lights.visible=false
 // idle → ready → lights → racing → return → idle
 let state='idle',first=false,course=2,run=start(course),sample,timer=0,delay=0,penalty=0,reaction=null,result='',steer=0
 let saved=load()
 const spec=()=>classes[course],expert=()=>spec().kart==='GR-X'
 function locate(){
  const pose=d=>{const p=roadAt(course,d,run.offset),[x,z]=world(p.u,p.v);return {x,y:p.y,z,bank:p.bank}}
  const p=pose(run.distance),q=pose(run.distance+1)
  return {...p,distance:run.distance,speed:run.speed,yaw:Math.atan2(q.z-p.z,q.x-p.x),pose}
 }
 function select(i){
  if(state!=='ready')return
  course=i;run=start(course);result='';sample=locate()
  for(const k in karts)karts[k].visible=k===spec().kart
  flame.position.z=-1.65
  const a=roadAt(course,8),[x,z]=world(a.u,a.v)
  lights.position.set(x,a.y+2.55,z);lights.rotation.y=-Math.PI/2-sample.yaw
 }
 function go(early){
  state='racing';timer=0
  if(expert()){
   reaction=early?null:timer
   if(early)penalty=10
  }
 }
 function finish(){
  state='return'
  const time=run.elapsed+penalty,old=saved.best?.[course],before=licence(saved)
  const best=[...saved.best??[]];best[course]=Math.min(old??Infinity,time)
  saved={runs:(saved.runs??0)+1,metres:(saved.metres??0)+(spec().kart==='GR-E'?raceLength:0),best,
   topSpeed:course===1&&time===best[1]?run.maxSpeed*3.6:saved.topSpeed??0}
  try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
  const now=licence(saved)
  result=`${time.toFixed(3)}초${penalty?' (부정출발 +10초)':''} · 최고 ${kmh(run.maxSpeed)} · ${run.maxG.toFixed(2)}G`+
   (old===undefined||time<old?' · 최고 기록':` · 최고 ${old.toFixed(3)}초`)+(now!==before?` · ${now} 라이선스 획득!`:'')
 }
 sample=locate()
 return {
  steers:true,place:'9.81파크 · RACE 981',landing,exit:landing,
  arrived:()=>spec().name+' '+result,
  left:'RACE 981 탑승장 앞',
  get racing(){return state==='racing'},
  get courseName(){return state==='ready'?`${spec().name} ${spec().grade} · 변경 C`:''},
  get action(){
   if(state==='ready')return expert()&&licence(saved)!=='마스터'?'2코스 마스터 필요':'출발 E'
   if(state==='lights')return expert()?'신호 대기 E':''
   if(state==='racing')return expert()&&run.boost>0&&!run.boosting?`부스터 ${run.boost.toFixed(1)}초 E`:''
   return state==='return'?'바로 내리기 E':''
  },
  get status(){
   const name=`${spec().name} ${spec().kart} `
   return name+({ready:`${spec().grade} · ${licence(saved)}`,lights:lamps.green?'출발!':'신호 대기',racing:run.boosting?'부스터!':`${Math.min(sectors,run.splits.length+1)}구간`,return:'자동 회차 중'}[state]??'')
  },
  get goal(){
   if(state==='return')return result
   const best=saved.best?.[course]
   if(state!=='racing')return best?`최고 ${best.toFixed(3)}초`:`첫 기록에 도전 · 최고 ${spec().max} km/h`
   return `${run.elapsed.toFixed(1)}초 · ${kmh(run.speed)} · ${run.g.toFixed(2)}G · ${Math.ceil(raceLength-run.distance)} m`+
    (penalty?' · 부정출발 +10초':reaction!==null&&run.elapsed<3?` · 반응 ${reaction.toFixed(2)}초${run.startup?' 스타트업':''}`:'')
  },
  get help(){return state==='return'?'핸들을 놓아도 스스로 돌아갑니다　':expert()?(state==='lights'?'초록불에 E 출발　':'')+'A D 조향　S 제동　E 부스터　':'A D 조향　S 제동　'+(state==='ready'?'1~4 코스　':'')},
  get active(){return state!=='idle'},
  get ready(){return state==='ready'},
  get first(){return first},
  get sample(){return sample},
  reset(){state='idle';rig.visible=lights.visible=first=false},
  board(){saved=load();state='ready';penalty=0;reaction=null;steer=0;select(course)},
  select:i=>select((i??course+1)%courses),
  start(){
   if(state==='ready'){
    if(expert()&&licence(saved)!=='마스터')return
    state='lights';timer=0;delay=2.4+Math.random()*1.4
   }else if(state==='lights'){
    if(!expert())return
    const wait=timer-delay,early=wait<0
    go(early)
    if(!early){reaction=wait;run.startup=wait<=.4}
   }else if(state==='racing')run=advance(run,0,{boost:expert()})
   else if(state==='return')run={...run,distance:length}
  },
  toggle(){first=!first},
  step(dt,position,keys={},pad={}){
   const on=(...names)=>names.some(k=>keys[k])
   if(state==='lights'){
    timer+=dt
    if(!expert()&&timer>=delay)go(false)
   }else if(state==='racing'){
    timer+=dt
    steer=pad.steer||on('d','arrowright')-on('a','arrowleft')
    run=advance(run,dt,{steer,brake:!!(pad.braking||on('s','arrowdown'))})
    if(run.distance>=raceLength)finish()
   }else if(state==='return'){
    // The kart straightens and drives itself through the barrier-lined run-out.
    const speed=run.speed+(returnSpeed-run.speed)*(1-Math.exp(-dt*1.6))
    run={...run,speed,offset:run.offset*Math.exp(-dt),distance:Math.min(length,run.distance+speed*dt)};steer=0
   }
   sample=locate()
   const {x,y,z,yaw,bank}=sample
   rig.position.set(x,y,z);rig.rotation.set(0,Math.PI/2-yaw,-Math.atan(bank),'YXZ');rig.visible=true
   const wheel=karts[spec().kart].userData.wheel;wheel.rotation.z+=((steer||bend(course,run.distance)*6)*.7-wheel.rotation.z)*Math.min(1,dt*8)
   flame.visible=run.boosting&&state==='racing';flame.scale.setScalar(.8+Math.random()*.4)
   lamps.green=state==='racing'||state==='lights'&&timer>=delay
   lights.visible=state==='ready'||state==='lights'||state==='racing'&&timer<4
   lamps.forEach((m,i)=>m.material.color.set(lamps.green?0x35ff74:state==='lights'&&timer>i*.8?0xff2a1c:0x3a1512))
   position.set(x,y-.13,z)
   return run.distance>=length
  },
  camera(cam){
   const eye=first?sample:sample.pose(sample.distance-4.4),ahead=sample.pose(sample.distance+(first?9:5))
   cam.position.set(eye.x,sample.y+(first?1.08:2.05),eye.z)
   cam.lookAt(ahead.x,ahead.y+.75,ahead.z)
  }
 }
}
