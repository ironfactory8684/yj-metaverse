import {alignVehicle} from '../player/steering.js'
import {syncDeer} from '../regions/water-deer.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {avatar} from '../player/avatar.js'
import {stranger} from '../player/people.js'
import {phrases,phraseTime,title} from './social.js'
import {rideAt} from '../player/walking.js'
import {bikeMotion,duration} from '../transport/timetable.js'

// A rounded text sprite that redraws only when its words change.
function label(background,color){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=64
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
 sprite.scale.set(1.45,.36,1)
 let shown
 return {sprite,write(text){
  if(text===shown)return
  shown=text
  ctx.clearRect(0,0,256,64)
  ctx.fillStyle=background;ctx.beginPath();ctx.roundRect(0,0,256,64,32);ctx.fill()
  ctx.fillStyle=color;ctx.font='bold 32px sans-serif';ctx.textAlign='center'
  ctx.fillText(text,128,44,232);map.needsUpdate=true
 },dispose(){sprite.removeFromParent();sprite.material.dispose();map.dispose()}}
}
const speech=()=>{const s=label('#fff4d6','#17263a');s.sprite.visible=false;return s}
function visitor(id){
 const group=new T.Group(),animate=avatar(group,stranger(id,[11,0,1].includes(new Date().getMonth()))),position=new T.Vector3()
 const name=label('#10283be0','hsl('+id*137+' 85% 76%)'),bubble=speech(),tag=name.sprite
 group.add(tag,bubble.sprite)
 return {group,animate,position,tag,name,bubble,dispose(){
  group.removeFromParent();animate.dispose?.();name.dispose();bubble.dispose()
 }}
}
function speak(bubble,say,time,anchor){
 bubble.sprite.visible=!!phrases[say?.i]&&time-say.at<phraseTime
 if(!bubble.sprite.visible)return
 bubble.write(phrases[say.i])
 bubble.sprite.scale.copy(anchor.scale)
 bubble.sprite.position.copy(anchor.position);bubble.sprite.position.y+=anchor.scale.y*1.2
}

export function connect(state,onTicket,onLost,makeCar,onCar){
 const badge=document.getElementById('online'),people=new Map()
 let assigned=null,fleet={},motions={},targetBike=null,socket,retry,carTemplate,pending=false,offset=0,peers=[],ready=false
 let matches=[],myId,roster=[],myName='',mySay=null
 const mine=speech(),myAnchor={position:new T.Vector3(),scale:new T.Vector3(1.45,.36,1)}
 const now=()=>Date.now()+offset
 function send(data){
  if(socket?.readyState===1)socket.send(JSON.stringify(data))
 }
 function publish(){send({type:'position',...state()})}
 function open(){
  const host=location.port==='8091'?location.hostname+':8092':location.host
  const ws=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+host+'/api/live')
  ws.onopen=()=>{
   if(myName)send({type:'name',name:myName})
   publish()
   if(assigned&&state().mode==='ride')send({type:'resume',...assigned,distance:state().rideDistance})
  }
  let deerOffset=-Infinity
  const deerClock=()=>performance.now()+deerOffset
  ws.onmessage=e=>{
   if(ws!==socket)return
   const m=JSON.parse(e.data)
   if(m.type==='carDenied'||m.type==='carMoving'){onCar(null,m.type);return}
   if(m.type==='arrived'){assigned=null;onTicket(null,true);return}
   if(m.type==='ticket'){assigned=m.ticket;return onTicket(m.ticket)}
   if(m.type!=='state')return
   const sample=m.now-performance.now()
   deerOffset=Math.abs(sample-deerOffset)>3000?sample:Math.max(sample,deerOffset)
   syncDeer(m.deer,deerClock)
   const delta=m.now-Date.now()
   if(!ready||Math.abs(delta-offset)>1000)offset=delta
   matches=m.matches??[];myId=m.id
   if(m.roster)roster=m.roster
   ready=true;peers=m.peers;fleet=m.fleet??{};motions=m.motions??{}
   onCar(m.carSeat)
   if(pending){pending=false;publish();send({type:'queue',target:targetBike})}
   const label='● 접속 '+m.count+'명 · 나 '+(myName||'#'+m.id)
   if(badge.textContent!==label)badge.textContent=label
  }
  ws.onclose=()=>{
   if(ws!==socket)return
   syncDeer(null)
   onCar(null);pending=false;ready=false;peers=[];roster=[];fleet={};motions={};badge.textContent='오프라인 · 재연결 중'
   if(state().mode!=='ride')onLost()
   retry=setTimeout(open,1500)
  }
 }
 open();setInterval(publish,100)
 addEventListener('pagehide',()=>{clearTimeout(retry);socket.close();socket=null;ready=false;if(state().mode!=='ride')onLost()})
 addEventListener('pageshow',e=>{if(e.persisted)open()})
 function draw(scene,dt){
  const self=state(),seen=new Set(),time=now()
  for(const p of peers){
   if(p.room!==self.room||p.carSeat||p.id===self.driver)continue
   const elapsed=time-p.ticket?.depart
   const riding=elapsed>=0&&elapsed<duration
   const target=riding?{...rideAt(bikeMotion(p.ticket.depart,time,motions).distance),y:0}:p
   if(Math.hypot(self.x-target.x,self.z-target.z)>110)continue
   seen.add(p.id)
   let v=people.get(p.id)
   if(!v){
    v=visitor(p.id);people.set(p.id,v);scene.add(v.group)
    v.position.copy(target);v.yaw=target.yaw
   }
   if(v.group.parent!==scene)scene.add(v.group)
   const k=riding?1:1-Math.exp(-14*dt)
   v.position.lerp(target,k)
   const diff=target.yaw-v.yaw
   v.yaw+=Math.atan2(Math.sin(diff),Math.cos(diff))*k
   const seatIndex=p.ticket?.seat??0
   const pos=v.position.clone()
   if(!riding&&!p.sitting&&p.mode==='walk'&&Math.hypot(self.x-pos.x,self.z-pos.z)<.85){
    if(self.room.startsWith('bus-')){
     pos.z=self.z+(self.z<0?1.24:-1.24)
     pos.x=p.id%2?.21:-.21
    }else{
     const side=p.id%2?1.2:-1.2
     pos.x-=side*Math.sin(self.yaw);pos.z+=side*Math.cos(self.yaw)
    }
   }
   const driving=p.mode==='car'&&!riding
   if(driving&&!v.car){
    carTemplate??=makeCar().removeFromParent()
    v.car=carTemplate.clone();v.group.add(v.car)
   }
   if(v.car){
    v.car.visible=driving;v.car.position.copy(pos);alignVehicle(v.car,v.yaw)
   }
   v.animate(pos,v.yaw,Math.abs(p.speed),riding?'ride':'walk',dt,!driving,{seatIndex,kick:kickPhase(matches,p.id,time),gesture:p.gesture,phase:p.phase,resting:p.sitting,seat:p.sitting?1:0})
   v.tag.position.copy(pos);v.tag.position.y+=riding?3.1:p.sitting?1.65:2.15
   v.tag.visible=true
   if(self.room.startsWith('bus-')){
    v.tag.scale.set(.56,.14,1)
    v.tag.visible=pos.distanceTo(self)>1.65
    v.tag.position.y=p.sitting?1.52:1.92
   }else if(riding){
    const f=seatIndex>=2?-.66:.66,s=seatIndex%2?-.42:.42
    v.tag.position.x+=f*Math.cos(v.yaw)+s*Math.sin(v.yaw)
    v.tag.position.z+=f*Math.sin(v.yaw)-s*Math.cos(v.yaw)
    v.tag.scale.set(.76,.19,1)
   }else v.tag.scale.set(1.45,.36,1)
   v.name.write(title(p))
   speak(v.bubble,p.say,time,v.tag)
  }
  if(mine.sprite.parent!==scene)scene.add(mine.sprite)
  myAnchor.position.set(self.x,self.y+(self.sitting?1.3:1.85),self.z)
  speak(mine,mySay,time,myAnchor)
  for(const [id,v] of people)if(!seen.has(id)){v.dispose();people.delete(id)}
 }
 return {now,draw,
  roster:()=>roster,
  setName(name){myName=name;send({type:'name',name})},
  say(i){
   if(!ready||now()-(mySay?.at||0)<1700)return false
   mySay={i,at:now()};send({type:'say',i});return true
  },
  joinCar(driver,seat){publish();send({type:'joinCar',driver,seat})},
  leaveCar(){send({type:'leaveCar'})},
  riders:driver=>peers.filter(p=>p.carSeat&&p.carSeat.driver===driver),
  cars:()=>peers.filter(p=>p.room==='world'&&p.mode==='car'),seatConflict:p=>peers.some(v=>v.room===state().room&&v.sitting&&v.id<myId&&Math.hypot(p.x-v.x,p.z-v.z)<.42),passengers:room=>1+peers.filter(p=>p.room===room).length,matches:()=>matches,occupied:p=>peers.some(v=>v.sitting&&v.room===state().room&&Math.hypot(p.x-v.x,p.z-v.z)<.45),myId:()=>myId,kick(pitch,kind){
  if(!ready)return false
  publish();send({type:'kick',pitch,kind});return true
 },motions:()=>motions,fleet:()=>fleet,queue(target){targetBike=target;if(!ready){pending=socket?.readyState<=1;return pending}publish();send({type:'queue',target:targetBike});return true},
 cancel(){assigned=null;pending=false;send({type:'cancel'})}}
}

export function kickPhase(matches,id,now){
 const e=matches.find(e=>e&&e.id===id&&now-e.at<490)
 return e?Math.sin(Math.PI*Math.max(0,now-e.at)/490):0
}
