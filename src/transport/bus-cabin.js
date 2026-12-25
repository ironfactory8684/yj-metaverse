import * as T from '../../node_modules/three/build/three.module.js'

const {PI,abs,sin,cos,hypot}=Math
const ivory=0xe5e6de,steel=0x9cabb0,ink=0x253440,yellow=0xffbd19
// Local metres, front windshield at -Z, curbside doors at +X.
export function busCabin(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(78,1,.035,24)
 scene.add(new T.HemisphereLight(0xfff9f0,0xa6b7cc,2))
 const sun=new T.DirectionalLight(0xfff9e5,1.5)
 sun.position.set(4,6,-2);scene.add(sun)
 const materials=new Map(),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,12)
 function mesh(x,y,z,w,h,d,color,geometry=cube){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.65,metalness:color===steel?.42:0}))
  const m=new T.Mesh(geometry,materials.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);return m
 }
 function bar(x,y,z,len,axis='y',color=steel,r=.019){
  const m=mesh(x,y,z,r,len,r,color,tube)
  if(axis==='z')m.rotation.x=PI/2
  if(axis==='x')m.rotation.z=PI/2
 }
 const labels=new Map()
 function sign(x,y,z,w,h,text,angle=0){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=96
  const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
  function paint(value){
   if(labels.get(m)===value)return
   labels.set(m,value);c.fillStyle='#102636';c.fillRect(0,0,768,96)
   c.fillStyle='#ffdc54';c.textAlign='center';c.font='bold 66px sans-serif'
   c.fillText(value,384,70,730);map.needsUpdate=true
  }
  paint(text);return paint
 }
 const front=sign(0,2.02,-4.93,1.82,.24,'')
 const rear=sign(0,2.02,5.19,1.8,.24,'',PI)
 mesh(0,-.05,0,2.48,.1,10.7,0x58636d)
 mesh(0,2.34,0,2.5,.14,10.74,ivory)
 for(let i=-5;i<=5;i++)mesh(0,2.26,i,2.3,.02,.018,steel)
 const strap=new T.TorusGeometry(.066,.012,8,20)
 const seats=[],targets=[],ray=new T.Raycaster()
 function seat(x,z,priority){
  const color=priority?yellow:0x63798c
  const s={x,z}
  seats.push(s)
  const first=scene.children.length
  bar(x,.23,z,.46,'y',steel,.05)
  mesh(x,.41,z,.43,.08,.44,ink)
  mesh(x,.47,z,.42,.1,.44,color)
  mesh(x,.81,z+.21,.44,.72,.09,ivory).rotation.x=.09
  mesh(x,.83,z+.155,.4,.59,.085,color).rotation.x=.09
  mesh(x,1,z+.265,.36,.17,.025,color)
  bar(x,1.23,z+.24,.32,'x',yellow)
  for(const sign of [-1,1])bar(x+sign*.15,1.19,z+.24,.1,'y',yellow)
  for(const part of scene.children.slice(first)){part.userData.seat=s;targets.push(part)}
 }
 for(const s of [-1,1]){
  mesh(0,1.11,s*5.32,.08,2.3,.1,ink)
  mesh(0,.42,s*5.3,2.5,.84,.13,ivory)
  mesh(0,2.09,s*5.3,2.5,.48,.13,ink)
  mesh(s*.31,.006,0,.035,.009,10.4,yellow)
  mesh(s*1.17,1.09,0,.1,2.2,10.68,ivory).material=new T.MeshBasicMaterial({color:0x88c9e2,transparent:true,opacity:.065,depthWrite:false})
  mesh(s*1.19,.43,0,.1,.86,10.7,ivory)
  mesh(s*1.18,.86,0,.11,.065,10.7,ink)
  mesh(s*1.15,1.99,0,.16,.25,10.7,ink)
  mesh(s*.96,2.16,0,.54,.22,10.68,ivory)
  mesh(s*.65,2.245,0,.13,.05,10.49,0xffffff)
  bar(s*.43,2.08,0,9.85,'z')
  for(let i=-4;i<=4;i++){
   const z=i*1.18
   mesh(s*1.17,1.4,z,.12,1.15,.086,ink)
   if(i%2===0){
    bar(s*.43,1.06,z,2.12)
    mesh(s*.43,1.16,z,.074,.15,.084,yellow)
    mesh(s*.39,1.17,z,.04,.08,.066,0xda2920)
   }
   for(const d of [-.3,.3]){
    mesh(s*.43,1.98,z+d,.032,.19,.024,ink)
    mesh(s*.43,1.83,z+d,1,1,1,yellow,strap)
   }
  }
  for(const z of [1.18,2.13,3.08,4.03,4.96]){
   seat(s*.92,z,false);seat(s*.455,z,false)
  }
 }
 for(const z of [-3.01,-2.06,-1.11])seat(-.87,z,true)
 for(const z of [-2.78,-1.86])seat(.87,z,true)
 // Wheelchair bay across from the centre door, with grab rail and folded pad.
 mesh(-.84,.012,.04,.56,.012,1.18,0x247bc1)
 mesh(-1.05,.59,.04,.12,.51,1.02,0x485969)
 bar(-.97,1,.02,1.19,'z',yellow)
 sign(-1.09,1.86,.02,1.04,.15,'♿  휠체어 공간',PI/2)
 for(const z of [-4.37,-.55]){
  for(const d of [-.64,0,.64])mesh(1.09,1.03,z+d,.088,2.06,.075,ink)
  for(const d of [-.32,.32]){
   mesh(1.12,.45,z+d,.07,.9,.59,ink)
   bar(1.015,1,z+d,.56,'z',yellow)
  }
  mesh(.76,.016,z,.65,.02,1.32,0xe4af25)
  mesh(.75,1.14,z+.66,.22,.37,.15,ink)
  mesh(.75,1.17,z+.575,.16,.16,.025,0x2da6cc)
  sign(1.05,1.94,z,1.17,.17,z< -3?'승차  ENTRANCE':'하차  EXIT',-PI/2)
 }
 mesh(-.61,.57,-4.92,1.06,1.1,.58,ink)
 mesh(-.62,.76,-4.12,.52,1.33,.41,0x3b4a52)
 bar(-.1,1.05,-4.08,2.1)
 sign(-.61,1.56,-3.81,.96,.15,'운전석  DRIVER')
 const bag=new T.Group()
 function bagPart(...args){bag.add(mesh(...args))}
 bag.visible=false
 bagPart(0,.265,0,.36,.43,.19,0xff633a)
 for(const x of [-.13,-.065,0,.065,.13])bagPart(x,.26,-.098,.018,.36,.012,0xffac67)
 for(const s of [-1,1]){
  bagPart(s*.075,.65,.06,.014,.36,.014,0xaab2bf)
  for(const z of [-.07,.07])bagPart(s*.135,.035,z,.048,.07,.05,0x172136)
 }
 bagPart(0,.83,.06,.2,.035,.04,0x172136)
 scene.add(bag)
 bag.position.set(.59,.02,-2.36)
 const state={x:0,z:-3.38,yaw:PI/2,seat:null}
 function reset(carry=false){
  bag.visible=carry
  Object.assign(state,{x:0,z:-3.38,yaw:carry?1.14:PI/2,seat:null})
 }
 function nearest(occupied){
  let best,range=1.35
  for(const s of seats){
   const d=hypot(s.x-state.x,s.z-state.z)-.28*cos(Math.atan2(s.z-state.z,s.x-state.x)-state.yaw)
   if(d<range&&!occupied(s)){best=s;range=d}
  }
  return best
 }
 function pick(x,y,occupied){
  if(state.seat)return
  ray.setFromCamera({x,y},cam)
  const s=ray.intersectObjects(targets,false)[0]?.object.userData.seat
  if(s&&hypot(s.x-state.x,s.z-state.z)<1.8&&!occupied(s))return s
 }
 function sit(s){
  if(state.seat){Object.assign(state,state.stand,{seat:null});return}
  if(!s)return
  state.stand={x:state.x,z:state.z,yaw:state.yaw}
  Object.assign(state,s,{seat:s,yaw:s.x>0?-.48:-PI+.48})
 }
 function step(dt,gas,turn,angle){
  state.yaw+=turn*dt*1.95
  if(state.seat)return
  const dir=state.yaw+angle,d=gas*dt*1.73
  const z=T.MathUtils.clamp(state.z+d*sin(dir),-3.57,4.42)
  const width=z>.59?.13:.29
  state.x=T.MathUtils.clamp(state.x+d*cos(dir),-width,width)
  state.speed=dt?abs(z-state.z)/dt:0
  state.z=z
 }
 function view(world,p,pitch,roomLabel,next,request){
  front('다음 정류장   '+next)
  rear(roomLabel+'   '+(request?'하차 예약':'인천광역시'))
  cam.aspect=world.aspect;cam.fov=cam.aspect<.85?92:77;cam.updateProjectionMatrix()
  const eye=state.seat?1.22:1.59
  cam.position.set(state.x,eye,state.z)
  cam.lookAt(state.x+cos(state.yaw),eye-Math.tan(pitch),state.z+sin(state.yaw))
  const rotation=-p.angle-PI/2
  world.position.copy(cam.position).applyAxisAngle(new T.Vector3(0,1,0),rotation).add(new T.Vector3(p.x,p.y+.47,p.z))
  world.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),rotation).multiply(cam.quaternion)
  world.fov=cam.fov;world.updateProjectionMatrix()
 }
 return {scene,cam,state,reset,nearest,pick,sit,step,view}
}
