import * as T from '../../node_modules/three/build/three.module.js'
import {routes,busAt,boarding} from './bus-service.js'

const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.49,.49,.34,20)
const blue=0x1968bd,glass=0x142e42,white=0xf1f5f4
const materials=new Map()
function part(group,x,y,z,w,h,d,color,geometry=cube){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.54}))
 const m=new T.Mesh(geometry,materials.get(color))
 m.scale.set(w,h,d);m.position.set(x,y,z);group.add(m)
 return m
}
const boards=new Map()
function display(group,x,y,z,w,h,text,angle=0){
 if(!boards.has(text)){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=96
  const c=canvas.getContext('2d')
  c.fillStyle='#081c23';c.fillRect(0,0,512,96)
  c.textAlign='center';c.font='bold 72px sans-serif';c.fillStyle='#deff63'
  c.fillText(text,256,74,490)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  boards.set(text,new T.MeshBasicMaterial({map}))
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),boards.get(text))
 m.position.set(x,y,z);m.rotation.y=angle;group.add(m)
}
function coach(number){
 const g=new T.Group()
 const box=(...args)=>part(g,...args)
 box(0,1,0,2.45,1.36,10.7,blue)
 box(0,2.17,0,2.43,1.48,10.65,glass)
 box(0,2.99,0,2.46,.17,10.7,white)
 box(0,3.16,.6,1.8,.22,4.5,0xb9cad5)
 box(0,.035,0,2.39,.018,10.4,0x303337)
 box(0,.48,5.37,2.36,.18,.08,0x184176)
 box(0,.82,5.39,.57,.18,.04,0xffbc31)
 for(let j=0;j<5;j++)box(0,1.04+j*.085,5.37,1.43,.038,.04,0x143452)
 box(0,.86,-5.38,1.33,.09,.05,white)
 box(0,.56,-5.38,.57,.16,.06,0xffbc31)
 box(0,1.24,-5.36,2.29,.13,.03,white)
 const label=number==='205'?'205  영종역 · T2':'206  운서역 · T1'
 for(const s of [-1,1]){
  box(1.23*s,1.39,0,.025,.36,10.7,white)
  for(let z=-5;z<5.3;z+=1.46)box(1.22*s,2.23,z,.04,1.32,.075,0x081720)
  for(const z of [-3.1,3.15]){
   box(s*1.12,.5,z,1,1,1,0x1a2028,wheel).rotation.z=Math.PI/2
   box(s*1.3,.5,z,.55,.11,.55,0xa0adba,wheel).rotation.z=Math.PI/2
  }
  box(.92*s,.79,-5.36,.42,.18,.05,0xfff9cf)
  box(.94*s,.88,5.36,.21,.65,.05,0xe54536)
  box(1.37*s,2.25,-5.05,.2,.45,.22,glass)
  display(g,1.25*s,2.53,2.09,2.62,.49,label,s*Math.PI/2)
  display(g,0,2.65,s*5.36,2.22,.46,label,s<0?Math.PI:0)
 }
 for(const z of [-4.37,-.55]){
  box(1.25,1.52,z,.06,2.28,1.27,glass)
  box(1.29,.46,z,.04,.06,1.27,0xe1bb44)
  box(1.29,1.52,z,.04,2.28,.07,white)
 }
 return g
}
export function busFleet(scene){
 const pools=new Map(),stops=new Map(),positions=[]
 for(const route of routes){
  pools.set(route,[])
  for(const leg of route.legs){
   const p=busAt(route,leg.start)
   const x=p.x-2.7*Math.sin(p.angle),z=p.z+2.7*Math.cos(p.angle)
   const key=[x,z].map(n=>n.toFixed(0)).join(',')
   const service={route,leg}
   if(stops.has(key)){stops.get(key).userData.services.push(service);continue}
   const g=new T.Group()
   g.userData.services=[service]
   part(g,0,1.35,0,.08,2.7,.08,0x516876)
   part(g,0,2.6,0,1.45,.55,.09,blue)
   for(const s of [-1,1])display(g,0,2.6,s*.05,1.37,.36,'BUS  정류장',s<0?Math.PI:0)
   g.position.set(x,p.y,z);g.rotation.y=-p.angle-Math.PI/2
   stops.set(key,g);scene.add(g)
  }
 }
 let nearby
 return {positions,available(ms){
  if(!nearby)return []
  return nearby.userData.services.map(({route,leg})=>boarding(route,leg,ms)).filter(Boolean)
 },arrival(ms){
  if(!nearby)return ''
  const services=nearby.userData.services
  return services[0].leg.name+' · '+services.map(({route,leg})=>{
   const gap=route.duration/route.count
   const elapsed=((ms/1000-leg.start)%gap+gap)%gap
   return route.number+'번 '+(elapsed<8?'정차 중':Math.ceil(gap-elapsed)+'초 후 도착')
  }).join(' / ')
 },update(ms,center,room){
  positions.length=0
  nearby=null
  let best=10**2
  for(const g of stops.values()){
   const d=g.position.distanceToSquared(center)
   g.visible=d<180**2
   if(d<best){best=d;nearby=g}
  }
  for(const [route,pool] of pools){
   let used=0
   for(let j=0;j<route.count;j++){
    const p=busAt(route,ms/1000+j*route.duration/route.count)
    positions.push(p)
    if(room==='bus-'+route.number+'-'+j)continue
    if(Math.hypot(p.x-center.x,p.z-center.z)>420)continue
    if(!pool[used]){pool[used]=coach(route.number);scene.add(pool[used])}
    const g=pool[used++]
    g.visible=true;g.position.set(p.x,p.y,p.z);g.rotation.y=-p.angle-Math.PI/2
   }
   for(;used<pool.length;used++)pool[used].visible=false
  }
 }}
}
