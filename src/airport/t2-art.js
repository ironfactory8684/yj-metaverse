import * as T from 'three'

const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const steel=new T.MeshStandardMaterial({color:0x343948,metalness:.44,roughness:.33})
const cube=new T.BoxGeometry()
function bar(parent,x,y,z,w,h,d,mat=steel){
 const m=new T.Mesh(cube,mat)
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
 return m
}

// Original light choreography. Strokes share the phase of their suspended letter.
function canopy(scene,time,glowScale){
 const g=new T.Group();g.position.set(0,2,2);scene.add(g)
 bar(g,0,27.8,0,18,.52,10)
 const strokes=[
  [[0,1,2,0],[1,0,0,2]],[[0,-1,2,0],[-1,0,0,2]],
  [[0,1,2,0],[-1,0,0,2],[0,-1,2,0]],
  [[0,1,2,0],[0,-1,2,0],[1,0,0,2],[-1,0,0,2]],
  [[-.5,0,0,2],[.25,0,1.5,0]],[[0,-.5,2,0],[0,.25,0,1.5]],
  [[0,.5,2,0],[0,-.25,0,1.5]],[[0,0,0,2]],[[0,0,2,0]]
 ]
 const mat=new T.ShaderMaterial({
  uniforms:{time},
  vertexShader:`uniform float time;varying vec3 light;
   void main(){
    vec3 p=instanceMatrix[3].xyz;
    float v=.5+.5*cos(.42*p.x+.39*p.z+.54*p.y+time*.82);
    float pulse=.5+.5*sin(.9*p.z-.74*p.y+time);
    light=mix(vec3(.23,.81,1.),vec3(.77,.26,1.),v);
    light=mix(light,vec3(1.,.73,.36),smoothstep(.63,1.,sin(time*.32+p.x*.15)));
    light=mix(light,vec3(1.),pulse*.54)*(.47+.65*pulse);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:'varying vec3 light;void main(){gl_FragColor=vec4(light,1.);}'
 })
 const o=new T.Object3D(),lines=[],lights=[],centres=[]
 for(let i=0;i<20;i++)for(let j=0;j<10;j++){
  const x=(i-9.5)*.87,z=j-4.5
  const bottom=16.9+.024*x*x+.067*z*z+.65*Math.sin(i*.38+j*.55)
  o.position.set(x,(27.6+bottom)/2,z);o.scale.set(.011,27.6-bottom,.011);o.updateMatrix()
  lines.push(o.matrix.clone())
  for(let k=0;k<5;k++){
   const y=bottom+1.62*k,angle=.6*Math.sin(13*i+53*j+21*k)
   centres.push(x,y,z)
   for(const [u,v,w,h] of strokes[(i*13+j*7+k*5)%strokes.length]){
    o.position.set(x+.204*u*Math.cos(angle),y+.204*v,z-.204*u*Math.sin(angle))
    o.rotation.y=angle;o.scale.set(.069+w*.204,.069+h*.204,.07);o.updateMatrix()
    lights.push(o.matrix.clone())
   }
  }
  o.rotation.y=0
 }
 for(const [list,m] of [[lines,steel],[lights,mat]]){
  const batch=new T.InstancedMesh(cube,m,list.length)
  list.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));g.add(batch)
 }
 const pos=new T.BufferGeometry()
 pos.setAttribute('position',new T.Float32BufferAttribute(centres,3))
 const glow=new T.ShaderMaterial({
  uniforms:{time,glowScale},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time,glowScale;varying float phase;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);
  phase=.5+.5*cos(.42*position.x+.39*position.z+.54*position.y+time*.82);
  gl_Position=projectionMatrix*p;gl_PointSize=clamp(glowScale/max(.1,-p.z),2.,115.);}`,
  fragmentShader:`varying float phase;void main(){vec2 v=gl_PointCoord-.5;
   gl_FragColor=vec4(mix(vec3(.1,.64,1.),vec3(.57,.16,1.),phase),.38*exp(-16.*dot(v,v)));}`
 })
 g.add(new T.Points(pos,glow))
 return g
}

// Each arm turns about its own suspension point. Children inherit the motion.
function balance(scene,x,z,scale){
 const root=new T.Group(),arms=[]
 root.position.set(x,27.7,z);root.scale.setScalar(scale);scene.add(root)
 const shades=[0x164cb1,0x203681,0x397bc3,0x67bcd6,0x213d9f].map(color=>new T.MeshPhongMaterial({color,shininess:48}))
 const forms=[new T.CylinderGeometry(1,1,.07,48).rotateX(Math.PI/2),new T.DodecahedronGeometry(1),new T.IcosahedronGeometry(1),new T.SphereGeometry(1,32,24)]
 let anchor=root
 for(let i=0;i<6;i++){
  const arm=new T.Group(),r=3.3-i*.25,s=i%2?-1:1
  bar(anchor,0,-1.55,0,.024,3.1,.024)
  arm.position.y=-3.1;anchor.add(arm);arms.push(arm)
  bar(arm,s*.26,0,0,r*2+.52,.064,.064)
  for(let k=0;k<2;k++){
   const u=k===0?s*(r+.5):-s*r,len=k===0?2:1.2
   bar(arm,u,-len/2,0,.024,len,.024)
   const shape=new T.Mesh(forms[k===0?0:1+i%3],shades[(i*2+k)%5])
   shape.position.set(u,-len,0);shape.scale.setScalar((k?1.02:1.33)-.055*i)
   arm.add(shape)
  }
  anchor=new T.Group();anchor.position.x=-s*.65;arm.add(anchor)
 }
 return t=>arms.forEach((a,i)=>{a.rotation.y=.84*i+.46*Math.sin(t*.17+i*2.24+z)})
}

function panorama(time){
 const canvas=document.createElement('canvas');canvas.width=8192;canvas.height=512
 const c=canvas.getContext('2d')
 let seed=317
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const gradient=c.createLinearGradient(0,0,0,400)
 ;['#081042','#552775','#df517b','#ffb467'].forEach((col,i)=>gradient.addColorStop(i/3,col))
 c.fillStyle=gradient;c.fillRect(0,0,8192,512)
 for(let j=0;j<5100;j++){
  c.fillStyle='rgba(246,237,255,'+random()+')'
  c.fillRect(random()*8192,random()*230,1+random()*3,2)
 }
 {
  const x=4380,y=142
  const halo=c.createRadialGradient(x,y,85,x,y,510)
  halo.addColorStop(0,'#ffae57cf');halo.addColorStop(1,'#f7566700')
  c.fillStyle=halo;c.fillRect(x-510,0,1020,434)
  c.fillStyle='#fff3b7';c.beginPath();c.arc(x,y,78,0,7);c.fill()
 }
 for(let k=0;k<3;k++){
  for(let x=0;x<8192;){
   const w=18+random()*67,h=30+(1+Math.cos(x*.003067))*random()*119+random()*70
   const top=396-h*(1-.2*k)
   c.fillStyle=['#684269','#302857','#0e1640'][k]
   c.fillRect(x,top,w,402-top)
   if(random()>.65){c.fillRect(x+w*.22,top-14,w*.56,15);c.fillRect(x+w/2,top-39,2,28)}
   for(let i=x+4;i<x+w-5;i+=7)for(let j=top+5;j<395;j+=10){
    if(random()<.48)continue
    c.fillStyle=random()<.6?'#ffbc6a':'#7ce6ff';c.fillRect(i,j,3,4)
   }
   x+=w+random()*8
  }
 }
 // A single illuminated cable-stayed span extends across the skyline.
 c.strokeStyle='#0a122e';c.lineWidth=14
 c.beginPath();c.moveTo(0,385);c.lineTo(8192,385);c.stroke()
 for(const x of [4830,5720]){
  c.fillStyle='#111531'
  c.fillRect(x-9,60,18,337)
  for(let j=1;j<=23;j++)for(const s of [-1,1]){
   c.strokeStyle=j%3?'#bbb8de':'#ffe8c1';c.lineWidth=1.6
   c.beginPath();c.moveTo(x,66+j*6);c.lineTo(x+s*(450-j*18),377);c.stroke()
  }
  c.fillStyle='#ffe3ae';c.fillRect(x-10,53,20,8)
 }
 for(let x=0;x<8192;x+=17){
  c.fillStyle=x%5?'#ff9d53':'#fff6b5';c.fillRect(x,379,7,4)
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=T.RepeatWrapping;map.anisotropy=4
 return new T.ShaderMaterial({
  uniforms:{time,map:{value:map}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float time;uniform sampler2D map;
   void main(){
    vec2 p=v;p.x+=.021*sin(time*.21);
    float d=max(0.,.22-p.y);
    float ripple=sin(315.*v.y+time*2.+sin(v.x*347.+time));
    p.y+=2.*d+ripple*d*.25;
    vec3 c=texture2D(map,p).rgb;
    if(d>0.)c*=.75+.21*ripple;
    float trail=fract(v.x*4.-time*.2);
    c+=vec3(.25,.72,1.)*exp(-100.*abs(v.y-.37-.08*sin(v.x*24.)))*pow(trail,5.);
    gl_FragColor=vec4(c,1.);
   }`
 })
}
export const stops=['한글 빛 조형물','푸른 모빌','출국장 미디어월']
export function artView(cam,index,t){
 const a=cam.aspect,phase=still?0:Math.sin(t*.16)
 if(index===0){
  cam.position.set(phase*(a<1?.4:2),16.2,13.4)
  cam.lookAt(0,23.6,2)
  cam.fov=Math.min(123,Math.max(67,2*Math.atan(.82/a)*180/Math.PI))
 }else if(index===1){
  cam.position.set(phase*(a<1?.2:1.6),18,24)
  cam.lookAt(0,22,33)
  cam.fov=Math.max(101,Math.min(120,2*Math.atan(.76/a)*180/Math.PI))
 }else{
  cam.position.set(48+phase*6,19.3,-14.5)
  cam.lookAt(66+phase*5,21.7,-29)
  cam.fov=a<1?68:52
 }
 cam.updateProjectionMatrix()
}
export function t2Art(scene){
 const time={value:0},glowScale={value:625},g=new T.Group();scene.add(g)
 canopy(g,time,glowScale)
 const east=balance(g,-3.5,33,.53),west=balance(g,3.5,34,.46)
 const walls=panorama(time)
 for(const sign of [-1,1]){
  const x=sign*59
  bar(g,x,21.96,-29,77.7,4.8,.6)
  const led=new T.Mesh(new T.PlaneGeometry(77.2,4.3),walls)
  led.position.set(x,21.96,-28.68);g.add(led)
  for(let j=-3;j<=3;j++)bar(g,x+j*12,24.7,-29,.12,1.16,.14)
 }
 return (t,visible)=>{
  g.visible=visible
  if(!visible)return
  glowScale.value=window.innerWidth<600?350:625
  time.value=still?0:t;east(time.value);west(time.value)
 }
}
