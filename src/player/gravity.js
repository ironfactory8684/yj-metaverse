import * as T from '../../node_modules/three/build/three.module.js'
import {advance,bend,classes,courses,landing,length,licence,raceLength,roadAt,start,world} from '../landmarks/park981-layout.js'
import {attitude,drafting,grid,raceStep,rivals,standings} from './gravity-race.js'
import {gravityHud,lapText} from './gravity-hud.js'
import {gravityKart} from './gravity-kart.js'
import {gravitySound} from './gravity-sound.js'

const returnSpeed=12/3.6,key='race981-2',{abs,min,max,exp,sin,cos,PI,random}=Math
const levels=['테스터','비기너','베테랑','마스터'],numbers={'GR-E':'912','GR-D':'510','GR-X':'962'}
function load(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
const kmh=v=>Math.round(v*3.6)+' km/h'

// A seated rival in racing overalls and helmet, posed for gravityKart()'s seat.
function racer(tint){
 const g=new T.Group(),suit=new T.MeshStandardMaterial({color:tint,roughness:.7}),dark=new T.MeshStandardMaterial({color:0x16191d,roughness:.2}),shell=new T.MeshStandardMaterial({color:0xf2f3f1,roughness:.3})
 const limb=(a,b,r,m)=>{
  const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p),mesh=new T.Mesh(new T.CapsuleGeometry(r,d.length(),4,8),m)
  mesh.position.copy(p).addScaledVector(d,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());mesh.castShadow=true;g.add(mesh)
 }
 limb([0,.42,-.17],[0,.84,-.24],.17,suit)
 for(const s of [-1,1]){
  limb([s*.2,.88,-.2],[s*.27,.66,.08],.055,suit);limb([s*.27,.66,.08],[s*.17,.76,.33],.048,suit)
  limb([s*.1,.4,-.05],[s*.13,.52,.34],.075,suit);limb([s*.13,.52,.34],[s*.11,.3,.7],.06,suit)
 }
 const helmet=new T.Mesh(new T.SphereGeometry(.165,18,14),shell);helmet.position.set(0,1.17,-.2);helmet.scale.z=1.12
 const visor=new T.Mesh(new T.SphereGeometry(.168,18,8,-.95,1.9,1.15,.62).rotateY(PI/2),dark);visor.position.copy(helmet.position);visor.scale.z=1.13
 helmet.castShadow=true;g.add(helmet,visor);return g
}
function startGantry(){
 const g=new T.Group(),dark=new T.MeshStandardMaterial({color:0x1d2126,roughness:.6})
 const box=(x,y,w,h,m=dark)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,.14),m);b.position.set(x,y,0);g.add(b)}
 box(0,0,2.5,.46);box(-1.12,.62,.06,1);box(1.12,.62,.06,1)
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=112
 const c=canvas.getContext('2d');c.fillStyle='#c5262b';c.fillRect(0,0,1024,112);c.fillStyle='#fff';c.font='700 48px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('빨간불이 모두 꺼지면 출발!',512,58,980)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const banner=new T.Mesh(new T.PlaneGeometry(2.6,.284),new T.MeshBasicMaterial({map}));banner.position.set(0,.41,.08);g.add(banner)
 g.lamps=Array.from({length:5},(_,i)=>{const m=new T.Mesh(new T.CircleGeometry(.17,24),new T.MeshBasicMaterial());m.position.set((i-2)*.45,0,.075);g.add(m);return m})
 return g
}
// Drift sparks, kerb sparks and boost flame share one small pool.
function sparkPool(count=220){
 const position=new Float32Array(count*3).fill(-999),tints=new Float32Array(count*3),live=Array.from({length:count},()=>({t:0,v:[0,0,0]})),geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(position,3));geometry.setAttribute('color',new T.BufferAttribute(tints,3))
 const dot=document.createElement('canvas');dot.width=dot.height=32
 const d=dot.getContext('2d'),glow=d.createRadialGradient(16,16,0,16,16,16);glow.addColorStop(0,'#fff');glow.addColorStop(.35,'#fffc');glow.addColorStop(1,'#fff0');d.fillStyle=glow;d.fillRect(0,0,32,32)
 const mesh=new T.Points(geometry,new T.PointsMaterial({map:new T.CanvasTexture(dot),size:.11,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),c=new T.Color()
 let next=0;mesh.frustumCulled=false
 return {mesh,
  emit(p,v,color,t=.35){const i=next;next=(next+1)%count;live[i]={t,v};position.set(p,i*3);c.set(color);tints.set([c.r,c.g,c.b],i*3)},
  step(dt){
   live.forEach((s,i)=>{
    if(s.t<=0)return
    s.t-=dt;s.v[1]-=7*dt
    for(let k=0;k<3;k++)position[i*3+k]=s.t>0?position[i*3+k]+s.v[k]*dt:-999
   })
   geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=true
  },
  clear(){position.fill(-999);for(const s of live)s.t=0}}
}

// Same interface as zipRide(), so game.js can run either one.
export function gravityRide(scene){
 const lights=startGantry(),sparks=sparkPool(),sound=gravitySound(),hud=gravityHud(sound),built=new Map()
 const flames=[-.17,.17].map(x=>{const m=new T.Mesh(new T.ConeGeometry(.1,.95,12).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x58e6ff,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,.42,-1.72);return m})
 scene.add(lights,sparks.mesh);lights.visible=sparks.mesh.visible=false
 // idle → ready → lights → racing → return, then again or leave.
 let state='idle',first=false,course=2,karts=grid(course),rigs=[],sample,timer=0,delay=0,reaction=null,saved=load(),result=null
 let steer=0,slip=0,shake=0,side=0,fov=64,time=0,place=karts.length,said=0,trail=0
 const spec=()=>classes[course],expert=()=>spec().kart==='GR-X',me=()=>karts[0],locked=()=>expert()&&licence(saved)!=='마스터'
 function rig(i){
  const id=spec().kart+i
  if(!built.has(id)){
   const g=new T.Group(),r=rivals[i-1],kart=gravityKart(spec().kart,r?.number??numbers[spec().kart],r?.tint)
   g.add(kart);g.kart=kart.userData;if(r)g.add(racer(r.tint))
   scene.add(g);built.set(id,g)
  }
  return built.get(id)
 }
 const poseOf=s=>(d,offset=s.offset)=>{const p=roadAt(course,d,offset),[x,z]=world(p.u,p.v);return {x,y:p.y,z,bank:p.bank}}
 function locate(s,lean=0){
  const pose=poseOf(s),p=pose(s.distance),q=pose(s.distance+1)
  return {...p,distance:s.distance,speed:s.speed,road:Math.atan2(q.z-p.z,q.x-p.x),yaw:Math.atan2(q.z-p.z,q.x-p.x)+lean,pose}
 }
 function select(i){
  course=i;karts=grid(course);state='ready';result=reaction=null;steer=slip=shake=trail=0;place=karts.length;side=karts[0].offset
  for(const g of built.values())g.visible=false
  rigs=karts.map((s,i)=>rig(i));rigs[0].add(...flames);for(const f of flames)f.visible=false
  sample=locate(me())
  const a=roadAt(course,12),[x,z]=world(a.u,a.v)
  lights.position.set(x,a.y+2.45,z);lights.rotation.y=-PI/2-locate({...me(),distance:12,offset:0}).yaw
  hud.show(state);dress()
 }
 function dress(dt=0){
  karts.forEach((s,i)=>{
   const g=rigs[i],turn=i?max(-1,min(1,(s.offset-(g.was??s.offset))/max(dt,.001)*-.35)):steer
   g.lean=i?(g.lean??0)+((dt?turn*.16:0)-(g.lean??0))*min(1,dt*6):slip
   const p=i?locate(s,g.lean):sample,u=g.kart,tilt=attitude(course,s.distance,s.offset)
   g.position.set(p.x,tilt.y+.01,p.z);g.rotation.set(tilt.pitch,PI/2-p.yaw,tilt.roll,'YXZ');g.visible=true;g.was=s.offset
   u.wheel.rotation.z+=((turn||bend(course,s.distance)*6)*.8-u.wheel.rotation.z)*min(1,dt*9)
   for(const f of u.front)f.rotation.y+=(-turn*.38-f.rotation.y)*min(1,dt*9)
   for(const w of u.spin)w.rotation.x+=s.speed*dt/u.radius
   u.brake.emissiveIntensity=i===0&&me().braking?2.6:.35
  })
 }
 function go(early){
  state='racing';timer=0;hud.show(state);sound.go()
  if(early){me().penalty=10;hud.shout('부정출발 +10초',1.8)}else hud.shout('GO!',.8)
 }
 function rocket(wait){
  reaction=wait;me().startup=wait<=.4
  hud.shout(me().startup?`스타트업! ${wait.toFixed(2)}초`:`반응 ${wait.toFixed(2)}초`,1.3)
 }
 function finish(){
  state='return'
  const s=me(),total=s.elapsed+(s.penalty??0),old=saved.best?.[course],before=licence(saved),rank=standings(karts).indexOf(0)+1,fresh=old===undefined||total<old
  const best=[...saved.best??[]],splits=[...saved.splits??[]]
  if(fresh){best[course]=total;splits[course]=s.splits}
  saved={runs:(saved.runs??0)+1,wins:(saved.wins??0)+(rank===1),metres:(saved.metres??0)+(spec().kart==='GR-E'?raceLength:0),best,splits,
   topSpeed:course===1&&fresh?s.maxSpeed*3.6:saved.topSpeed??0}
  try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
  const now=licence(saved)
  result={total,badge:[fresh?'최고 기록!':`최고 기록 ${lapText(old)}`,now!==before&&`${now} 라이선스 획득!`,s.penalty&&'부정출발 +10초'].filter(Boolean).join('<br>'),
   text:`${spec().name} ${total.toFixed(3)}초 · ${rank}위${now!==before?` · ${now} 라이선스 획득!`:''}`}
  hud.show(state);hud.shout(rank===1?'우승!':`${rank}위 완주`,2);sound.finish(rank===1)
 }
 const rows=()=>standings(karts).map(i=>{
  const s=karts[i],d=s.distance-me().distance,done=s.distance>=raceLength,total=done?lapText(s.elapsed+(s.penalty??0)):'주행 중'
  return {me:!i,name:i?rivals[i-1].name:'나',tint:rivals[i-1]?.tint,distance:s.distance,time:total,gap:!i?'':done?'완주':`${d<0?'−':'+'}${abs(d).toFixed(0)} m`}
 })
 // Finished karts drive themselves through the barrier-lined run-out and queue up.
 function coast(dt){
  let room=length-1.5
  for(const i of standings(karts)){
   const s=karts[i];if(s.distance<raceLength)break
   const speed=s.speed+(returnSpeed-s.speed)*(1-exp(-dt*1.6)),distance=max(s.distance,min(room,s.distance+speed*dt))
   karts[i]={...s,speed:distance>s.distance?speed:0,turbo:0,offset:s.offset*exp(-dt),distance};room=distance-3
  }
 }
 function spray(dt){
  const s=me(),fx=cos(sample.yaw),fz=sin(sample.yaw)
  const from=(back,right,y=.08)=>[sample.x-fx*back-fz*right,sample.y+y,sample.z-fz*back+fx*right]
  for(trail+=dt*(s.kerb||s.drift||s.turbo?90:0);trail>1;trail--){
   const j=()=>random()-.5
   if(s.drift)for(const w of [-.55,.55])sparks.emit(from(.85,w),[-fx*2+j()*2,1+random()*1.4,-fz*2+j()*2],s.boost>2?0x49c8ff:0xffa53a)
   if(s.kerb)sparks.emit(from(-.7+random()*1.5,s.offset>0?-.66:.66,.2),[-fx*3+j()*2,1+random()*2,-fz*3+j()*2],0xffc46a)
   if(s.turbo)sparks.emit(from(1.9,j()*.5,.42),[-fx*5+j(),.6+j(),-fz*5+j()],0x59dcff,.28)
  }
 }
 function events(was,hit,dt){
  const s=me(),now=standings(karts).indexOf(0)+1
  said-=dt
  if(hit>.8&&shake<.3){sound.bump(hit);shake=min(1,.4+hit*.2)}
  if(s.kerb&&!was.kerb&&was.speed>7){sound.bump(.6);shake=max(shake,.35)}
  if(s.turbo>was.turbo+.05){sound.boost();hud.shout('부스터!',.8)}
  if(s.missions.length>was.missions.length){sound.chime();hud.shout(s.missions.at(-1)===1?'미션 성공 · 40 km/h':'미션 성공 · 0.92G',1.3)}
  if(was.splits.length<4&&s.splits.length===4)hud.shout('마지막 구간!',1.2)
  if(now!==place){if(now<place&&said<=0&&timer>2){sound.chime();hud.shout(`추월! ${now}위`,1);said=1.5}place=now}
 }
 sample=locate(me())
 return {
  steers:true,place:'9.81파크 · RACE 981',landing,exit:landing,
  get left(){return result?.text??'RACE 981 탑승장 앞'},
  get racing(){return state==='racing'},
  get courseName(){return state==='ready'||state==='return'?`${spec().name} ${spec().grade} · 변경 C`:''},
  get action(){
   if(state==='ready')return locked()?'2코스 마스터 필요':'출발 E'
   if(state==='lights')return expert()?'신호 대기 E':''
   if(state==='racing')return me().boost>.3&&!me().turbo?'부스터 E':''
   return state==='return'?'다시 달리기 E':''
  },
  get status(){
   return `${spec().name} ${spec().kart} `+({ready:`${spec().grade} · ${licence(saved)}`,lights:'신호 대기',racing:me().turbo?'부스터!':`${min(5,me().splits.length+1)}구간`,return:'자동 회차 중'}[state]??'')
  },
  get goal(){
   if(state==='return')return result.text
   const best=saved.best?.[course]
   if(state!=='racing')return best?`최고 ${lapText(best)} · 우승 ${saved.wins??0}회`:`첫 기록에 도전 · 최고 ${spec().max} km/h`
   return `${place}위 · ${me().elapsed.toFixed(1)}초 · ${kmh(me().speed)} · ${me().g.toFixed(2)}G · ${Math.ceil(raceLength-me().distance)} m`
  },
  get help(){return state==='return'?'E 다시 달리기　C 코스 변경　':(state==='ready'?'1~4 코스　':state==='lights'&&expert()?'빨간불이 꺼지면 E　':'')+'A D 조향　Space 드리프트　S 제동　E 부스터　'},
  get active(){return state!=='idle'},
  get ready(){return state==='ready'},
  get first(){return first},
  get sample(){return sample},
  reset(){state='idle';for(const g of built.values())g.visible=false;lights.visible=sparks.mesh.visible=first=false;sparks.clear();hud.show(null)},
  board(){saved=load();sound.start();sparks.mesh.visible=true;select(course)},
  select(i){if(state==='ready'||state==='return')select((i??course+1)%courses)},
  start(){
   if(state==='return')select(course)
   if(state==='ready'){
    if(locked())return
    sound.start();state='lights';timer=0;delay=3.1+random()*1.5;hud.show(state)
   }else if(state==='lights'){
    if(!expert())return
    const wait=timer-delay;go(wait<0)
    if(wait>=0)rocket(wait)
   }else if(state==='racing'){
    if(!expert()&&reaction===null&&timer<=.4)rocket(timer)
    else if(me().boost>.3){const was=me();karts[0]=advance(was,0,{boost:true});events(was,0,0)}
   }
  },
  toggle(){first=!first},
  step(dt,position,keys={},pad={}){
   const on=(...names)=>names.some(k=>keys[k])
   time+=dt
   if(state==='lights'){
    const lit=n=>min(5,Math.floor(n/.5))
    if(lit(timer+dt)>lit(timer))sound.lamp()
    timer+=dt
    if(!expert()&&timer>=delay)go(false)
   }else if(state==='racing'||state==='return'){
    const was=me();timer+=dt
    let hit=0
    if(state==='racing'){
     steer=pad.steer||on('d','arrowright')-on('a','arrowleft')
     const drift=on(' ','shift')||pad.braking&&abs(steer)>.3,brake=on('s','arrowdown')||!!pad.braking&&!drift
     hit=raceStep(karts,dt,{steer,brake,drift},levels.indexOf(licence(saved)))
     me().braking=brake;events(was,hit,dt)
     if(me().distance>=raceLength)finish()
    }else{raceStep(karts,dt,{},0);steer=0}
    coast(dt)
   }
   const s=me(),ease=min(1,dt*7)
   slip+=(steer*(s.drift&&state==='racing'?.42:.09)-slip)*ease
   shake=max(0,shake-dt*2.6);side+=(s.offset-side)*min(1,dt*4)
   sample=locate(s,slip);dress(dt);spray(dt);sparks.step(dt)
   const {x,y,z}=sample,burn=s.turbo>0&&state==='racing'
   for(const f of flames){f.visible=burn;f.scale.setScalar(.8+random()*.5)}
   const lit=state==='lights'&&(timer<delay)?timer/.5-1:-1
   lights.visible=state==='ready'||state==='lights'||state==='racing'&&timer<4
   lights.lamps.forEach((m,i)=>m.material.color.set(lit>=i?0xff5a1c:0x2b2f33))
   position.set(x,y-.13,z)
   sound.update({speed:s.speed,slip:s.drift?min(1,s.speed/11):0,kerb:s.kerb&&state==='racing',turbo:burn,music:state==='racing'})
   if(state==='racing'||state==='lights')hud.update(dt,{course,run:s,rows:rows(),splits:saved.splits?.[course]&&[...saved.splits[course]],rush:max(0,min(.45,(s.speed-6)*.05))+(burn?.5:0)})
   else if(state==='return')hud.board({title:`RACE 981<br>${spec().name} ${spec().kart}`,rows:rows(),time:lapText(result.total),badge:result.badge,
    facts:[['최고 속도',kmh(s.maxSpeed)],['최대 횡가속도',s.maxG.toFixed(2)+'G'],['출발 반응',reaction===null?'—':reaction.toFixed(2)+'초'],['라이선스',licence(saved)],['우승',(saved.wins??0)+'회']]})
   if(state==='racing'&&drafting(s,karts)&&said<=0&&!s.turbo){hud.shout('슬립스트림',.7);said=4}
   return false
  },
  camera(cam){
   const s=me(),jolt=n=>(shake*.09+(s.turbo&&state==='racing'?.012:0)+(s.speed/16)**2*.006)*sin(time*n)
   let aim=64
   if(state==='ready'||state==='return'){
    const a=sample.road+(state==='ready'?.55:PI*.1)+sin(time*.3)*.5,d=state==='ready'?4.6:4.2
    cam.position.set(sample.x+d*cos(a),sample.y+1.35,sample.z+d*sin(a));cam.lookAt(sample.x,sample.y+.7,sample.z);aim=56
   }else{
    const burn=s.turbo?1:0,eye=first?sample:sample.pose(s.distance-4.5-burn*.7,side*.85),ahead=sample.pose(s.distance+(first?9:6),first?s.offset:side*.7)
    cam.position.set(eye.x+jolt(61),eye.y+(first?1.12:1.95)+jolt(47),eye.z+jolt(53));cam.lookAt(ahead.x,ahead.y+(first?.7:.3),ahead.z);cam.rotateZ(-slip*.1)
    aim=62+min(1,s.speed/12)*13+burn*15
   }
   fov+=(aim-fov)*.09;cam.fov=fov+(cam.aspect<1?14:0);cam.updateProjectionMatrix()
  }
 }
}
