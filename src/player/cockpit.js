import * as T from '../../node_modules/three/build/three.module.js'
import {avatar} from './avatar.js'

export const seatNames=['운전석','조수석','뒷좌석 왼쪽','뒷좌석 오른쪽']
const {PI}=Math
const seats=[[-.43,0],[.43,0],[-.43,.94],[.43,.94]]
export function cockpit(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(82,1,.025,10)
 const dark=0x151c24,leather=0x70483b,trim=0xadb8bf,panel=0x283039
 const cube=new T.BoxGeometry(),materials=new Map()
 const wheel=new T.Group()
 scene.add(new T.HemisphereLight(0xfffaf2,0x99afcc,1.85),wheel)
 const light=new T.DirectionalLight(0xfff9ed,1.9)
 light.position.set(-2,4,-3);scene.add(light)
 function box(x,y,z,w,h,d,color,parent=scene){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,metalness:color===trim?.55:0,roughness:.64}))
  const m=new T.Mesh(cube,materials.get(color))
  m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m)
  return m
 }
 box(0,.19,0,1.95,.14,3.25,dark)
 box(0,1.61,.19,1.94,.12,2.03,panel)
 box(0,.64,-1.04,1.95,.55,.52,panel)
 box(0,.89,-1.07,1.96,.105,.53,dark)
 box(0,.77,-.769,1.9,.024,.028,trim)
 box(0,.69,-.76,1.94,.012,.04,0x43b4b7)
 box(0,.94,-1.7,1.83,.05,.86,0x52616c).rotation.x=.1
 box(0,.63,1.52,1.96,.63,.15,dark)
 box(0,.43,-.19,.28,.36,1.08,dark)
 box(0,.64,-.43,.12,.2,.11,trim).rotation.x=.15
 box(0,.74,-.42,.14,.07,.13,dark)
 for(const s of [-1,1]){
  box(s*.91,.61,0,.14,.64,3.06,panel)
  box(s*.83,.71,.04,.11,.08,2.58,leather)
  box(s*.805,.81,-.29,.05,.033,.29,trim)
  box(s*.865,1.2,-1.07,.085,.95,.096,panel).rotation.x=.74
  box(s*.887,1.21,.38,.095,.78,.145,dark)
  box(s*.85,1.2,1.31,.19,.86,.19,panel).rotation.x=-.54
  box(s*.86,1.5,.11,.16,.1,2.1,panel)
  for(let i=0;i<5;i++)box(.65*s,.8+i*.023,-.752,.18,.013,.07,dark)
  for(const z of [0,.94]){
   const x=.43*s
   box(x,.42,z,.64,.18,.59,leather)
   box(x,.79,z+.25,.58,.7,.13,leather).rotation.x=.13
   box(x,.8,z+.33,.46,.51,.02,0x51332b).rotation.x=.13
   box(x,.66,z+.345,.44,.125,.045,leather).rotation.x=.09
   box(x,.725,z+.366,.44,.01,.012,0xb78466)
   for(const j of [-1,1]){
    box(x+j*.264,.81,z+.2,.082,.65,.16,0x52342e).rotation.x=.13
    box(x+j*.108,1.15,z+.29,.022,.15,.022,trim)
   }
   const cushion=new T.Mesh(new T.SphereGeometry(1,24,18),materials.get(leather))
   cushion.scale.set(.17,.113,.092);cushion.position.set(x,1.247,z+.30);scene.add(cushion)
  }
 }
 box(0,1.43,-.805,.25,.075,.04,dark)
 // A horizontally flipped rear camera feeds the mirror at a lower refresh rate.
 const rearCam=new T.PerspectiveCamera(23,4,.12,800)
 const target=new T.WebGLRenderTarget(384,96)
 target.texture.repeat.x=-1;target.texture.offset.x=1
 const mirror=new T.Mesh(new T.PlaneGeometry(.234,.061),new T.MeshBasicMaterial({map:target.texture}))
 mirror.position.set(0,1.43,-.782);scene.add(mirror)
 let lastMirror=-Infinity
 function rearView(renderer,world,now){
  if(now-lastMirror<83)return
  lastMirror=now
  const old=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate
  renderer.shadowMap.autoUpdate=false
  renderer.setRenderTarget(target);renderer.render(world,rearCam)
  renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=shadow
 }
 box(0,1.51,-.81,.022,.13,.022,dark)
 wheel.position.set(-.43,.89,-.57);wheel.rotation.order='YXZ';wheel.rotation.x=-.32
 const rim=new T.Mesh(new T.TorusGeometry(.191,.018,12,56),materials.get(dark))
 wheel.add(rim)
 box(0,0,0,.35,.045,.034,trim,wheel)
 box(0,-.094,0,.04,.16,.036,trim,wheel)
 box(0,0,.023,.139,.104,.055,dark,wheel)
 box(0,0,.053,.04,.009,.004,trim,wheel)
 for(const s of [-1,1])for(let i=0;i<3;i++)box(s*(.09+i*.023),0,.021,.014,.021,.015,panel,wheel)
 const displays=[]
 function screen(x,y,z,w,h){
  const canvas=document.createElement('canvas')
  canvas.width=600;canvas.height=230
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.position.set(x,y,z);scene.add(m)
  const ctx=canvas.getContext('2d')
  displays.push(map)
  return ctx
 }
 box(-.43,.943,-.851,.49,.19,.1,dark)
 const dash=screen(-.43,.948,-.796,.455,.165)
 box(0,.906,-.791,.338,.193,.05,dark)
 const info=screen(0,.91,-.76,.318,.16)
 function text(c,t,x,y,size,color='white'){
  c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillText(t,x,y,556)
 }
 let cache=''
 let sport // {name, gear, rpm, top, electric} while a BMW is on a test drive
 function instruments(speed,road){
  const km=Math.round(Math.abs(speed)*3.6),gear=speed<-.1?'R':String(sport?.gear??'D')
  if(cache===km+gear+road+(sport?.name??''))return
  cache=km+gear+road+(sport?.name??'')
  dash.fillStyle='#071319';dash.fillRect(0,0,600,230)
  for(const x of [113,487]){
   for(const [fraction,color] of [[1,'#263641'],[Math.min(1,km/(sport?.top??180)),'#54e5dc']]){
    dash.lineWidth=13;dash.strokeStyle=color;dash.beginPath()
    dash.arc(x,120,86,.78*PI,(.78+1.44*fraction)*PI);dash.stroke()
   }
  }
  text(dash,gear,113,150,79,'#6af4dc');text(dash,km,300,143,117)
  text(dash,'km/h',300,195,34);text(dash,sport&&!sport.electric?'M':'EV',487,140,43,'#6af4dc')
  info.fillStyle='#122135';info.fillRect(0,0,600,230)
  text(info,sport?.name??'YEONGJONG   /   DRIVE',300,64,36,'#94eae6')
  text(info,road||'영종도',300,160,61)
  for(const map of displays)map.needsUpdate=true
 }
 const riders=new Map()
 function view(world,origin,rotation,seat,occupied,speed,steer,road,yaw,pitch,dt){
  instruments(speed,road)
  rearCam.position.set(0,1.28,1.56).applyQuaternion(rotation).add(origin)
  rearCam.quaternion.copy(rotation)
  rearCam.rotateY(PI);rearCam.rotateX(-.065)
  wheel.rotation.z=-steer*3.7
  for(const i of occupied){
   if(i===seat||riders.has(i))continue
   riders.set(i,avatar(scene,i?{id:i}:null))
  }
  for(const [i,animate] of riders){
   const [x,z]=seats[i]
   animate(new T.Vector3(x,.175,z),-PI/2,0,'walk',dt,i!==seat&&occupied.includes(i),{seat:1,resting:i!==0})
  }
  const [x,z]=seats[seat]
  cam.position.set(seat>=2?x*.75:x,seat>=2?1.33:1.267,z+.025)
  cam.rotation.set(-.17-pitch,-yaw,0,'YXZ')
  cam.aspect=world.aspect;cam.fov=world.aspect<1?95:76;cam.updateProjectionMatrix()
  world.position.copy(cam.position).applyQuaternion(rotation).add(origin)
  world.quaternion.copy(rotation).multiply(cam.quaternion)
  world.fov=cam.fov;world.updateProjectionMatrix()
 }
 return {scene,cam,view,rearView,set sport(v){sport=v}}
}
