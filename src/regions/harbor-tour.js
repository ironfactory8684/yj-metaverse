import {terraceShops,shopFacing,shopAt} from './shop-layout.js'
import {shopInterior} from './shop-interior.js'
import {portLocal,marketDoors,marketHeading,boarding,boardingZone} from './port-layout.js'
import * as T from 'three'
import {wolmi} from '../transport/wolmi.js'
import {voyageAt,duration} from '../transport/ferry-route.js'
import {fishMarket} from './fish-market.js'
import {seaLife} from '../ocean/ferry-effects.js'
import {street} from './harbor.js'
import {lowWater} from '../ocean/tide.js'

const clamp=T.MathUtils.clamp
const gates=marketDoors.map(([x,z])=>street(x,0,z))
const touristDoor=street(141.2,0,7.6)
const pier=street(boarding[0],0,boarding[1])
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const $=id=>document.getElementById(id)

export function harborTour({port,sea,cam,keys,reset,leave,visit}){
 const ship=port.userData.ship
 const root=document.createElement('div')
 root.id='harborTour';root.hidden=true
 root.innerHTML=`<div class="voyage"><strong></strong><div class="tripBar"><i></i></div><small></small></div>
 <button id="endTour">구읍뱃터 복귀</button>
 <div id="tourStick" role="group" aria-label="이동"><i></i></div>
 <div class="tourButtons"><button id="tourAction"></button><button id="tourView">시점 V</button><button id="tourSpeed">속도 ×1</button></div>`
 document.body.append(root)
 const action=$('tourAction'),speed=$('tourSpeed'),view=$('tourView'),stick=$('tourStick')
 const title=root.querySelector('strong'),hint=root.querySelector('small'),progress=root.querySelector('.tripBar i')
 const start=document.createElement('button')
 start.id='harborStart';start.hidden=true;$('hud').append(start)
 const destinations=[['ferry','월미도행 카페리',pier],['market','구읍뱃터 어시장 내부',gates[0]],['tourist','영종관광어시장 내부',touristDoor],...terraceShops.map(s=>[s.key,s.name,street(s.x,0,-8.6)]),['fair','달임빵 옆 플리마켓 광장',street(102,0,-10)]]
 for(const [key,label,pos] of destinations){
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>visit(pos,key==='market'?marketHeading:key==='tourist'?1.71:key==='ferry'?-.985:-1.435,true)
  $('locations').insertBefore(b,$('sunTour').nextSibling)
 }
 let kind='',state='',back=false,elapsed=0,rate=1,angle=0,pitch=0,shot=0,gate=0
 const halls={}
 let shop,hall,spin,fx,hold=null,drag=null,dx=0,dz=0
 const position=new T.Vector3(),aim=new T.Vector3()
 function release(){
  hold=drag=null;dx=dz=0
  stick.firstChild.style.transform=''
 }
 stick.onpointerdown=e=>{
  e.stopPropagation()
  hold=e.pointerId;stick.setPointerCapture(hold);stick.onpointermove(e)
 }
 stick.onpointermove=e=>{
  if(e.pointerId!==hold)return
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
  const scale=Math.max(Math.hypot(x,z),r.width*.34)
  dx=x/scale;dz=-z/scale
  stick.firstChild.style.transform='translate('+dx*30+'px,'+(-dz*30)+'px)'
 }
 stick.onlostpointercapture=()=>{dx=dz=0;hold=null}
 root.onpointerdown=e=>{
  if(e.target!==root)return
  drag=[e.clientX,e.clientY,e.pointerId];root.setPointerCapture(e.pointerId)
 }
 root.onpointermove=e=>{
  if(e.pointerId!==drag?.[2])return
  angle+=(drag[0]-e.clientX)*.006
  pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1,1)
  drag=[e.clientX,e.clientY,e.pointerId]
 }
 root.onlostpointercapture=e=>{if(e.pointerId===drag?.[2])drag=null}
 window.addEventListener('blur',release)
 function deck(){
  shot=0;angle=back?Math.PI:0;pitch=-.045
  position.set(2.8,2.11,back?15:-16)
 }
 function begin(){
  if(!kind||state||!$('atlas').hidden)return
  reset();release();shot=0
  $('hud').hidden=true;root.hidden=false
  port.visible=true
  if(kind==='shop'){
   hall=halls[shop.key]??=shopInterior(shop.key)
   state='shop';angle=0;pitch=-.13
   position.set(0,1.57,hall.depth-.65)
  }else if(kind==='market'||kind==='tourist'){
   hall=halls[kind]??=fishMarket(kind==='tourist')
   state='market';angle=0;pitch=-.09
   position.set(hall.tourist?0:gate?3.6:-3.6,1.59,8.6)
  }else{
   spin??=wolmi(port)
   port.userData.voyage=true
   state='board';back=false;elapsed=0;rate=1;deck()
  }
 }
 function exit(){
  if(!state)return
  port.userData.voyage=false
  port.userData.ramp.visible=true
  const dock=voyageAt(0)
  ship.position.copy(dock.p);ship.rotation.set(0,dock.yaw,0)
  sea.material.uniforms.thrust.value=0
  fx?.reset()
  const shopping=state==='shop'
  const out=shopping?street(shop.x,0,-8.6):state!=='market'?pier:hall.tourist?touristDoor:gates[gate]
  state=kind='';root.dataset.frame='';root.hidden=true;$('hud').hidden=false
  release();reset();leave(out,shopping?shopFacing:out===pier?undefined:out===touristDoor?1.71:marketHeading)
 }
 function act(){
  if(state==='shop')return exit()
  if(state==='market'){
   gate=position.x>0?1:0
   exit()
  }else if(state==='board'){
   state='sailing';elapsed=0;shot=1;angle=pitch=0
  }else if(state==='arrived'){
   if(back)return exit()
   state='shore';position.set(30,2.15,0);angle=Math.PI/2;pitch=-.04;shot=0
  }else if(state==='shore'){
   back=true;state='board';elapsed=0;deck()
  }
 }
 function switchView(){
  if(!['board','arrived','sailing'].includes(state))return
  shot=(shot+1)%3;angle=shot?0:back?Math.PI:0;pitch=0
 }
 function faster(){if(state==='sailing')rate=rate===1?3:rate===3?6:1}
 action.onclick=act;speed.onclick=faster;view.onclick=switchView
 $('endTour').onclick=exit;start.onclick=begin
 function input(k,b){
  if(!state){
   if(b&&k==='e'&&!start.hidden&&$('atlas').hidden&&!$('journal').open){begin();return true}
   return false
  }
  keys[k]=b
  if(b){
   if(k==='escape')exit()
   if(k==='e')act()
   if(k==='v')switchView()
   if(k==='f')faster()
  }
  return true
 }
 function nearby(p,walk,pan){
  kind=''
  if(state)return
  shop=pan===9?terraceShops[1]:!pan&&walk?shopAt(...portLocal(p.x,p.z)):null
  if(shop)kind='shop'
  else if(walk||pan){
   gate=distance(p,gates[0])<distance(p,gates[1])?0:1
   if(pan===5||pan===4||!pan&&walk&&boardingZone(p.x,p.z))kind='ferry'
   else if(pan===2||pan===6){gate=0;kind='market'}
   else if(pan===8||!pan&&walk&&distance(p,touristDoor)<5)kind='tourist'
   else if(!pan&&walk&&distance(p,gates[gate])<9)kind='market'
  }
  start.hidden=!kind
  const text=shop?shop.name+' 들어가기 E':kind==='tourist'?'영종관광어시장 입장 E':kind==='market'?'어시장 들어가기 E':'월미도행 카페리 탑승 E'
  if(start.textContent!==text)start.textContent=text
 }
 function move(dt){
  angle+=(Number(!!keys.arrowright)-Number(!!keys.arrowleft))*dt*1.9
  const x=dx+Number(!!keys.d)-Number(!!keys.a)
  const z=dz+Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown))
  const step=dt*(state==='shore'?5.6:3.4)/Math.max(1,Math.hypot(x,z))
  const vx=step*(x*Math.cos(angle)+z*Math.sin(angle)),vz=step*(x*Math.sin(angle)-z*Math.cos(angle))
  if(state==='market'||state==='shop')return hall.move(position,vx,vz)
  if(state==='shore'){
   position.x=clamp(position.x+vx,Math.abs(position.z)>6.9?53.2:26,71)
   const limit=position.x<53.2?6.9:58
   position.z=clamp(position.z+vz,-limit,limit)
  }else{
   // Clear passenger lane beside the coach.
   position.x=clamp(position.x+vx,.18,4.86)
   position.z=clamp(position.z+vz,-21.6,21.6)
  }
 }
 function look(base){
  aim.set(Math.sin(angle),Math.tan(pitch),-Math.cos(angle)).add(position)
  cam.position.copy(position)
  if(base){base.localToWorld(cam.position);base.localToWorld(aim)}
  cam.lookAt(aim)
 }
 function update(dt,time,level){
  const indoor=state==='market'||state==='shop',shore=state==='shore',underway=state==='sailing'
  if(underway){
   elapsed=Math.min(duration,elapsed+dt*rate)
   if(elapsed>=duration){state='arrived';shot=1;angle=pitch=0}
  }
  const deckView=!indoor&&!shore
  const fov=cam.aspect<1?86:68
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  if(!shot)move(dt)
  else angle+=(Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)))*dt*1.6
  if(indoor){
   hall.update(time,dt);look(null)
  }else{
   const {p,yaw,power,distance}=voyageAt(elapsed,back)
   port.userData.ramp.visible=distance===(back?1:0)
   ship.position.copy(p);ship.position.y=level-lowWater
   ship.rotation.set(.006*Math.sin(time*1.7)*power,yaw,.012*Math.sin(time*1.28)*power,'YXZ')
   spin(time,dt)
   const world=port.localToWorld(p.clone())
   const az=yaw+port.rotation.y,dir=back?-1:1
   sea.material.uniforms.wake.value.set(world.x,world.z,dir*Math.sin(az),dir*Math.cos(az))
   sea.material.uniforms.thrust.value=power
   effects(time,power,back)
   if(shore){
    cam.position.copy(position).add(p)
    aim.set(Math.sin(angle),Math.tan(pitch),-Math.cos(angle)).add(cam.position)
    port.localToWorld(cam.position);port.localToWorld(aim);cam.lookAt(aim)
   }else if(!shot)look(ship)
   else{
    const s=back?-1:1,r=cam.aspect<1?65:43
    const a=angle+.64
    const eye=shot===1?new T.Vector3(Math.sin(a)*r,clamp(16+pitch*r,3,53),Math.cos(a)*r*s):new T.Vector3(0,11.7,-3*s)
    const target=shot===1?new T.Vector3(0,3.5,0):new T.Vector3(Math.sin(angle)*70,7+pitch*60,-Math.cos(angle)*70*s)
    cam.position.copy(ship.localToWorld(eye));cam.lookAt(ship.localToWorld(target))
   }
   progress.style.width=(distance*100)+'%'
  }
  const dest=back?'구읍뱃터':'월미도'
  const tag=[state,back,shot,rate,Math.ceil((duration-elapsed)/rate)].join('/')
  if(root.dataset.frame===tag)return indoor?hall.scene:null
  root.dataset.frame=tag
  $('endTour').textContent=state==='shop'?'매장 나가기':'구읍뱃터 복귀'
  title.textContent=state==='shop'?shop.name+' · 매장':indoor?(hall.tourist?'영종관광어시장 · 1층':'구읍뱃터 어시장 · 1층'):shore?'월미도 선착장':state==='arrived'?dest+' 도착':state==='board'?dest+'행 · 세종1호':dest+'행 · '+Math.ceil((duration-elapsed)/rate)+'초 남음'
  hint.textContent=shot?'드래그로 둘러보기 · V 시점 변경':matchMedia('(pointer:coarse)').matches?'조이스틱 이동 · 드래그 회전':'WASD 이동 · 드래그 또는 ← → 회전'
  action.hidden=state==='sailing'
  action.textContent=state==='shop'?'매장 나가기 E':indoor?'시장 나가기 E':shore?'귀항편 탑승 E':state==='board'?dest+' 출항 E':dest+' 하선 E'
  speed.hidden=state!=='sailing';speed.textContent='배속 ×'+rate+' F'
  view.hidden=!deckView;view.textContent=['선외 시점 V','조타실 시점 V','갑판 걷기 V'][shot]
  stick.hidden=!!shot
  progress.parentElement.hidden=!deckView
  return indoor?hall.scene:null
 }
 function effects(time,power=0,reverse=false){
  fx??=seaLife(ship)
  fx.update(time,power,reverse)
 }
 return {get active(){return !!state},input,nearby,update,effects}
}
