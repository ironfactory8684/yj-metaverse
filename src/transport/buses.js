import {terrainHeight} from '../terrain/elevation.js'
import {alignVehicle} from '../player/steering.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {routes,busAt,boarding,arrivals} from './bus-service.js'
import {loadCityBus,cityBusReady,cityBus} from './city-bus.js'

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
const tinted=new T.MeshStandardMaterial({color:0x85adb1,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false})
const screenPlane=new T.PlaneGeometry(1.82,1.02)
function buildStop(g){
 const services=g.userData.services,name=services[0].leg.name
 const station=name.startsWith('영종역('),airport=name.includes('인천공항T')
 const covered=station||(!airport&&(services.length>=3||/체육공원|우미린|도서관|운서역|행정복지센터|병원|학교/.test(name)))
 const metal=station?0x5a626a:0x253e42,accent=station?0xd8759d:airport?0x165393:0x248d91
 const box=(...args)=>part(g,...args)
 const span=station?11:covered?6.4:2.2
 const face=-Math.PI/2
 if(covered){
  // The forecourt has an open, glazed canopy over red block paving.
  const depth=station?3.4:2,height=station?3.35:2.84
  box(depth/2-.91,.035,0,depth+.14,.07,span+.34,station?0xa36757:0xa9a9a3)
  box(-.68,.078,0,.31,.02,span,0xf1bf50)
  for(const x of [-.9,depth-.9])box(x,height,0,.13,.19,span,metal)
  box(depth/2-.9,height,0,depth,.05,span,metal).material=tinted
  const bays=station?6:3
  for(let j=0;j<=bays;j++){
   const z=span*(j/bays-.5)
   box(depth/2-.9,height,z,depth,.12,.09,metal)
   if(station&&j!==0&&j!==bays)continue
   box(depth-1,height/2,z,.13,height,.13,metal)
   if(!j||j===bays)box(-.79,height/2,z,.12,height,.12,metal)
   if(!station&&j){
    box(.98,1.42,z-span/6,.04,2.38,span/3-.1,metal).material=tinted
    box(.95,1.22,z-span/6,.025,.08,span/3-.1,accent)
   }
  }
  if(station){
   for(const x of [.2,1.35])box(x,height,0,.07,.1,span,metal)
   box(1.95,1.27,3.8,.17,2.35,2.85,metal)
   box(1.95,2.35,3.8,.22,.12,2.84,accent)
   for(const z of [-4.45,-2.69,-.93,.83]){
    box(2.32,1.37,z,.07,2.52,1.71,metal).material=tinted
    box(2.26,1.17,z,.06,.064,1.76,accent)
    box(2.29,1.62,z-.87,.09,3.26,.08,metal)
   }
   for(const s of [-1,1])display(g,1.95+s*.1,.9,3.8,2.58,.4,'공항철도  |  AREX   ②',-s*face)
   for(const s of [-1,1])display(g,1.95+s*.1,1.56,3.8,2.62,.52,'영종역  Yeongjong',-s*face)
  }else{
   box(.12,1.44,span/2,1.7,2.32,.04,metal).material=tinted
  }
  for(const z of [-1.25,1.25])box(.55,.3,z,.1,.46,.38,metal)
  for(let j=0;j<4;j++)box(.36+j*.12,.56,0,.1,.085,3.15,0xa77246)
  box(-.95,height-.19,0,.13,.39,span,metal)
  box(-1.02,height-.4,0,.03,.045,span,accent)
  display(g,-1.025,height-.18,0,4.5,.34,name,face)
 }
 const z=covered?-2.12:0,x=covered?-.72:0
 box(x,1.33,z,.14,2.66,.14,metal)
 box(x,.19,z,.31,.38,.31,metal)
 box(x,1.84,z,.17,1.14,1.94,0x19252c)
 box(x,2.425,z,.18,.05,1.95,accent)
 if(!covered){
  box(x,2.64,z,.18,.37,1.97,accent)
  for(const side of [-1,1])display(g,x+side*.1,2.64,z,1.89,.31,name,-side*face)
 }
 const material=new T.MeshBasicMaterial({color:0x0c1820,toneMapped:false})
 for(const side of [-1,1]){
  const m=new T.Mesh(screenPlane,material)
  m.position.set(x+side*.09,1.84,z);m.rotation.y=-side*face;g.add(m)
 }
 g.userData.screen=material
}

// Allocate a board only within reading range. The first two arrivals stay
// pinned, with the other two slots cycling through less frequent services.
function updateBoard(g,ms,near){
 const data=g.userData,mat=data.screen
 if(!near){
  if(mat.map){mat.map.dispose();mat.map=null;mat.color.set(0x0c1820);mat.needsUpdate=true;data.second=null}
  return
 }
 const second=Math.floor(ms/1000)
 if(second===data.second)return
 data.second=second
 if(!mat.map){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=432
  mat.map=new T.CanvasTexture(canvas);mat.map.colorSpace=T.SRGBColorSpace
  mat.color.set(0xffffff);mat.needsUpdate=true
 }
 const c=mat.map.image.getContext('2d'),rows=arrivals(data.services,ms)
 const pages=Math.max(1,Math.ceil((rows.length-2)/2)),page=Math.floor(second/5)%pages
 const visible=rows.slice(0,2).concat(rows.slice(2+page*2,4+page*2))
 const write=(text,x,y,size,color,width,align='left')=>{
  c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textAlign=align;c.fillText(text,x,y,width)
 }
 c.fillStyle='#061118';c.fillRect(0,0,768,432)
 c.fillStyle='#103949';c.fillRect(0,0,768,78)
 write(data.services[0].leg.name,22,54,43,'#f3fafc',572)
 write(pages>1?(page+1)+' / '+pages:'BUS',744,53,32,'#7de3eb',130,'right')
 for(const [i,{number,wait,next}] of visible.entries()){
  const y=145+i*84
  if(i%2===0){c.fillStyle='#0e2026';c.fillRect(0,y-63,768,81)}
  write(number,22,y,54,'#ffcf43',195)
  write(next,231,y-4,34,'#e7f3ff',280)
  const time=wait? (wait>=60?Math.floor(wait/60)+'분 ':'')+(wait%60)+'초':'정차 중'
  write(time,746,y,48,wait===0?'#54ffd5':wait<=30?'#ff8057':'#adf86f',214,'right')
 }
 mat.map.needsUpdate=true
}
const destinations={
 202:'영종역 · T1',203:'운서역 · T2',204:'을왕리 · 왕산',205:'영종역 · T2',206:'운서역 · T1',
 221:'하늘도시 · T2',223:'하늘도시 · T1',281:'영종고 · T2',282:'하늘도시',
 e음13:'영종역 · 하늘도시',e음15:'영종역 · 영종자이',e음16:'운서역 · 신도시',
 2201:'영종역 · 하늘도시',2202:'운서역 · 영종역',2251:'운서역 · 풍림',
 111:'마시란 · T1',117:'LH7단지',304:'우미린 · 운남동',306:'마시란 · T1',307:'하늘도시 · T2',320:'운서동 · 중산동',
 M6462:'하늘도시 구간',M6463:'운서역 구간',무의1:'하나개 · T1',
 영종1:'예단포 · 운서역',영종2:'하늘체육공원',영종3:'전소 · 중촌',
 영종5:'영종역 · 운서역','영종5-2':'영종역','영종5-5':'영종국제병원','영종5-6':'운서중 · 우미린',
 영종6:'광명항 · 거잠포','영종6-1':'전소 · 용유역',영종7:'인스파이어',영종8:'을왕리',
 '영종8-1':'영종구청 · 을왕리',영종9:'예단포물양장',영종10:'영종역 · 동보'
}
function livery(n){
 if(n.startsWith('M'))return 0x148cb1
 if(/^(영종|무의)/.test(n))return 0x539c48
 if(/^(e음|22\d\d)/.test(n))return 0x14a578
 if(['304','307','320'].includes(n))return 0x1f66cc
 if(['111','117','306'].includes(n))return 0xc94240
 return blue
}
// The boxes stand in for the full model far away and until it has loaded.
export function coach(number){
 const lod=new T.LOD(),far=simpleCoach(number),last=new T.Vector3()
 let near
 lod.addLevel(far,0)
 loadCityBus().catch(e=>console.warn('Coach fallback',e))
 lod.update=camera=>{
  if(!near&&cityBusReady()&&lod.getWorldPosition(new T.Vector3()).distanceTo(camera.position)<60){
   near=cityBus(number,{color:livery(number),to:(destinations[number]??'').split(' · ')[0],from:'영종',riders:14})
   lod.levels[0].distance=70;lod.levels[0].hysteresis=.1;lod.addLevel(near,0)
   near.updateMatrixWorld(true)
  }
  T.LOD.prototype.update.call(lod,camera)
  if(near?.visible){
   const metres=lod.position.distanceTo(last)
   if(metres<5)near.userData.roll(metres)
  }
  last.copy(lod.position)
 }
 return lod
}
function simpleCoach(number){
 const g=new T.Group()
 const box=(...args)=>part(g,...args)
 box(0,1,0,2.45,1.36,10.7,livery(number))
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
 const label=number+'  '+destinations[number]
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
   g.position.set(x,p.y+terrainHeight(x,z)-terrainHeight(p.x,p.z),z);g.rotation.y=-p.angle-Math.PI/2
   stops.set(key,g);scene.add(g)
  }
 }
 let nearby
 return {positions,available(ms){
  if(!nearby)return []
  return nearby.userData.services.map(({route,leg})=>boarding(route,leg,ms)).filter(Boolean)
 },arrival(ms,expanded=false){
  if(!nearby)return ''
  const services=nearby.userData.services
  const name=services[0].leg.name
  const times=arrivals(services,ms)
  const transfer=name.startsWith('삼목선착장')?' · 동인천행 환승':''
  if(expanded)return [name+transfer,...times.map(t=>t.text+' → '+t.next)].join('\n')
  const more=times.length>4?' 외 '+(times.length-4)+'개':''
  return name+transfer+' · '+times.slice(0,4).map(t=>t.text).join(' / ')+more
 },update(ms,center,room){
  positions.length=0
  nearby=null
  let best=10**2
  for(const g of stops.values()){
   const d=g.position.distanceToSquared(center)
   g.visible=d<180**2
   if(g.visible&&!g.userData.screen)buildStop(g)
   if(g.userData.screen)updateBoard(g,ms,d<55**2)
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
    g.visible=true;g.position.set(p.x,p.y,p.z);alignVehicle(g,p.angle)
   }
   for(;used<pool.length;used++)pool[used].visible=false
  }
 }}
}
