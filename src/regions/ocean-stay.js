import * as T from 'three'
import {avatar} from '../player/avatar.js'
import {daylightSky} from '../environment/daylight.js'
import {coastMap} from '../environment/coast-detail.js'
import {makeSea} from './harbor.js'

// Original in-game hotel. Local -Z faces the sea. Rooms share the same sky and water.
export function oceanStay(){
 const scene=new T.Scene(),lobby=new T.Group(),room=new T.Group(),door=new T.Group()
 const camera=new T.PerspectiveCamera(63,1,.035,2400)
 scene.add(lobby,room)
 scene.fog=new T.FogExp2(0x364360,.00064)
 const sky=daylightSky(scene.fog.color),sea=makeSea()
 sea.position.y=-18
 scene.add(sky,sea)
 const moon=new T.Vector3(.109,.105,-1).normalize()
 sky.material.uniforms.sunDir.value.copy(moon)
 sea.material.uniforms.lightDir.value.copy(moon)
 const light=new T.HemisphereLight(0xd1dcf4,0xf4b483,.87)
 scene.add(light)
 const guest=avatar(scene,0),host=avatar(lobby)
 const V=T.Vector3,cream=0xf4e6cf,bronze=0x9f764c,ink=0x252429,oak=0x986443
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16)
 const mats=new Map()
 function material(c){
  if(c.isMaterial)return c
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.76}))
  return mats.get(c)
 }
 const glow=new T.MeshBasicMaterial({color:0xffdda1})
 const stone=new T.MeshStandardMaterial({color:0xb4aea3,map:coastMap('concrete_floor_02')})
 function put(parent,x,y,z,w,h,d,color,geo=cube){
  const mesh=new T.Mesh(geo,material(color))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
  return mesh
 }
 function lighting(parent,x,y,z,power,range){
  const lamp=new T.PointLight(0xffcf96,power,range)
  lamp.position.set(x,y,z);parent.add(lamp)
 }
 function letters(parent,text,x,y,z,w,h,bg='#2a2623',fg='#ffe1a4'){
  const c=document.createElement('canvas');c.width=1024;c.height=256
  const p=c.getContext('2d')
  if(bg){p.fillStyle=bg;p.fillRect(0,0,1024,256)}
  p.fillStyle=fg;p.font='600 150px Georgia, serif';p.textAlign='center';p.textBaseline='middle'
  p.fillText(text,512,137,940)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  return put(parent,x,y,z,w,h,1,new T.MeshBasicMaterial({map,transparent:true}),new T.PlaneGeometry())
 }
 function shade(g,x,y,z){
  put(g,x,y,z,.23,.32,.23,glow,new T.CylinderGeometry(.66,1,1,28))
  put(g,x,y+.72,z,.018,1.3,.018,ink)
  lighting(g,x,y-.22,z,2.3,3)
 }
 function plant(g,x,z){
  put(g,x,.29,z,.24,.58,.24,0x6c5549,new T.CylinderGeometry(1,.76,1,24))
  for(let j=0;j<19;j++){
   const a=j*2.4,r=.18+.08*Math.cos(j)
   const leaf=put(g,x+r*Math.cos(a),.92+.18*Math.sin(j),z+r*Math.sin(a),.083,.56,.032,j%2?0x3a5841:0x567455,ball)
   leaf.rotation.set(0,-a,-.42-.29*Math.cos(j),'YXZ')
  }
 }
 // Fine oak grain, kept deterministic when the hotel loads.
 const wood=document.createElement('canvas')
 wood.width=512;wood.height=256
 const pen=wood.getContext('2d')
 pen.fillStyle='#ac7952';pen.fillRect(0,0,512,256)
 for(let j=0;j<3200;j++){
  pen.fillStyle=j%2?'#42200926':'#ffe2ab22'
  pen.fillRect((j*73)%512,(j*137)%257,12+46*Math.sin(j*1.35),.83)
 }
 const grain=new T.CanvasTexture(wood);grain.colorSpace=T.SRGBColorSpace
 mats.set(oak,new T.MeshStandardMaterial({map:grain,roughness:.59}))
 // High concrete coffer ceiling, oak reception desk and backlit key rack.
 const L=(...args)=>put(lobby,...args)
 L(0,-.09,1,15,.18,14,stone)
 L(0,2.7,-2.6,14,5.4,.18,stone)
 L(0,5.16,1,14,.2,12,stone)
 for(let j=-5;j<=5;j++){
  L(j*1.2,4.96,1,.11,.36,12,stone)
  L(0,4.96,j*1.2,14,.36,.11,stone)
 }
 for(const s of [-1,1]){
  L(6.1*s,2.5,1,.16,5,12,stone)
  L(3.5*s,2.5,0,.47,5,.47,stone)
  plant(lobby,s*2.62,.69)
  shade(lobby,s*1.66,2.58,.32)
  for(let j=0;j<16;j++)L(s*(2.18+j*.14),2.4,-2.4,.082,4.8,.18,oak)
  L(s*2.07,2.35,-2.36,.026,4.7,.05,glow)
 }
 L(0,2.35,-2.39,4.06,4.7,.14,0x37302c)
 letters(lobby,'O C E A N   S T A Y',0,2.75,-2.3,3.08,.51,null)
 letters(lobby,'Y E O N G J O N G',0,2.37,-2.3,1.4,.19,null)
 L(0,.51,0,4.6,1.02,.8,oak)
 for(let j=-38;j<=38;j++)L(j*.059,.52,.412,.031,.93,.035,j%2?0x67422d:0x78553d)
 for(const s of [-1,1]){
  L(s*1.83,1.22,.08,.15,.32,.15,bronze,new T.CylinderGeometry(.6,.85,1,24))
  for(let j=0;j<11;j++){
   const x=s*1.83+.16*Math.sin(j*4)
   L(x,1.49+.11*Math.cos(j),.08,.042,.23,.04,0x516132,ball).rotation.z=-.57*Math.sin(j*4)
  }
 }
 L(0,1.05,0,4.73,.085,.92,0xd4c4ac)
 L(0,.968,.444,4.55,.027,.02,glow)
 L(0,.068,.444,4.55,.025,.025,glow)
 L(-.92,1.32,-.05,.6,.36,.057,ink)
 L(-.92,1.18,-.05,.06,.2,.08,bronze)
 const checkout=letters(lobby,'CHECK OUT',.9,1.183,.32,.71,.18)
 const checkin=letters(lobby,'CHECK IN',.9,1.183,.32,.71,.18)
 const key=new T.Group();lobby.add(key)
 put(key,0,0,0,.215,.133,.01,0x132941)
 letters(key,'603',0,0,.006,.18,.11,null)
 lighting(lobby,0,3.6,1.4,29,9)
 lighting(lobby,0,2.4,-1.5,9,5)
 // Room 603, with a wide window opposite the bed and a writing desk at its head.
 const R=(...args)=>put(room,...args)
 for(let j=-13;j<13;j++)R((j+.5)*.2,-.053,0,.198,.1,11,[0x926348,0xa17857,0x966c4c][(j+15)%3])
 R(0,3.05,0,5.3,.12,11,cream)
 for(const s of [-1,1]){
  R(s*2.58,1.5,0,.14,3,11,stone)
  R(s*2.48,2.91,0,.045,.04,10.8,glow)
  R(s*2.47,.065,0,.055,.13,10.8,oak)
  for(let j=0;j<11;j++)R(s*(2.44-j*.061),1.5,-3.75+.049*Math.cos(j*3),.078,3,.17,j%2?0xb5a99f:0xe2d5c7)
  R(s*1.52,1.5,-4,.044,3,.08,ink)
  R(s*2.43,.47,-4.4,.05,.94,.05,ink)
 }
 R(0,.92,-4.4,5,.035,.042,ink)
 R(0,.04,-4,5,.09,.08,ink)
 R(0,2.92,-4,5,.18,.12,oak)
 R(.64,.014,-.77,2.96,.026,3.52,0xb1a497)
 R(.84,.26,-.74,2.08,.42,2.33,oak)
 R(.84,.115,-.74,2.09,.024,2.34,glow)
 R(.84,.53,-.74,2.05,.24,2.29,0xe5dacc)
 R(.84,.66,-1.02,2.13,.18,1.87,0xfff6eb)
 for(const side of [-1,1]){
  R(.84+1.045*side,.606,-1.02,.051,.16,.94,0xf5ede7,ball)
 }
 for(let j=0;j<14;j++)R(.84+.99*Math.cos(j*7),.753,-.51-.61*(j%4)/4,.038,.009,.156,0xe6dfd5,ball).rotation.y=j*.7
 // A rolled duvet edge and contrasting runner across the foot.
 R(.84,.754,-.28,1.06,.067,.18,0xf7eede,ball)
 R(.84,.748,-1.55,2.14,.055,.64,0x5e6568)
 for(let j=0;j<26;j++)R(.84,.779,-1.84+.023*j,2.15,.006,.006,0x85837c)
 for(const x of [.37,1.3]){
  R(x,.743,.047,.49,.13,.338,0xfff8ee,ball).rotation.x=.12
  R(x,.864,.19,.456,.124,.29,cream,ball).rotation.x=.35
 }
 R(.84,.62,.48,2.26,1.22,.128,oak)
 R(.84,.77,.85,2.26,.076,.73,oak)
 for(const x of [-.23,1.91])R(x,.38,.85,.084,.76,.73,oak)
 R(.9,.45,1.34,.57,.12,.54,0x403e38)
 R(.9,.69,1.61,.57,.56,.087,0x504d48)
 for(const x of [.67,1.13])for(const z of [1.16,1.54])R(x,.21,z,.05,.42,.05,ink)
 R(.16,.827,.86,.47,.044,.33,0x314458).rotation.y=.17
 R(1.68,.97,.87,.094,.38,.094,bronze,new T.CylinderGeometry(1,.8,1,24))
 for(let j=0;j<9;j++)R(1.68+.085*Math.sin(j),1.27,.87+.045*Math.cos(j),.046,.19,.026,0x5d714a,ball).rotation.z=-.38*Math.sin(j)
 shade(room,2.17,1.53,-.15)
 shade(room,-.33,1.66,.45)
 lighting(room,-1,2.48,2.3,6,5)
 lighting(room,.63,.5,-1.98,1.2,2)
 R(-2.42,1.49,.18,.078,.95,1.54,0x151e28)
 plant(room,2,-2.96)
 room.add(door);door.position.set(-1.95,0,3.04)
 R(-2.25,1.5,3.04,.6,3,.14,stone)
 R(.97,1.5,3.04,3.12,3,.14,stone)
 R(-1.27,2.73,3.04,1.38,.54,.14,oak)
 put(door,.68,1.23,0,1.36,2.46,.09,0x67412d)
 for(let i=0;i<13;i++)put(door,.071+.1*i,1.23,.05,.005,2.45,.01,0x402819)
 put(door,1.19,1.1,.07,.11,.32,.042,ink)
 put(door,1.09,1.1,.12,.26,.034,.034,bronze)
 letters(door,'603',.68,1.62,.063,.54,.24,ink)
 const islands=new T.Group();scene.add(islands)
 for(let i=0;i<44;i++){
  const x=-460+i*22,y=9+6*Math.cos(i*.53)+4*Math.sin(i*1.8)
  put(islands,x,-18,-515+18*Math.sin(i),37,y,26,0x132134,ball)
 }
 for(let i=0;i<130;i++){
  const x=-270+i*4.1
  if(Math.abs(x-48)>63)put(islands,x,-16+Math.sin(i)*.7,-425+Math.sin(i)*26,.52,.38,.49,i%7?glow:0xff4322)
 }
 const sleeper=avatar(room)
 const cover=new T.SphereGeometry(1,64,40)
 const vertices=cover.attributes.position
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
  vertices.setXYZ(i,x, y+.033*Math.sin(34*x+3*z)*y+.025*Math.cos(z*23+x*5)*y,Math.tanh(z*2.4))
 }
 cover.computeVertexNormals()
 const quilt=R(.45,.765,-1.01,.61,.365,.91,0xfff4e5,cover)
 const lamps=[]
 room.traverse(o=>{if(o.isPointLight)lamps.push([o,o.intensity])})
 let clock=0
 return {scene,camera,draw(step,t,dt,aspect,pan=0,dawn=false){
  clock+=dt
  const smooth=T.MathUtils.smoothstep
  camera.aspect=aspect;camera.fov=aspect<1?67:58;camera.updateProjectionMatrix()
  checkin.visible=step===0;checkout.visible=step===5
  const bed=step===3||step===4
  const recline=step===3?smooth(t,.06,.64):1-smooth(t,.2,.93)
  const dim=step===3?smooth(t,.64,.99):step===4?1-smooth(t,0,.65):0
  for(const [lamp,power] of lamps)lamp.intensity=power*(1-.89*dim)
  sleeper.root.visible=quilt.visible=bed
  lobby.visible=step===0||step===5;room.visible=!lobby.visible
  const night=dawn?0:1
  sky.material.uniforms.night.value=sea.material.uniforms.night.value=night
  sea.material.uniforms.time.value=clock
  scene.fog.color.set(dawn?0xf4a079:0x39496b)
  light.intensity=dawn?1.6:step===4?.29+1.15*smooth(t,0,.83):.92-.63*dim
  const walk=smooth(t,0,.73)
  if(bed){
   guest.root.visible=false
   sleeper.root.rotation.set(0,0,0)
   sleeper(new V(),-Math.PI/2,0,'walk',dt,true,{inBed:true,sleep:step===3?smooth(t,.48,.68):1-smooth(t,.09,.24),seat:1-recline,resting:true})
   sleeper.root.rotation.x=1.39*recline
   const hip=sleeper.bones.Hips.getWorldPosition(new V())
   sleeper.root.position.set(.45,.89+.006*Math.sin(clock*2),-.66).sub(hip)
   quilt.position.z=-1.29+.13*recline
   quilt.scale.z=.68+.24*recline
   camera.position.set(-1.63+.26*recline,1.84+.33*recline,-1.93+.9*recline)
   camera.lookAt(.45,1.29-.36*recline,-.42)
  }else if(step===5){
   host(new V(.33,.105,-.78),Math.PI/2,0,'walk',dt,true)
   const leaving=smooth(t,.46,1),release=smooth(t,.04,.29),pull=smooth(t,.22,.55)
   key.visible=true
   key.position.set(.095,1.32-.216*release,.59-.31*release)
   key.rotation.x=-.36-1.21*release
   const handle=key.position.clone().add(new V(-.068,.045,.07))
   guest(new V(-.25,0,.89+2.31*leaving),Math.PI*(smooth(t,.36,.6)-.5),t>.46?1.4:0,'walk',dt,true,
    {arm:'Right',grip:1-smooth(t,.29,.42),handle})
   camera.position.set(.73+.45*pull,1.69,1.38+2.28*pull+2.1*leaving)
   camera.lookAt(.095-.22*pull,1.26,.4+.26*pull+2*leaving)
  }else if(step===0){
   host(new V(.33,.105,-.78),Math.PI/2,0,'walk',dt,true)
   guest(new V(-.25,0,3.45-2.45*walk),-Math.PI/2,t<.73?1.25:0,'walk',dt,true)
   key.visible=t>.62
   key.position.set(.12,1.165,.39*smooth(t,.62,.85))
   key.rotation.x=-.38
   camera.position.set(.38+.11*t,1.68,6.68-3.18*t)
   camera.lookAt(-.05,1.44,0)
  }else if(step===1){
   guest(new V(),0,0,'walk',dt,false)
   door.rotation.y=1.72*smooth(t,.05,.35)
   const enter=smooth(t,.21,1)
   camera.position.set(-1.27-.07*enter,1.49,4.91-4.73*enter)
   camera.lookAt(-1.27+1.18*enter,1.39-.37*enter,-2.55)
  }else{
   door.rotation.y=1.72
   const progress=smooth(t,0,.85)
   const z=.85-4.08*progress
   guest(new V(-1.04,0,z),-Math.PI/2,t<.85?1.36:0,'walk',dt,true)
   camera.position.set(-1.67+1.51*progress,1.51+.15*progress,3.01-6.37*progress)
   camera.lookAt(-.17+pan*1.9,1.12+.54*progress,-5)
  }
  sky.position.copy(camera.position)
 }}
}
