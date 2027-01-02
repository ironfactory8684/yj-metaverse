import * as T from 'three'
import {coach} from './transport/buses.js'
import {avatar} from './player/avatar.js'

const scene=new T.Scene(), camera=new T.PerspectiveCamera(52,9/16,.05,180)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(1080,1920)
scene.background=new T.Color(0x96d8ff)
scene.fog=new T.FogExp2(0xc4e6fc,.017)
const sun=new T.DirectionalLight(0xffeed5,2)
sun.position.set(6,10,-6)
scene.add(sun,new T.HemisphereLight(0xf3faff,0xffebde,1.85))
const cube=new T.BoxGeometry()
function box(x,y,z,w,h,d,color,parent=scene,shape=cube){
 const mesh=new T.Mesh(shape,new T.MeshStandardMaterial({color}))
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
 return mesh
}
box(0,-.14,15,100,.2,210,0x515865)
for(const x of [2,-10]){
 const s=x>0?1:-1
 box(x+s*7,0,15,14,.27,210,0xc2bab2)
 box(x,.045,15,.23,.21,170,0xe9e4d9)
 box(x-s*.35,0,15,.1,.012,170,0xfab831)
 box(x+s*.58,.14,15,.32,.02,170,0xe4b04c)
 for(let i=-11;i<12;i++){
  const z=i*7
  box(x+s*4,2,z,.28,4,.28,0x835038)
  box(x+s*4,4,z,1.8,2.35,1.8,i%2?0x518858:0x7ca453,scene,new T.DodecahedronGeometry())
  box(-2,0,z,.13,.02,3,0xffffff)
  if(i%2)continue
  const height=18+Math.cos(i*4)*8
  box(x+s*13,height/2,z,8,height,12,0xf4eee1)
  for(let j=2;j<height;j+=2.6)
   for(let k=-4;k<=4;k+=4)box(x+s*8.99,j,z+k,.1,1.55,3,0x538099)
 }
}
for(const z of [-2,2])box(4.5,1.6,z,.15,3,.15,0x153956)
box(3.7,3.13,0,2,.2,4.7,0x087c93)
box(4.45,1.55,0,.08,2.8,4,0xa5c9d1)
box(4,.64,0,.65,.11,3,0xba7342)
for(const z of [-1,1])box(4,.37,z,.1,.55,.5,0x233d52)
const actor=avatar(scene,0)
const routes=['202','203','205']
const fleet=routes.map(number=>{
 const bus=coach(number)
 scene.add(bus)
 box(0,.004,0,2.88,.01,10.8,0x303945,bus)
 return bus
})
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const ink='#0b2035',gold='#ffdc48',white='#fff'
function card(x,y,w,h,color,r=32){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function line(str,y,size,color=white,x=515,stroke=true){
 c.font='900 '+size+'px "Apple SD Gothic Neo",sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 if(stroke){c.lineWidth=13;c.strokeStyle=ink;c.strokeText(str,x,y)}
 c.fillStyle=color;c.fillText(str,x,y)
}
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
let last=0
const params=new URLSearchParams(location.search)
const long=params.get('duration')==='30'
function render(sec,cover=false){
 const t=cover?6.5:sec*(long?1:2)
 const dt=Math.min(.1,Math.max(0,t-last))
 last=t
 // Brake over the last second, then turn to watch the buses leave.
 const z=t<13?(t-13.5)*4.3:-2.15*Math.max(0,14-t)**2
 const turn=ease(t,13.3,14.7)-.55*ease(t,16,17)
 actor(new T.Vector3(3.12,.14,z),Math.PI/2+2.42*turn,4.3*(1-ease(t,13,14)),'walk',dt,true,{nod:ease(t,19,20)})
 fleet.forEach((bus,i)=>bus.position.z=6*(7-t)+14*i)
 function shot(x,y,b,a,h,d){
  camera.position.set(x,y,b);camera.lookAt(a,h,d)
 }
 if(t<3)shot(3.65,1.55,z-3.7,2.87,1.12,z)
 else if(t<5.5)shot(.3,1.28,z+2.35,3.12,1.08,z)
 else if(t<10)shot(6,14,-18-4*(t-6.5),0,1,14-6*(t-6.5))
 else if(t<14)shot(3.55,2.35,z-4.6,2.1,1.3,z+1)
 else if(t<17)shot(3.45,1.88,3.9,2.65,1.35,-.4)
 else shot(-1.2+1.2*ease(t,17,23),1.6,-1.55,3,1.23,0)
 renderer.render(scene,camera)
 c.drawImage(renderer.domElement,0,0)
 if(t>=23)card(0,0,1080,1920,'#06172bbd',0)
 card(300,233,430,72,ink)
 line('영종탐방   /   주민 특징',272,39,gold,515,false)
 if(cover){
  line('전력 질주했는데',379,86)
  line('3대를 다 놓침',498,111,gold)
  counts()
 }else if(t<3){
  line('버스 3대 중에',396,95)
  line('하나는 타겠지?',516,105,gold)
 }else if(t<5.5){
  line('잠깐만요!!',425,115,gold)
 }else if(t<10){
  line(t<7?'202번…':t<9.3?'203번도…':'설마…',416,96,gold)
  counts()
 }else if(t<14){
  line(t<11.8?'205번은 제발…':'아… 저것도…',420,96,gold)
 }else if(t<17){
  line('세 대 다 놓쳤다',410,98)
  line('다음 버스는…?',535,91,gold)
 }else if(t<23){
  card(92,348,848,330,ink)
  line('하늘도시   •   다음 버스',422,54,white,515,false)
  line(t<18?'···':'18분 후',571,134,gold,515,false)
  if(t>=19.4)line(t<21?'그렇게 뛰었는데…':'왜 뛰었지 ㅋㅋ',1320,92)
 }else{
  line('영종역 가는 길에',478,88,gold)
  ;['다음 버스 기다리기','택시 부르기','공유자전거 타기'].forEach((v,i)=>{
   const y=624+i*167
   card(92,y,846,139,Math.floor((t-23)*1.3)===i?'#fff1ae':white)
   card(123,y+23,93,93,gold,47)
   line('✓',y+74,55,ink,170,false)
   c.save();c.translate(252,y+76);c.font='900 60px "Apple SD Gothic Neo"';c.textAlign='left';c.fillStyle=ink;c.fillText(v,0,0,653);c.restore()
  })
  line('“이것까지 해봤다!”',1240,86,gold)
  line('여러분의 경험을 댓글로 남겨주세요',1360,51)
 }
}
window.take=(t,cover)=>{render(t,cover);return canvas.toDataURL('image/jpeg',.96).split(',')[1]}
if(!params.has('capture')){
 let start=performance.now()
 canvas.onclick=()=>start=performance.now()
 function play(now){render(((now-start)/1000)%(long?30:15));requestAnimationFrame(play)}
 requestAnimationFrame(play)
}
function counts(){
 fleet.forEach((bus,i)=>{
  const p=new T.Vector3(2.7,2,bus.position.z-3).project(camera)
  const x=(1+p.x)*540,y=(1-p.y)*960
  card(x-85,y-43,170,86,gold,24)
  line(routes[i],y+4,59,ink,x,false)
 })
}
