import {foreshore,facilities,wangsanViews,masianViews} from './beaches.js'
import * as T from '../../node_modules/three/build/three.module.js'

const marina=[null,[-12579,1.8,3491,-2.23,0,'왕산마리나길'],[-12505,5,3566,.84,-.12,'계류장'],[-12439,2,3655,-2.26,-.04,'잔교'],[-12610,70,3650,.03,-.34,'왕산마리나항']]
const beach=[null,[-11308,3,4825,-1.76,-.04,'백사장'],[-11304,2,4810,-.8,0,'해변 거리'],[-11390,68,4860,-.29,-.48,'을왕리해수욕장']]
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
 dock(-27,-.19,-24,59,.22,64,0xbab9af)
 dock(1,-.95,-24,2,1.66,55,metal)
 for(let v=-48;v<=0;v+=16){
  dock(42,-1.13,v,84,.64,2.2,metal)
  dock(42,-.76,v,84,.14,2.1,0xba956c)
  for(let u=8;u<=82;u+=6){
   dock(u,.12,v,.35,4,.35,metal)
   dock(u,2.17,v,.38,.28,.38,white)
   if((u+v)%7===0)continue
   const l=9+Math.cos(u+v),m=12+Math.sin(u)*2
   const boat=(x,y,w,h,d,c,g,roll)=>dock(u,-1.52+y,v+6+x,w,h,d,c,Math.PI/2,g,roll)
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
 // The land mesh ends at the first column. Extend wet sand down to sea level.
 const shore=[[-11483,4604,-11322],[-11443,4619,-11285],[-11391,4661,-11249],[-11349,4714,-11248],[-11333,4748,-11248],[-11322,4786,-11246],[-11318,4826,-11229],[-11319,4888,-11226],[-11361,5068,-11300],[-11384,5099,-11365]]
 const pos=[],colors=[]
 for(const [x,z,end] of shore){
  for(const [u,y,c] of [[x-18,-1.83,0x877763],[x-14,-1.55,0xf3efdb],[x-13,-1.49,0x998267],[x,-.2,0xbda17d],[x+12,-.16,0xecd09e],[end,-.13,0xe4c693]]){
   pos.push(u,y,z);colors.push(...new T.Color(c).toArray())
  }
 }
 const geo=new T.BufferGeometry(),idx=[]
 for(let i=6;i<pos.length/3;i++)if(i%6)idx.push(i-7,i-1,i,i-7,i,i-6)
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 group.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 function sign(x,y,z,w,h,angle,label,color){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=color;ctx.fillRect(0,0,512,96)
  ctx.fillStyle='white';ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.fillText(label,256,71,486)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  face.position.set(x,y,z);face.rotation.y=angle;group.add(face)
 }
 const shops=[]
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
  shop(0,h,16,.32,11,white)
 }
 for(let j=0;j<18;j++){
  const z=4740+j*8,x=-11256+Math.min(0,(j-5)*3)
  if(j===6||j===7)continue
  put(x,1,z,.09,2.4,.09,metal)
  put(x,2.15,z,2.2,.85,2.2,[blue,0xed7341,white][j%3],0,cone)
  put(x,.33,z,1.9,.13,1,wood)
  for(let k of [-.7,.7])put(x+k,.08,z,.12,.54,.85,metal)
 }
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
  flush()
  return group
 }
 const wangsan=buildBeach(false),masian=buildBeach(true)
 function views(x,z){
  const m=Math.hypot(x+12500,z-3600),e=Math.hypot(x+11300,z-4800)
  original.visible=Math.min(m,e)<1500
  const w=Math.hypot(x+11565,z-3840),a=Math.hypot(x+7320,z-6570)
  wangsan.visible=w<1400
  masian.visible=a<1400
  if(w<480)return wangsanViews
  if(a<460)return masianViews
  return m<420?marina:e<360?beach:null
 }
 function outside(x,z){
  return x> -7100||!shops.some(p=>{
   const dx=x-p.x,dz=z-p.z
   return Math.abs(dx*p.c-dz*p.s)<(p.w??8)&&Math.abs(dx*p.s+dz*p.c)<(p.d??5.6)
  })
 }
 return {views,outside}
}
