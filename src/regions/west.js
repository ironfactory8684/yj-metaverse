import {storefront} from '../environment/coast-detail.js'
import {floatingParts,gangway} from '../ocean/floating.js'
import {sammok,sammokViews} from './sammok.js'
import {eulwangDetails} from './tidal-beaches.js'
import {foreshore,facilities,wangsanViews,masianViews} from './beaches.js'
import * as T from '../../node_modules/three/build/three.module.js'

import {marinaBuildings,marinaViews} from './marina.js'
const marina=[null,...marinaViews,[-12579,1.8,3491,-2.23,0,'왕산마리나길'],[-12505,5,3566,.84,-.12,'계류장'],[-12439,2,3655,-2.26,-.04,'잔교'],[-12610,70,3650,.03,-.34,'왕산마리나항']]
const beach=[null,[-11293,1.78,4822,-1.34,-.065,'을왕리 · 파라솔 해변'],[-11241,1.8,4766,-1.57,.13,'을왕리 · 해변 입구'],[-11455,90,4890,-.43,-.47,'을왕리해수욕장'],[-11259,2,4752,-.37,.12,'을왕리 · 해변 거리']]
export function westCoast(scene){
 let seed=134
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 let group=new T.Group()
 const parts=new Map(),o=new T.Object3D()
 scene.add(group)
 const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,12),round=new T.SphereGeometry(1,12,8)
 const white=0xf5f3e9,blue=0x184372,metal=0x74858c,wood=0x996744
 function put(x,y,z,w,h,d,c,a=0,g=cube,roll=0){
  o.position.set(x,y,z);o.rotation.set(0,-a,roll,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
  if(!parts.has(g))parts.set(g,[])
  parts.get(g).push([o.matrix.clone(),new T.Color(c)])
 }
 // u follows the pontoons out from the quay, v runs along its edge.
 const a=.85
 function dock(u,y,v,w,h,d,c,b=0,g,roll){
  put(-12485+.66*u-.751*v,y,3607+.751*u+.66*v,w,h,d,c,a+b,g,roll)
 }
 dock(-27,-1.15,-24,59,2.13,48,0x918e86)
 dock(1,-.95,-24,2,1.66,55,metal)
 const pontoons=floatingParts(group,cube)
 function afloat(u,y,v,w,h,d,c,b=0,g,roll){
  pontoons.put(-12485+.66*u-.751*v,y,3607+.751*u+.66*v,w,h,d,c,a+b,g,roll)
 }
 for(let v=-48;v<=0;v+=16){
  const x=-12485-.751*v,z=3607+.66*v
  gangway(group,x+.66*2,-.1,z+.751*2,x+.66*6.2,-.75,z+.751*6.2,2.05,metal)
  afloat(45,-1.13,v,78,.64,2.2,metal)
  afloat(45,-.76,v,78,.14,2.1,0xba956c)
  for(let u=8;u<=82;u+=6){
   dock(u,.12,v,.35,4,.35,0x363a40)
   dock(u,1.83,v,.37,.65,.37,[0x274e8e,0xc63141,0xb28d22,0x295499][(v+48)/16])
   dock(u,2.44,v,.23,.35,.23,white,0,cone)
   dock(u,2.17,v,.38,.28,.38,white)
   if((u+v)%7===0)continue
   const l=9+Math.cos(u+v),m=12+Math.sin(u)*2
   const boat=(x,y,w,h,d,c,g,roll)=>afloat(u,-1.52+y,v+6+x,w,h,d,c,Math.PI/2,g,roll)
   boat(0,.22,l/2,1,1.69,white,round)
   boat(0,.54,l/2+.06,.35,1.72,blue,round)
   boat(0,.93,l*.69,.43,2.63,white)
   boat(-.4,1.38,3.9,.6,2.22,0x30495a)
   boat(-.4,1.73,4.2,.15,2.4,white)
   if(u%5){
    boat(.6,m/2+1,.12,m,.12,white)
    boat(-1.4,2.5,4,.25,.26,blue)
    boat(.6,m*.67, .09,.1,2.5,metal)
    for(const s of [-1,1])boat(.6+s*1.81,m/2+1,.042,Math.hypot(m,3.62),.042,metal,cube,s*Math.atan(3.62/m))
   }
  }
 }
 pontoons.finish()
 // The land mesh ends at the first column. Extend wet sand down to sea level.
 const shore=[[-11483,4604,-11322],[-11443,4619,-11285],[-11391,4661,-11249],[-11349,4714,-11248],[-11333,4748,-11248],[-11322,4786,-11246],[-11318,4826,-11229],[-11319,4888,-11226],[-11361,5068,-11300],[-11384,5099,-11365]]
 foreshore(group,false,random,shore.map(([x,z,u])=>[x,z,u,z]),19)
 function sign(x,y,z,w,h,angle,label,color,ink='white'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
  const ctx=canvas.getContext('2d')
  if(label.length===1)canvas.width=96
  ctx.fillStyle=color;ctx.fillRect(0,0,canvas.width,96)
  ctx.fillStyle=ink;ctx.font=label.length===1?'bold 86px sans-serif':'bold 64px sans-serif';ctx.textAlign='center';ctx.fillText(label,canvas.width/2,label.length===1?80:71,canvas.width-6)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:color==='transparent'?.45:0}))
  face.position.set(x,y,z);face.rotation.y=angle;group.add(face);return face
 }
 const shops=[]
 const buildings=marinaBuildings(group,shops)
 shops.push({x:-11368,z:4627,c:1,s:0,w:29.3,d:8.7})
 for(let j=0;j<15;j++){
  const b=j<9?0:.78,t=j<9?j*11:(j-9)*12
  const x=j<9?-11225:-11220+t*Math.sin(b),z=j<9?4688+t:4790+t*Math.cos(b)
  const h=7+3*(j%3),c=['#a23624','#184677','#274338','#423033'][j%4]
  shops.push({x,z,c:Math.cos(b),s:Math.sin(b)})
  function shop(u,y,width,height,depth,color){
   put(x+u*Math.cos(b),y,z-u*Math.sin(b),width,height,depth,color,-b)
  }
  shop(0,h/2-.2,15,h+.2,10.7,[white,0xb79476,0x67696b][j%3])
  for(let y=1.4;y<h-1;y+=3){
   shop(-7.54,y,.15,2.5,10,0x365568)
   for(let k=-5;k<=5;k+=2)put(x-7.66*Math.cos(b)+k*Math.sin(b),y,z+7.66*Math.sin(b)+k*Math.cos(b),.15,2.5,.1,white,-b)
  }
  shop(-8.4,2.6,2,.22,10.6,c)
  shop(-7.7,3.43,.4,1.48,10.6,c)
  sign(x-7.94*Math.cos(b),3.43,z+7.94*Math.sin(b),9,1.46,b-Math.PI/2,['조개구이','바다횟집','CAFE','해물칼국수','마트'][j%5],c)
  if(j%5===0)storefront(group,put,x,z,b,'grill')
  shop(0,h,16,.32,11,white)
 }
 eulwangDetails(group,put,random,sign,round)
 // Pine belt along the seaward side of Wangsan Marina Road.
 function pine(x,z,h){
  const lean=random()*.26-.13
  put(x,h*.42,z,.31,h,.33,0x584131,0,cube,lean)
  for(let i=0;i<10;i++){
   const t=i*2.4,r=1.55*(1-i/13)
   put(x+Math.cos(t)*r-h*lean*.4,h*(.64+i*.04),z+r*Math.sin(t),1.35,.85,1.4,[0x254c36,0x476534,0x345a34][i%3],t,round)
  }
 }
 for(let i=-10;i<10;i++){
  const x=-12579+i*7.8,z=3491-i*6.26
  put(x-9,-.12,z-11.22,10.1,1.65,1.4,0xc8bdaa,-.676)
  put(x-5.8,-.16,z-7.24,10.1,.26,6.5,0x948954,-.676)
  pine(x-6,z-7.5,5+random()*2)
  for(let k=0;k<12;k++)put(x-6+random()*5-2.5,.14,z-7+random()*3-1.5,.8,random()*.6,.75,0x788049,0,round)
 }
 for(let i=0;i<15;i++)pine(-11252,4690+i*7,6+random()*3)
 for(let i=0;i<4;i++){
  const x=-11262,z=4710+i*67
  put(x,7,z,.25,14,.25,metal)
  put(x,14,z,.4,.25,3,metal)
  for(let k of [-1,0,1]){
   put(x,14.35,z+k,.45,.7,.85,metal)
   put(x-.24,14.35,z+k,.05,.55,.74,white)
  }
 }
 function flush(){
  for(const [g,list] of parts){
   const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),list.length)
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   group.add(mesh)
  }
  parts.clear()
 }
 flush()
 const original=group
 function buildBeach(flat){
  group=new T.Group()
  scene.add(group)
  foreshore(group,flat,random)
  facilities({put,pine,sign,shops,round,random},flat)
  if(flat){
   storefront(group,put,-7314,6487,-2.83,'bakery')
   storefront(group,put,-7299,6534,-2.83,'noodles')
   storefront(group,put,-7252,6518,.31,'stay')
  }
  flush()
  return group
 }
 const wangsan=buildBeach(false),masian=buildBeach(true)
 const ferry=group=new T.Group()
 scene.add(ferry)
 sammok(put,sign,shops,round,cone,ferry,cube)
 flush()
 function views(x,z){
  const distance=Math.hypot(x+4170,z+1030)
  ferry.visible=distance<950
  const m=Math.hypot(x+12500,z-3600),e=Math.hypot(x+11300,z-4800)
  buildings.visible=m<820
  original.visible=Math.min(m,e)<1500
  const w=Math.hypot(x+11565,z-3840),a=Math.hypot(x+7320,z-6570)
  wangsan.visible=w<1400
  masian.visible=a<1400
  if(distance<230)return sammokViews
  if(w<480)return wangsanViews
  if(a<460)return masianViews
  return m<420?marina:e<360?beach:null
 }
 function outside(x,z){
  return (x> -7100&&Math.hypot(x+4170,z+1030)>150)||!shops.some(p=>{
   const dx=x-p.x,dz=z-p.z
   return Math.abs(dx*p.c-dz*p.s)<(p.w??8)&&Math.abs(dx*p.s+dz*p.c)<(p.d??5.6)
  })
 }
 return {views,outside}
}
