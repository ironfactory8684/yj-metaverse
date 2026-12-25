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
box(0,-.14,15,100,.2,170,0x515865)
for(const x of [2,-10]){
 const s=x>0?1:-1
 box(x+s*7,0,15,14,.27,170,0xc2bab2)
 box(x,.045,15,.23,.21,170,0xe9e4d9)
 box(x-s*.35,0,15,.1,.012,170,0xfab831)
 box(x+s*.58,.14,15,.32,.02,170,0xe4b04c)
 for(let i=-3;i<12;i++){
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
const doors=[]
const fleet=[0,1,2].map(()=>{
 const bus=coach('203')
 scene.add(bus)
 box(0,.004,0,2.88,.01,10.8,0x303945,bus)
 for(const z of [-4.37,-.55]){
  box(1.33,1.54,z,.04,2.37,1.47,0x06131f,bus)
  for(let i=0;i<3;i++)box(1.36,.45+i*.16,z,.02,.045,1.3,0xffbd30,bus)
  for(const s of [-1,1]){
   const panel=new T.Group()
   bus.add(panel)
   box(0,0,0,.06,2.26,.67,0xcee3ee,panel)
   box(.04,.2,0,.02,1.7,.55,0x27455c,panel)
   doors.push({panel,z,s})
  }
 }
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
function render(t,cover=false){
 const recoil=ease(t,9,9.28)-ease(t,9.35,10)
 actor(new T.Vector3(3.05+.18*recoil,.14,0),3.14-.65*Math.sin(t*2)*ease(t,9,10),0,'walk',Math.max(0,Math.min(.05,t-last)),true)
 last=t
 fleet.forEach((bus,i)=>bus.position.z=4.37+12*i+32*Math.pow(Math.max(0,1-(t-5)/3.9),2))
 for(const {panel,z,s} of doors)panel.position.set(1.4,1.54,z+s*(.35+.64*ease(t,9,9.55)))
 function shot(x,y,z,a,b,d){
  camera.position.set(x,y,z);camera.lookAt(a,b,d)
 }
 if(t<5)shot(-.95+.18*t,1.63,-1.38,3,1.25,0)
 else if(t<9||t>=12)shot(6,14,-16+2*ease(t,5,9),0,1,14)
 else shot(3.88,2.3,-4.9+.32*(t-9),2.35,1.4,0)
 renderer.render(scene,camera)
 c.drawImage(renderer.domElement,0,0)
 if(t>=12)c.fillStyle='#06172bbd',c.fillRect(0,0,1080,1920)
 card(300,233,430,72,ink)
 line('영종탐방   /   주민 특징',272,39,gold,515,false)
 if(cover){
  line('영종도 버스',376,94)
  line('한꺼번에 3대?',505,126,gold)
  counts(9)
 }else if(t<2){
  line('영종도에서 버스',403,93)
  line('기다려본 사람?',519,103,gold)
  c.save();c.translate(223,829);card(-91,-91,182,182,ink,91);card(-81,-81,162,162,white,81)
  for(const [speed,len] of [[14,67],[1.17,43]]){
   c.save();c.rotate(t*speed);card(-6,-len,12,len+7,ink,6);c.restore()
  }
  c.restore()
 }else if(t<5){
  card(92,348,848,330,ink)
  line('하늘도시   •   도착 예정',420,51,white,515,false)
  line('203번',575,103,gold,318,false)
  line(t<3||t>=4?'18분':'17분',575,119,t>=4?'#ff765a':'#68ffbf',718,false)
  line('시간은 왜 늘어나죠',1340,85)
 }else if(t<9){line('기다릴 땐 안 오다가',420,87); counts(t)}
 else if(t<12){
  line('한꺼번에 3대 ㅋㅋ',417,95,gold)
  if(t>9.35)line('?!',698,94,white,310)
 }else{
  line('당신은?',478,120,gold)
  ;['첫 차 탄다','자리 있는 뒤차','같은 노선이면 아무거나','역시 자차'].forEach((v,i)=>{
   const y=624+i*167
   card(92,y,846,139,white)
   card(123,y+23,93,93,gold,47)
   line(i+1,y+74,55,ink,170,false)
   c.save();c.translate(252,y+76);c.font='900 60px "Apple SD Gothic Neo"';c.textAlign='left';c.fillStyle=ink;c.fillText(v,0,0,653);c.restore()
  })
  line('댓글로 번호만 남겨주세요',1400,58)
 }
}
window.take=(t,cover)=>{render(t,cover);return canvas.toDataURL('image/jpeg',.96).split(',')[1]}
if(!location.search){
 let start=performance.now()
 canvas.onclick=()=>start=performance.now()
 function play(now){render(((now-start)/1000)%15);requestAnimationFrame(play)}
 requestAnimationFrame(play)
}
function counts(t){
 fleet.forEach((bus,i)=>{
  if(t<6.75+i*.62)return
  const p=new T.Vector3(-2.2,2,bus.position.z-3).project(camera)
  const x=(1+p.x)*540,y=(1-p.y)*960
  card(x-49,y-49,98,98,gold,49)
  line(i+1,y+5,64,ink,x,false)
 })
}
