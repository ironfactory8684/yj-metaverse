import * as T from 'three'
import {createTrees} from '../nature/trees.js'
import {avatar} from '../player/avatar.js'
import {board,fittings} from '../regions/quay-kit.js'
import {route} from './ferry-route.js'

export function wolmi(parent){
 const group=new T.Group()
 parent.add(group);group.position.copy(route.getPointAt(1))
 const {add,round,finish}=fittings(group)
 const white=0xe9e4d7,blue=0x175773,steel=0x365162
 // Pier, shore, tiled promenade and a sign facing arriving passengers.
 add(40,-1.26,0,32,3.53,16,0x7f8281)
 add(100,-1.38,0,100,3.76,270,0xaaa59a)
 for(let i=-30;i<=30;i++){
  const z=i*3
  add(62,.505,z,24,.022,2.96,i%3?0xb2a598:0xc5b8a8)
  if(Math.abs(z)<9)continue
  add(50,1.05,z,.09,1.13,.09,steel)
  for(const y of [.79,1.13,1.57])add(50,y,z,.07,.065,3.03,steel)
  if(i%4===0){
   add(52,2.73,z,.12,4.46,.12,steel)
   add(52,5,z,.56,.63,.56,white,0,0,round)
   add(58,.85,z,1.09,.8,3.5,0x866245)
   add(58,1.43,z,1.4,.9,3.65,0x476438,0,0,round)
  }
 }
 for(const d of [-1,1]){
  for(let i=0;i<12;i++){
   add(25+i*2.15,1,d*7.55,.12,1.18,.12,steel)
   add(26+i*2.15,.63,d*7.12,2,.21,.48,i%2?0xe1b543:0x323941)
  }
  for(const y of [.94,1.52])add(37,y,d*7.55,26,.08,.08,steel)
  add(46,2.83,d*5.4,.45,4.75,.45,blue)
 }
 add(46,5.08,0,.91,2.16,11.7,blue)
 board(group,'월미도 선착장',45.52,5.12,0,11.6,2.08,-Math.PI/2)
 board(group,'영종도행  ·  구읍뱃터',46.48,5.12,0,11.6,2.08,Math.PI/2)
 // Grooved concrete, yellow edge markings, steel cleats and mooring ropes.
 for(let j=-14;j<=14;j++)add(37,.517,j*.5,25,.017,.018,0x777570)
 for(let x=25;x<=50;x+=2.5)add(x,.52,0,.02,.012,13.7,0x625e57)
 for(const d of [-1,1]){
  add(37,.532,5.91*d,25,.018,.12,0xf1bd27)
  for(let i=0;i<5;i++){
   const x=27+i*5
   add(x,.74,6.69*d,.32,.45,.32,steel)
   add(x,.98,6.69*d,.71,.17,.34,steel)
  }
 }
 for(let i=0;i<17;i++){
  const z=(i-8)*6.7
  add(62,.54,z,.21,.025,6.65,0xd4af69)
  add(69,.53,z,.09,.025,6.65,0x937d68)
  for(let j=0;j<8;j++)add(65.5,.53,z+j*.82-3.26,24,.018,.02,0x888478)
 }
 const trees=[]
 for(let j=-5;j<=5;j++){
  if(j===0)continue
  const z=j*10.5
  trees.push({x:55,y:.48,z,h:5+Math.sin(j),seed:(j+6)*.081,kind:'street'})
  add(55,.57,z,1.58,.22,1.58,0x695b49)
  add(73,2.48,z,.09,4,.09,steel)
  add(73,4.54,z,1.22,.16,.55,blue)
  for(const d of [-1,1]){
   add(72.5,1.03,z+d*1.4,1.35,1.07,2.1,0x865b3b)
   add(72.5,1.74,z+d*1.4,1.56,.88,2.25,0x3a612f,0,0,round)
  }
 }
 createTrees()(group,trees,0)
 const walkers=[-1,1,2,3].map((n,i)=>({person:avatar(group,i+1),x:59.5+i*2.75,phase:n*13+19}))
 const names=['바다횟집','월미 오락실','조개구이','해변 카페','월미 관광안내','왕새우튀김','바다 분식','파도 상점']
 names.forEach((name,i)=>{
  const z=(i-3.5)*14,h=7+3*(i%3)
  add(85,h/2,z,17,h,13.8,i%2?white:0xbdab96)
  for(let j=0;j<h-2;j+=3){
   add(76.42,2+j,z,.16,2.27,12.9,0x33596d)
   for(let k=-6;k<=6;k+=2)add(76.3,2+j,z+k,.18,2.34,.1,white)
  }
  add(76.13,4,z,.29,1.79,13.62,steel)
  for(let j=-5;j<=5;j+=2){
   add(76.12,1.23,z+j,.17,1.26,1.73,i%3===1?0xc3aa72:0x765344)
   add(76.07,2.7,z+j,.09,.12,1.87,white)
  }
  add(83,h+.21,z,14.31,.42,14.12,steel)
  add(82,h+1.22,z,5.12,1.91,4.82,white)
  board(group,name,75.95,4,z,13.5,1.64,-Math.PI/2,['#962d28','#17547a','#193534'][i%3])
  for(let j=-6;j<=6;j++)add(75.4,3.05,z+j,2.1,.21,1,j%2?white:0xc04437)
 })
 // Rotating wheel with pendulous passenger cabins.
 const pivot=new T.Group()
 group.add(pivot);pivot.position.set(78,28,82);pivot.rotation.y=-1.05
 const wheel=new T.Group();pivot.add(wheel)
 const hoops=new T.MeshStandardMaterial({color:white})
 for(const r of [20.8,22]){
  wheel.add(new T.Mesh(new T.TorusGeometry(r,.22,7,80),hoops))
 }
 const cars=[]
 for(let i=0;i<20;i++){
  const a=Math.PI*i/10
  const spoke=new T.Mesh(new T.BoxGeometry(22,.13,.16),hoops)
  spoke.position.set(Math.cos(a)*11,Math.sin(a)*11,0);spoke.rotation.z=a;wheel.add(spoke)
  const cabin=new T.Mesh(new T.BoxGeometry(2.56,2.24,2.75),new T.MeshStandardMaterial({color:[0xdd493b,0xf0af30,0x288893][i%3]}))
  cabin.position.copy(spoke.position).multiplyScalar(2)
  const panes=new T.Mesh(new T.BoxGeometry(2.6,1,2.8),new T.MeshStandardMaterial({color:0x284557}))
  panes.position.y=.22;cabin.add(panes);wheel.add(cabin);cars.push(cabin)
 }
 for(const d of [-1,1]){
  const leg=new T.Mesh(new T.BoxGeometry(.85,29,1),hoops)
  leg.position.set(4*d,-13.5,0);leg.rotation.z=.29*d;pivot.add(leg)
 }
 finish()
 return (time,dt)=>{
  for(const {person,x,phase} of walkers){
   const d=(phase+time*1.05)%114
   person(new T.Vector3(x,.54,d<57?d-28.5:85.5-d),d<57?Math.PI/2:-Math.PI/2,1,'walk',dt,true)
  }
  wheel.rotation.z=time*.056
  for(const c of cars)c.rotation.z=-wheel.rotation.z
 }
}
