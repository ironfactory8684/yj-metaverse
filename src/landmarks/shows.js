import * as T from 'three'
import {avatar} from '../player/avatar.js'

const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
const tau=Math.PI*2
// Flowing light ribbons on LED panels. Each venue owns one animation clock.
function display(warm){
 return new T.ShaderMaterial({
  uniforms:{time:{value:0},warm:{value:warm?1:0}},side:T.DoubleSide,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 v;
   uniform float time,warm;
   float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.57)))*43758.54);}
   void main(){
    vec2 p=v*2.-1.;
    float t=time*.32;
    vec3 c=vec3(.004,.011,.043)*(1.5+p.y);
    for(int j=0;j<3;j++){
     float k=float(j),x=p.x*3.+t*(.32+k*.13)+k*3.;
     float u=x+.45*sin(2.*x+t)+.19*cos(x*3.1-t);
     float y=p.y-.42*sin(u+t*.7)-.16*sin(2.3*u-t)-.24*(k-1.);
     float f=.58+.22*sin(u*26.+t)+.12*cos(61.*u)+.08*sin(173.*u);
     float curtain=exp(-abs(y)*mix(5.,14.,warm))*smoothstep(-.08,.04,y)*f;
     float line=.0016/(.003+abs(y+.012*sin(47.*u)));
     vec3 cool=mix(vec3(.025,.94,.72),vec3(.45,.12,1.),.5+.5*sin(u+1.5*k));
     vec3 gold=mix(vec3(1.,.12,.015),vec3(1.,.69,.24),.5+.5*cos(u*2.));
     c+=mix(cool,gold,warm)*(curtain+line);
    }
    vec2 q=v*vec2(190.,96.);
    float h=hash(floor(q));
    c+=smoothstep(.972,1.,h)*exp(-50.*dot(fract(q)-.5,fract(q)-.5))*(.65+.34*sin(17.*h+t*3.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
}
const cube=new T.BoxGeometry()
function mesh(group,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z);group.add(m);return m
}
function box(g,mat,x,y,z,w,h,d){
 const m=mesh(g,cube,mat,x,y,z)
 m.scale.set(w,h,d);return m
}
const lit=color=>new T.MeshBasicMaterial({color})
const steel=new T.MeshStandardMaterial({color:0x303240,metalness:.48,roughness:.3})
const brass=new T.MeshStandardMaterial({color:0xba8544,metalness:.52,roughness:.23})
function concert(group,warm){
 const screen=display(warm),actors=[],beams=[]
 const keyLight=new T.PointLight(0xffead8,68,12,2)
 keyLight.position.set(0,4,3.5);group.add(keyLight)
 const bulb=lit(warm?0xffd4a0:0xbdffff)
 box(group,steel,0,2.8,-3.4,11.8,5.6,.3)
 mesh(group,new T.PlaneGeometry(11.5,5.32),screen,0,2.8,-3.22)
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   box(group,steel,s*6.15,1.83+j*.47,-2,.78,.45,.81)
   box(group,bulb,s*6.15,1.66+j*.47,-1.587,.38,.012,.01)
  }
  box(group,steel,s*5.6,.34,1.35,1.55,.63,.8).rotation.x=-.24
  for(const dz of [-3,-2.5])box(group,steel,s*6.1,3,dz,.11,6,.11)
 }
 for(const y of [5.8,6.24])box(group,steel,0,y,-2.6,12.7,.09,.11)
 for(let j=-12;j<=12;j++)box(group,steel,j*.5,6.02,-2.6,.055,.66,.06).rotation.z=j%2?.83:-.83
 const cone=new T.ConeGeometry(1.2,6.8,24,1,true)
 cone.translate(0,-3.4,0)
 for(let j=-3;j<=3;j++){
  const x=j*1.82
  box(group,steel,x,5.62,-2.5,.46,.42,.54)
  mesh(group,new T.SphereGeometry(.16,12,8),bulb,x,5.42,-2.28)
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{color:{value:new T.Color(j%2?0x6d95ff:0xffbe87)}},
   vertexShader:'varying float k;void main(){k=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float k;uniform vec3 color;void main(){gl_FragColor=vec4(color,.035+.29*k*k);}'
  })
  beams.push(mesh(group,cone,material,x,5.44,-2.32))
 }
 for(const i of [-1,0,1]){
  const rig=new T.Group();group.add(rig)
  const dance=avatar(rig)
  // Keep costume changes local to the performers.
  dance.root?.traverse(m=>{
   if(!m.isSkinnedMesh)return
   const original=m.material,mat=m.material=original.clone()
   const fabric=i===0?'1.4,.95,.3':warm?'.8,.12,.21':'.1,.83,1.1'
   mat.customProgramCacheKey=()=>'concert-'+fabric
   mat.onBeforeCompile=(shader,renderer)=>{
    original.onBeforeCompile(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('vec3(.75,.69,.59)','vec3('+fabric+')')
     .replace('vec3(.048,.092,.156)','vec3(.034,.028,.063)')
   }
  })
  rig.scale.setScalar(i===0?1.05:.98)
  actors.push({dance,i,p:new T.Vector3(),pose:{gesture:'dance',phase:0}})
 }
 return (t,dt)=>{
  screen.uniforms.time.value=t
  beams.forEach((m,i)=>m.rotation.set(-.49-.18*Math.sin(t+i),0,.44*Math.sin(t*.78+i*1.3)))
  for(const {dance,i,p,pose} of actors){
   pose.phase=t*(warm?1.6:2)*Math.PI/5+i*.055
   p.set(i*2.68+.32*Math.sin(t*2.2+i),0,.75-Math.abs(i)*1.38+.27*Math.sin(t*1.1))
   const beat=pose.phase*10
   const jump=Math.max(0,Math.sin(beat*.25)-.83)
   pose.air=jump>0?jump:0
   const footwork=reduced?0:.24+.46*Math.abs(Math.cos(beat*.5))
   dance(p,Math.PI/2+.32*Math.sin(t*1.1+i),footwork,'walk',dt,true,pose)
  }
 }
}

let theatre
export function outdoorShow(parent,x,z,height){
 const group=new T.Group()
 group.position.set(x,height,z);group.rotation.y=-Math.PI/2-.68
 parent.add(group)
 const canopy=new T.Group()
 canopy.position.copy(group.position);canopy.rotation.copy(group.rotation);parent.add(canopy)
 sailRoof(canopy)
 theatre={group,canopy}
}
export function updateOutdoorShow(x,z,t,dt,performing=true){
 if(!theatre)return
 const near=Math.hypot(x-6945,z-75)<320
 theatre.group.visible=near&&performing
 theatre.canopy.visible=!theatre.group.visible
 if(!theatre.group.visible)return
 theatre.update??=concert(theatre.group,true)
 theatre.update(reduced?0:t,dt)
}

// A reflected copy of the illuminated architecture sits below the tinted floor.
export function showHall(site){
 const arena=site.key==='inspire',scene=new T.Scene(),room=new T.Group()
 const color=arena?0x62dbff:0xffbc70,trim=lit(color),art=display(!arena)
 scene.background=new T.Color(0x050915)
 scene.fog=new T.FogExp2(0x060716,.021)
 scene.add(room,new T.HemisphereLight(0xcce0ff,0x482f3d,1.1))
 const light=new T.DirectionalLight(0xffe3c9,1.55)
 light.position.set(4,10,6);scene.add(light)
 for(const z of [-17,-6,6]){
  const glow=new T.PointLight(color,72,17,2)
  glow.position.set(0,5,z);scene.add(glow)
 }
 const tile=new T.MeshStandardMaterial({color:0x151727,transparent:true,opacity:.8,roughness:.22,metalness:.2})
 const floor=mesh(scene,new T.PlaneGeometry(24,44),tile,0,0,-8)
 floor.rotation.x=-Math.PI/2;floor.renderOrder=2
 const seam=lit(0x272945)
 for(let j=-5;j<=5;j++)box(scene,seam,j*2,.002,-8,.012,.004,44)
 for(let j=-14;j<=6;j++)box(scene,seam,0,.002,j*2,22,.004,.014)
 const wall=arena?steel:brass
 const ceiling=mesh(room,new T.PlaneGeometry(19,42),art,0,12,-8)
 ceiling.rotation.x=Math.PI/2
 box(room,steel,0,6,13,22,12,.3)
 mesh(room,new T.PlaneGeometry(17,8),art,0,6,12.8)
 for(const s of [-1,1]){
  box(room,steel,10*s,6,-8,.2,12,42)
  for(const y of [.15,3.9,4.15,11.85])box(room,trim,9.45*s,y,-8,.1,.05,42)
  for(let j=0;j<7;j++){
   const z=10-j*6
   const panel=new T.PlaneGeometry(5.78,7.32),uv=panel.attributes.uv
   for(let k=0;k<uv.count;k++)uv.setX(k,(j+(s<0?uv.getX(k):1-uv.getX(k)))/4)
   mesh(room,panel,art,9.56*s,8,z).rotation.y=-s*Math.PI/2
   for(const dx of [0,.28])box(room,wall,(9.42-dx)*s,6,z-3,.22,12,.25)
   box(room,wall,s*9.38,2,z,.35,3.76,5.42)
   box(room,trim,s*9.14,3.58,z,.09,.037,5.1)
   for(const offset of [-2,-1,0,1,2])box(room,steel,s*9.16,1.82,z+offset,.14,3.4,.93)
  }
  box(room,trim,s*7,.018,-8,.035,.018,42)
 }
 box(room,steel,0,6,-28,21,12,.3)
 mesh(room,new T.PlaneGeometry(19,10.8),art,0,6,-27.76)
 const fixture=new T.InstancedMesh(arena?cube:new T.SphereGeometry(.29,20,12),new T.MeshStandardMaterial({color:0xffffff,metalness:.37,roughness:.18,emissive:arena?0x15476b:0x783307}),156)
 const cables=new T.InstancedMesh(cube,steel,156)
 room.add(fixture,cables)
 const o=new T.Object3D()
 const lamps=Array.from({length:156},(_,i)=>{
  const ring=Math.floor(i/39),a=tau*(i%39+ring*.5)/39,r=2+ring*1.02
  fixture.setColorAt(i,new T.Color().setHSL(arena?.5+ring*.042:.055+.015*ring,.85,.68))
  return {a,ring,x:r*Math.sin(a),z:r*Math.cos(a)-4}
 })
 const mirror=room.clone()
 mirror.scale.y=-1;scene.add(mirror)
 // Reuse both instance buffers for the reflected chandelier.
 for(const source of [fixture,cables]){
  const copy=mirror.children[room.children.indexOf(source)]
  copy.instanceMatrix=source.instanceMatrix;copy.frustumCulled=source.frustumCulled=false
 }
 let dance
 if(arena){
  const stage=new T.Group();scene.add(stage)
  stage.position.set(0,.94,-20);stage.scale.setScalar(1.34)
  box(scene,steel,0,.46,-21,18,.92,10)
  box(scene,trim,0,.78,-15.98,17.7,.045,.045)
  dance=concert(stage,false)
 }else{
  const plinth=new T.CylinderGeometry(4.5,4.6,.4,96)
  mesh(scene,plinth,steel,0,.2,-4)
  for(const r of [2,3,4.4]){
   mesh(scene,new T.TorusGeometry(r,.026,8,100),trim,0,.42,-4).rotation.x=Math.PI/2
  }
 }
 const person=avatar(scene)
 function animate(clock,dt){
  const t=reduced?0:clock
  art.uniforms.time.value=t
  dance?.(t,dt)
  lamps.forEach(({a,ring,x,z},i)=>{
   const y=arena?7.6+1.34*Math.sin(a*3+t*.9+ring*.5)+.36*ring:4.45+2.12*Math.sin(a*2+t*.66+ring*.69)+.79*Math.cos(a*4-t)
   o.rotation.set(0,a,0);o.position.set(x,y,z)
   if(arena)o.scale.set(.28+ring*.14,1.85,.19)
   else o.scale.setScalar(1)
   o.updateMatrix();fixture.setMatrixAt(i,o.matrix)
   o.position.y=(12+y)/2;o.scale.set(.014,12-y,.014);o.updateMatrix();cables.setMatrixAt(i,o.matrix)
  })
  fixture.instanceMatrix.needsUpdate=cables.instanceMatrix.needsUpdate=true
 }
 return {scene,person,animate,show:true,depth:13,half:10,doors:[0],barriers:arena?[[0,-21,9,5]]:[[0,-4,4.6,4.6]],
  title:arena?'오로라 · 빛의 무대':'아트 스페이스 · 황금 물결',
  free:(x,z)=>Math.abs(x)<8.82&&z<12.45&&z>(arena?-15.5:-27)&&(arena||Math.hypot(x,z+4)>4.95)}
}

// Short original instrumental phrases, scheduled only after an explicit tap.
export function showMusic(hud){
 const button=document.createElement('button')
 button.id='showMusic';button.hidden=true
 button.style.cssText='position:absolute;right:3%;top:29%;padding:9px 14px;background:#10273de6;color:#fff;border-radius:24px;font-size:13px'
 hud.append(button)
 let ctx,mix,enabled=false,venue,last=-1
 function label(){
  button.textContent=enabled?'음악 끄기':'♫ 음악 듣기'
  button.setAttribute('aria-pressed',String(enabled))
 }
 label()
 button.onclick=()=>{
  if(!ctx){
   ctx=new AudioContext()
   mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination)
  }
  if(ctx.state==='suspended')ctx.resume()
  enabled=!enabled;label()
 }
 function tone(note,volume,duration,type='sine',kick=false){
  const t=ctx.currentTime,voice=ctx.createOscillator(),amp=ctx.createGain()
  voice.type=type
  voice.frequency.setValueAtTime(440*2**((note-69)/12),t)
  if(kick)voice.frequency.exponentialRampToValueAtTime(46,t+.1)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(volume,t+.009)
  amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
  voice.connect(amp).connect(mix)
  voice.start(t);voice.stop(t+duration+.01)
 }
 const roots=[45,41,48,43],melody=[12,19,24,28,26,19,16,19]
 let audible=false
 function fade(on){
  if(!ctx||on===audible)return
  audible=on;mix.gain.setTargetAtTime(on?.5:0,ctx.currentTime,.04)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)fade(false)})
 return (key,time,paused)=>{
  if(key!==venue){venue=key;last=-1;enabled=false;label()}
  button.hidden=!key||!window.AudioContext
  fade(enabled&&!paused&&!document.hidden)
  if(!audible)return
  const piano=key==='t1'||key==='t2',calm=key==='paradise'||piano,step=Math.floor(time*(piano?(key==='t1'?3.2:4):calm?2:key==='jin'?3.2:4))
  if(step===last)return
  last=step
  const root=roots[(step>>3)%4],minor=(step>>3)%4===0
  let offset=melody[step%8]
  if(minor&&offset%12===4)offset--
  tone(root+offset,.107,calm?1.65:.5)
  if(piano){
   tone(root+offset+12,.046,.47)
   tone(root+offset+19,.019,.22)
  }
  if(step%4===0){
   tone(root-12,.21,1.04,'triangle')
   for(const interval of [0,minor?3:4,7])tone(root+interval,.067,1.54)
  }
  if(!calm&&step%2===0)tone(48,.34,.23,'sine',true)
 }
}

// Four tensioned fabric bays. Local +Z faces the grass terraces.
function sailRoof(parent){
 const frame=new T.MeshStandardMaterial({color:0xe3e1d6,roughness:.64})
 const cloth=new T.MeshStandardMaterial({color:0xf7f6ec,roughness:.92,side:T.DoubleSide})
 const tube=new T.CylinderGeometry(1,1,1,10),up=new T.Vector3(0,1,0)
 function beam(a,b,r){
  const d=b.clone().sub(a),m=new T.Mesh(tube,frame)
  m.position.lerpVectors(a,b,.5);m.scale.set(r,d.length(),r)
  m.quaternion.setFromUnitVectors(up,d.normalize());m.castShadow=true;parent.add(m)
 }
 for(let j=0;j<5;j++){
  const x=(j-2)*3.3,h=7.1-.54*Math.abs(j-2)
  const tip=new T.Vector3(x,h,-3.1)
  beam(new T.Vector3(x,0,-3.1),tip,.1)
  beam(new T.Vector3(x,2.7,-3.1),new T.Vector3(x,4.6,.4),.064)
  beam(tip,new T.Vector3(x,4.95,2.7),.031)
  beam(new T.Vector3(x,4.6,-3.1),new T.Vector3(x,4.95,2.7),.076)
  if(j===4)break
  const g=new T.PlaneGeometry(1,1,16,16),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+.5,v=p.getY(i)+.5
   p.setXYZ(i,x+3.3*u,4.6+.35*v-.43*Math.sin(Math.PI*u)-.22*Math.sin(Math.PI*v),-3.1+5.8*v-.42*v*Math.sin(Math.PI*u))
  }
  g.computeVertexNormals()
  const sail=new T.Mesh(g,cloth)
  sail.castShadow=true;sail.receiveShadow=true;parent.add(sail)
 }
}
