import * as T from 'three'
import {airliner} from './airfield.js'

const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const pi=Math.PI
export const firstStops=['빛의 가락','투명 LED','전통문화 미디어월','자개 벤치']
const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
function painted(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'))
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function plane(scene,x,y,z,w,h,material,angle=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),material)
 m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);return m
}

// Twelve alternating rows, driven by continuous endpoints so neighbouring tips meet.
function strings(scene,box,block,time){
 box(37,2.92,-27.5,43,5.76,.38,0x151720)
 block(37,-27.5,43,.38)
 for(const y of [.16,5.68])box(37,y,-27.24,43,.075,.12,0x857464)
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(.39,.39))
 const grid=[]
 for(let j=0;j<12;j++)for(let i=0;i<166;i++)grid.push(i,j)
 geometry.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(grid),2))
 geometry.instanceCount=1992
 const mat=new T.ShaderMaterial({
  uniforms:{time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec2 cell;uniform float time;varying vec2 uvLocal;varying vec3 tint;
  void main(){
   float x=cell.x,y=cell.y,t=time*1.65;
   float wave=.5+.5*cos(x*.085-t+y*.5);
   float a=(mod(x,2.)-.5)*1.74*(.13+.86*wave);
   float s=sin(a),c=cos(a);
   vec2 r=position.xy;
   vec2 centre=vec2((x-82.5)*.25,(y-5.5)*.429+.066*sin(t+x*.17+y*.4));
   uvLocal=r;
   tint=mix(vec3(.24,.17,1.),vec3(.3,1.,.94),wave);
   tint=mix(tint,vec3(1.,.46,.17),smoothstep(.48,1.,sin(x*.058+y*.33+t*.5)));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(centre+mat2(c,s,-s,c)*r,0.,1.);
  }`,
  fragmentShader:`varying vec2 uvLocal;varying vec3 tint;
  void main(){
   float d=length(vec2(max(0.,abs(uvLocal.x)-.109),uvLocal.y));
   vec3 c=tint*(.54*exp(-d*27.)+.58*(1.-smoothstep(.016,.025,d)));
   c+=vec3(.73)*(1.-smoothstep(.004,.014,d));
   gl_FragColor=vec4(c,1.);
  }`
 })
 const bars=new T.Mesh(geometry,mat);bars.position.set(37,2.92,-27.26)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),22);scene.add(bars)
 const spill=plane(scene,37,.031,-25.7,42,3,new T.ShaderMaterial({
  uniforms:{time},vertexShader,transparent:true,depthWrite:false,
  fragmentShader:`varying vec2 v;uniform float time;void main(){
   gl_FragColor=vec4(mix(vec3(.25,.15,1.),vec3(.18,.97,1.),.5+.5*cos(v.x*14.-time)),.32*v.y*v.y);
  }`
 }))
 spill.rotation.x=-pi/2
}

function glass(scene,box,block,time){
 // Shallow perspective apron behind the luminous glazing.
 const sky=painted(1024,384,c=>{
  const sunset=c.createLinearGradient(0,0,0,384)
  ;['#122347','#53658f','#f6aa86','#4b5768'].forEach((col,i)=>sunset.addColorStop(i/3,col))
  c.fillStyle=sunset;c.fillRect(0,0,1024,384)
  for(let i=0;i<1024;i++){
   c.fillStyle='#283851';c.fillRect(i,217+14*Math.cos(i*.018)+7*Math.sin(i*.054),1,180)
   if(i%9===0){c.fillStyle=i%2?'#fff0a7':'#7ddaff';c.fillRect(i,249+i%3,3,2)}
  }
 })
 plane(scene,84,3,-30.3,23,6.1,new T.MeshBasicMaterial({map:sky}))
 box(84,5.94,-27,21,.1,6.7,0x495668)
 for(let j=-7;j<=7;j++)box(84+j*1.3,.21,-29.9,.19,.04,.04,j%2?0xffcd79:0x75ccf7)
 const {jet}=airliner(0x30527c)
 jet.scale.set(.26,.26,.093);jet.position.set(83,1.57,-27);scene.add(jet)
 box(84,.1,-27,22,.18,6.6,0x46586a)
 for(const sign of [-1,1])box(84+sign*10.5,3,-27,.34,6,6.8,0x41495a)
 block(84,-27,21,6.8)
 for(let j=-5;j<=5;j++)box(84+j*2.07,3,-23.58,.096,6,.14,0x748593)
 for(const y of [.4,3.12,5.83])box(84,y,-23.58,21,.135,.14,0xa1abb3)
 plane(scene,84,3.1,-23.62,20.7,5.48,new T.ShaderMaterial({
  uniforms:{time},vertexShader,transparent:true,depthWrite:false,
  fragmentShader:`varying vec2 v;uniform float time;
   void main(){
    vec2 size=vec2(518.,137.);
    vec2 p=(floor(v*size)+.5)/size;
    float light=0.;
    for(int i=0;i<14;i++){
     float j=float(i),u=fract(j*.381+time*(.016+.002*cos(j)));
     vec2 d=(p-vec2(u,.48+.31*sin(j*8.+time*.46)))*vec2(3.78,1.);
     float a=atan(d.y,d.x)+time*.42+j;
     float r=length(d)*(.73+.39*sin(j*3.));
     float petal=.074+.035*cos(5.*a);
     light+=1.-smoothstep(petal-.02,petal,r);
    }
    float dotMask=1.-smoothstep(.25,.5,length(fract(v*size)-.5));
    gl_FragColor=vec4(mix(vec3(.08,.17,.28),vec3(.64,.91,1.),min(light,1.)),.19+min(light,1.)*(.23+.56*dotMask));
   }`
 }))
}

function heritage(scene,box,block,time){
 const map=painted(3072,640,c=>{
  const sky=c.createLinearGradient(0,0,0,640)
  sky.addColorStop(0,'#0a2451');sky.addColorStop(1,'#42999a')
  c.fillStyle=sky;c.fillRect(0,0,3072,640)
  for(const side of [-1,1]){
   c.fillStyle=side<0?'#f05132':'#fff3ce'
   c.beginPath();c.arc(1536+side*470,119,64,0,2*pi);c.fill()
  }
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(0,640)
   for(let x=0;x<=3072;x+=2){
    const p=x-1536
    const peak=Math.pow(.5+.5*Math.cos(p*pi/300+j*.7),2)
    const y=385+j*50-(285-32*j)*peak*(.68+.32*Math.cos(p*pi/1536))+7*Math.sin(p*.068+j)+4*Math.cos(p*.18)
    c.lineTo(x,y)
   }
   c.lineTo(3072,640)
   c.fillStyle=['#216c82','#1f9183','#15575b','#173c51'][j];c.fill()
   c.strokeStyle='#ebc484';c.lineWidth=3;c.stroke()
   for(let k=1;k<14;k++){
    c.save();c.translate(0,7*k);c.strokeStyle='#ebe6ab45';c.lineWidth=1.35;c.stroke();c.restore()
   }
  }
  for(let j=0;j<6;j++)for(let i=0;i<=32;i++){
   const x=96*i+(j%2)*48,y=570+24*j
   for(let r=66;r>=8;r-=8){
    c.beginPath();c.arc(x,y,r,pi,2*pi);c.fillStyle='#144a69';c.fill()
    c.strokeStyle='#90d6cb';c.lineWidth=2;c.stroke()
   }
  }
  for(const side of [-1,1]){
   c.save();c.translate(1536+side*1190,574);c.scale(side,1)
   function pine(l,w,depth){
    c.strokeStyle='#9b3829';c.lineWidth=w;c.lineCap='round'
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-l);c.stroke()
    c.translate(0,-l)
    if(!depth){
     for(let k=0;k<8;k++){
      c.beginPath();c.ellipse(38*Math.sin(k*2),18*Math.cos(k*2),36,23,k*.7,0,2*pi)
      c.fillStyle=k%2?'#135947':'#0d483d';c.fill()
      c.strokeStyle='#9cbe69';c.lineWidth=1.8;c.stroke()
     }
     return
    }
    for(const i of [-1,1]){
     c.save();c.rotate(.16+i*.62);pine(l*.73,w*.68,depth-1);c.restore()
    }
   }
   pine(142,34,4);c.restore()
  }
 })
 map.wrapS=T.RepeatWrapping
 const mat=new T.ShaderMaterial({uniforms:{map:{value:map},time},vertexShader,
  fragmentShader:`varying vec2 v;uniform sampler2D map;uniform float time;
   void main(){
    vec2 p=vec2(6.*v.x+time*.009,v.y);
    p.x+=.003*sin(v.y*92.+time*1.6)*(1.-smoothstep(.09,.23,v.y));
    vec3 color=texture2D(map,p).rgb;
    color+=vec3(.21,.13,.04)*pow(max(0.,sin(p.x*6.283-time*.5)),12.)*.5;
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`})
 box(0,2.9,30.85,150.4,5.59,.35,0x161f2d)
 block(0,30.85,150.4,.35)
 plane(scene,0,2.9,30.65,150,5.28,mat,pi)
 for(const y of [.18,5.62])box(0,y,30.62,150,.044,.065,0xc5984c)
}

function benches(scene,box,block,seats){
 const shape=new T.Shape()
 shape.moveTo(-1.5,0);shape.lineTo(-.92,-.75);shape.lineTo(.92,-.75)
 shape.lineTo(1.5,0);shape.lineTo(.92,.75);shape.lineTo(-.92,.75);shape.closePath()
 const top=new T.ShapeGeometry(shape),uv=top.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/3,.5+uv.getY(i)/1.5)
 const shell=new T.ExtrudeGeometry(shape,{depth:.42,bevelSize:.014,bevelThickness:.014,bevelSegments:2})
 const base=new T.MeshPhongMaterial({color:0x14151a,shininess:72})
 const stripe=new T.MeshBasicMaterial({color:0xffe3a4})
 for(let k=0;k<3;k++){
  const map=painted(1024,512,c=>{
   c.fillStyle='#090f18';c.fillRect(0,0,1024,512)
   for(let j=-2;j<=2;j++){
    c.save();c.translate(512+j*208,256+Math.sin(j*2)*72)
    for(let i=0;i<14+k*2;i++){
     c.rotate(pi/(7+k))
     const gradient=c.createLinearGradient(0,0,115,0)
     gradient.addColorStop(0,'#80bfc1');gradient.addColorStop(.44,i%2?'#efc9c2':'#dcc499');gradient.addColorStop(1,'#fff5d9')
     c.beginPath();c.moveTo(6,0);c.bezierCurveTo(60,-28,100,-22,140,0);c.bezierCurveTo(82,17,65,23,6,0)
     c.fillStyle=gradient;c.fill();c.strokeStyle='#141b26';c.lineWidth=2;c.stroke()
    }
    c.restore()
   }
   for(let i=0;i<1900;i++){
    c.fillStyle='rgba(0,0,0,.3)';c.fillRect(i*103%1024,i*53%512,1.4,9)
   }
  })
  const pearl=new T.MeshPhysicalMaterial({map,roughness:.23,metalness:.16,iridescence:.88,iridescenceIOR:1.6,clearcoat:.86})
  for(let j=0;j<5;j++){
   const x=-81+(j-2)*3.02,z=-20+(k-1)*3.62+(j%2)*.54
   const angle=(j%2?1:-1)*.32
   const unit=new T.Group();unit.position.set(x,0,z);unit.rotation.y=angle;scene.add(unit)
   for(const [geometry,material,y] of [[shell,base,.018],[shell,stripe,.192],[top,pearl,.454]]){
    const m=new T.Mesh(geometry,material);m.rotation.x=-pi/2;m.position.y=y
    if(material===stripe)m.scale.set(1.012,1.012,.108)
    unit.add(m)
   }
   block(x,z,2.85,1.79)
   for(const s of [-1,1])seats.push({x:x+s*.47*Math.sin(angle),z:z+s*.47*Math.cos(angle),yaw:s*pi/2-angle})
  }
 }
}
export function firstArt(scene,box,block,seats){
 const time={value:0}
 strings(scene,box,block,time)
 glass(scene,box,block,time)
 heritage(scene,box,block,time)
 benches(scene,box,block,seats)
 return t=>{time.value=still?0:t}
}
export function firstView(cam,index,clock){
 const t=still?0:clock,drift=Math.sin(t*.17),portrait=cam.aspect<1
 const shots=[
  [20+drift*3,9.38,-22,33+drift*4,9.83,-27.5,portrait?68:50],
  [84+drift*1.75,9.05,portrait?-12:-15.5,84,9.65,-24,portrait?72:55],
  [25+drift*4,9.16,22.7,18+drift*3,9.94,30.7,portrait?63:52],
  [-77.7+drift,10.06,-14.5,-81,7.36,-18.52,portrait?73:53]
 ]
 const [x,y,z,u,v,w,fov]=shots[index]
 cam.position.set(x,y,z);cam.lookAt(u,v,w);cam.fov=fov;cam.updateProjectionMatrix()
}
