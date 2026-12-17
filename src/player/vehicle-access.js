import * as T from '../../node_modules/three/build/three.module.js'
const V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const turn=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f
export function cabin(car,paint){
 const dark=new T.MeshStandardMaterial({color:0x1a2028}),seat=new T.MeshStandardMaterial({color:0x423b39})
 const chrome=new T.MeshStandardMaterial({color:0xb4bac0,metalness:.48})
 function block(parent,x,y,z,w,h,l,material){
  const o=new T.Mesh(new T.BoxGeometry(w,h,l),material)
  o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o
 }
 block(car,0,.29,-.35,1.8,.1,1.6,dark)
 block(car,0,.72,-1.03,1.85,.42,.24,dark)
 block(car,0,.72,.39,1.86,.91,.12,dark)
 block(car,0,1.37,-.03,1.47,.08,.84,paint)
 const doors=car.userData.doors={}
 car.userData.paint=paint
 for(const s of [-1,1]){
  block(car,s*.43,.43,.013,.57,.17,.54,seat)
  block(car,s*.43,.78,.24,.55,.7,.14,seat).rotation.x=.14
  block(car,s*.43,1.17,.29,.32,.22,.15,dark)
  block(car,s*.92,.32,-.35,.14,.16,1.4,paint)
  block(car,s*.83,1.15,.32,.11,.52,.08,dark)
  const door=doors[s]=new T.Group()
  door.position.set(s*.961,0,-1.02);car.add(door)
  block(door,0,.647,.66,.099,.548,1.312,paint)
  block(door,-s*.067,.666,.66,.06,.46,1.29,dark)
  block(door,-s*.065,.93,.66,.15,.045,1.31,chrome)
  block(door,s*.069,.827,1.121,.055,.041,.226,chrome)
  block(door,-s*.123,.794,.84,.058,.045,.34,chrome)
  block(door,s*.111,1.03,.15,.21,.112,.18,paint)
  function panel(points,mat){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
   door.add(new T.Mesh(g,mat))
  }
  const corners=[[-s*.06,.94,0],[-s*.06,.94,1.31],[-s*.24,1.399,1.31],[-s*.24,1.399,.56]]
  panel(corners,new T.MeshPhysicalMaterial({color:0x233745,roughness:.16,side:T.DoubleSide,transparent:true,opacity:.88}))
  for(let j=1;j<=3;j++){
   const a=new V(...corners[j]),b=new V(...corners[(j+1)%4])
   const bar=block(door,...a.clone().lerp(b,.5).toArray(),.05,.05,a.distanceTo(b),dark)
   bar.quaternion.setFromUnitVectors(new V(0,0,1),b.sub(a).normalize())
  }
 }
 const wheel=new T.Mesh(new T.TorusGeometry(.177,.022,8,28),dark)
 wheel.position.set(-.43,.88,-.612);wheel.rotation.x=-.32;car.add(wheel)
}
export function transfer(car,foot,footYaw,entering,cam,finish){
 car.updateMatrixWorld()
 const local=car.worldToLocal(foot.clone()),s=local.x>.15?1:-1,door=car.userData.doors[s]
 if(entering)car.userData.entrySide=s
 const yaw=-car.rotation.y-pi/2
 const world=(x,y,z)=>car.localToWorld(new V(x,y,z))
 const wait=world(s*1.54,0,.43)
 const route=[foot.clone()]
 if(Math.abs(local.x)<1.28&&Math.abs(local.z)>1.45)route.push(world(s*1.48,0,Math.sign(local.z)*2.56))
 if(local.z<-.8)route.push(world(s*2.38,0,-.32))
 route.push(wait)
 const path=new T.CatmullRomCurve3(route),length=path.getLength(),approach=Math.max(.38,length/2.14)
 const initial=cam.position.clone(),initialRot=cam.quaternion.clone()
 const span=entering?2.67:2.48,duration=approach+span
 let elapsed=0
 function reset(){door.rotation.y=0}
 function step(dt,animate){
  elapsed+=dt
  const t=entering?elapsed:duration-elapsed
  const u=clamp((t-approach)/span,0,1)
  const phase=clamp(t/approach,0,1)
  // Smooth start and stop with constant pace through the middle of the path.
  const ramp=.18
  const edge=Math.min(phase,1-phase)
  const pace=Math.min(1,edge/ramp)
  const d=(edge<ramp?edge*pace*.5:edge-ramp*.5)/(1-ramp)
  const f=phase<.5?d:1-d
  const open=ease(u,.09,.36)*(1-ease(u,.76,.99))
  door.rotation.y=s*open*1.16
  const seat=ease(u,.42,.73),move=ease(u,.355,.765)
  const walk=path.getPointAt(f),axis=path.getTangentAt(f)
  const atDoor=world(s*(1.54+.61*Math.sin(Math.PI*ease(u,.08,.59))),0,.43-.49*open+.27*ease(u,.37,.56))
  const p=u>0?atDoor.lerp(world(s*.43,0,-.02),move):walk
  const facing=yaw-s*1.17
  const a=turn(turn(footYaw,Math.atan2(axis.z,axis.x)+(entering?0:pi),ease(f,0,.3)),facing,ease(f,.68,1))
  const pivot=Math.sin(pi*ease(u,.34,.79))
  const angle=turn(a,yaw,ease(u,.22,.63))+s*.4*pivot
  const handle=door.localToWorld(new V(s*.07,.83,1.121).lerp(new V(-s*.125,.8,.68+.16*(1-open)),ease(u,.34,.7)))
  const grip=ease(u,0,.105)*(1-ease(u,.35,.46))+ease(u,.64,.76)*(1-ease(u,.91,1))
  const lead=ease(u,.335,.59),trail=ease(u,.66,.85)
  const plant=ease(u,.33,.44)*(1-ease(u,.61,.765))
  const bend=.29*Math.sin(pi*ease(u,0,.34))+.7*Math.sin(pi*ease(u,.31,.83))
  animate(p,angle,pace*length/(approach*(1-ramp)),'walk',dt,u<.985,{
   plant,ankle:world(s*1.48,.094,.19),twist:s*pivot,
   action:entering?'enter':'exit',seat,bend,grip,handle,arm:s>0?'Right':'Left',
   Left:s>0?lead:trail,Right:s>0?trail:lead
  })
  const close=ease(u,0,.56)
  const eye=world(s*(4.95-close*.81),2.24-close*.48,3.43-.78*close)
  const aim=world(s*.93,1,.12).lerp(p.clone().add(new V(0,1,0)),.44*(1-close))
  cam.position.copy(eye);cam.lookAt(aim)
  const blend=ease(elapsed,0,.63)
  cam.position.lerp(initial,1-blend);cam.quaternion.slerp(initialRot,1-blend)
  if(elapsed>=duration){reset();finish();return true}
  return false
 }
 return {reset,step}
}
