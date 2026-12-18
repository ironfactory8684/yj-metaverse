import * as T from 'three'
import {avatar} from '../player/avatar.js'

const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const cube=new T.BoxGeometry(),brass=new T.MeshStandardMaterial({color:0xdca654,metalness:.35,roughness:.26})
const lacquer=new T.MeshPhongMaterial({color:0x10121b,specular:0x9999aa,shininess:74})
const ivory=new T.MeshStandardMaterial({color:0xfff6e2})
function mesh(g,geo,material,x,y,z){
 const m=new T.Mesh(geo,material)
 m.position.set(x,y,z);g.add(m);return m
}
function box(g,m,x,y,z,w,h,d){
 const b=mesh(g,cube,m,x,y,z);b.scale.set(w,h,d);return b
}

// A layered coastal panorama. Reflect the same sky and islands in moving water.
function horizon(two){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=768
 const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,540)
 let seed=two?173:37
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const palette=two?['#03091f','#102768','#5e6eae','#eda593']:['#291f50','#a14465','#fe9360','#ffdda2']
 palette.forEach((color,i)=>sky.addColorStop(i/3,color))
 c.fillStyle=sky;c.fillRect(0,0,2048,768)
 if(two)for(let i=0;i<1600;i++){
  c.fillStyle='rgba(255,250,218,'+rand()+')'
  c.fillRect(rand()*2048,rand()*340,rand()*2,1.6)
 }
 const x=two?1280:776,y=two?224:294
 const glow=c.createRadialGradient(x,y,58,x,y,468)
 glow.addColorStop(0,two?'#badfff92':'#fff39ae0');glow.addColorStop(1,'#ffddaa00')
 c.fillStyle=glow;c.fillRect(0,0,2048,540)
 c.beginPath();c.arc(x,y,67,0,Math.PI*2);c.fillStyle=two?'#ecfbff':'#fff8cc';c.fill()
 for(let i=0;i<330;i++){
  const u=rand()*2048,v=rand()*320+62
  c.fillStyle='rgba(255,218,194,'+(.012+rand()*.04)+')'
  c.beginPath();c.ellipse(u,v,rand()*175,rand()*5,.015,0,Math.PI*2);c.fill()
 }
 for(let i=0;i<6;i++){
  c.beginPath();c.moveTo(0,570)
  let rough=0
  for(let u=0;u<=2048;u++){
   rough=rough*.985+(rand()-.5)*3
   const ridge=1+.48*Math.sin(u*.009+i*1.3)+.29*Math.cos(u*.019+i)+.11*Math.sin(u*.042+i)
   const height=(140-i*17)*ridge*(.14+.86*Math.min(1,Math.abs(u-x)/660))
   c.lineTo(u,465+i*13-height+rough)
  }
  c.lineTo(2048,570);c.fillStyle=two?'rgba(6,18,49,.52)':'rgba(39,21,52,.43)';c.fill()
 }
 const map=new T.CanvasTexture(canvas)
 return new T.ShaderMaterial({
  uniforms:{art:{value:map},time:{value:0},sun:{value:x/2048}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D art;uniform float time,sun;
   void main(){
    vec2 p=v;
    float d=max(0.,.30-p.y),t=time*.76;
    float w=sin(p.y*640.+t*4.+sin(p.x*35.+t))+sin(p.x*80.+p.y*424.-t*2.)*.53;
    if(d>0.)p+=vec2(w*.012*d,2.*d+w*.144*d);
    vec3 c=texture2D(art,p).rgb;
    if(d>0.){
     c*=.77-d*.8+w*.085;
     c+=vec3(1.,.83,.55)*exp(-abs(p.x-sun)*32.)*smoothstep(.36,1.46,w);
    }
    gl_FragColor=vec4(c,1.);
   }`
 })
}
function artist(group,soloist){
 const move=avatar(group)
 move.root?.traverse(m=>{
  if(!m.isSkinnedMesh)return
  const original=m.material,mat=m.material=original.clone()
  const fabric=soloist?'vec3(.035,.037,.055)':'vec3(.098,.41,.74)'
  mat.customProgramCacheKey=()=>'airport-'+fabric
  mat.onBeforeCompile=(shader,renderer)=>{
   original.onBeforeCompile(shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb=c*(1.+relief);',`
    float costume=(1.-step(.5,region))*(1.-smoothstep(1.23,1.32,rest.y))*
     (1.-smoothstep(.145,.185,abs(rest.x))*smoothstep(.86,.94,rest.y));
    c=mix(c,${fabric}*(.82+folds+.2*seam),costume);
    diffuseColor.rgb=c*(1.+relief);`)
  }
 })
 return move
}
function pool(group,x,z,w,d,shade){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{tint:{value:new T.Color(shade?0x160d18:0xffedd5)}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,'+(shade?'.71':'.27')+'*(1.-smoothstep(.04,.5,length(v-.5))));}'
 })
 const m=mesh(group,new T.PlaneGeometry(w,d),material,x,.421,z)
 m.rotation.x=-Math.PI/2;m.renderOrder=shade?2:1
 return m
}
function grand(stage,two){
 const g=new T.Group();stage.add(g)
 g.position.set(two?-1.45:0,0,0);g.rotation.y=-1.17
 const outline=new T.Shape()
 outline.moveTo(-.77,0);outline.lineTo(.77,0);outline.lineTo(.77,.68)
 outline.bezierCurveTo(.77,1.34,.11,1.12,.07,1.93)
 outline.bezierCurveTo(.04,2.42,-.77,2.4,-.77,1.95);outline.closePath()
 const shell=new T.ExtrudeGeometry(outline,{depth:.29,bevelThickness:.012,bevelSize:.012,bevelSegments:3})
 mesh(g,shell,lacquer,0,.72,0).rotation.x=-Math.PI/2
 const lid=mesh(g,shell,lacquer,0,1.39,0)
 lid.rotation.set(-Math.PI/2,0,.47,'ZXY');lid.scale.z=.093
 box(g,brass,.59,1.35,-.6,.026,.77,.026).rotation.z=-.18
 box(g,brass,0,1.024,-.64,1.41,.016,1.1)
 for(const [x,z] of [[-.64,-.12],[.64,-.12],[-.38,-1.94]]){
  box(g,lacquer,x,.38,z,.092,.68,.092)
  box(g,brass,x,.045,z,.11,.09,.12)
 }
 box(g,lacquer,0,.68,.09,1.55,.085,.24)
 box(g,lacquer,0,.425,.68,.66,.09,.37)
 for(const side of [-1,1])for(const z of [.54,.82])box(g,lacquer,side*.28,.2,z,.047,.4,.047)
 box(g,brass,0,.14,.07,.26,.05,.15)
 const keys=[]
 const white=new T.InstancedMesh(cube,ivory,52),black=new T.InstancedMesh(cube,lacquer,36)
 g.add(white,black)
 const o=new T.Object3D()
 let n=0
 for(let j=0;j<52;j++){
  const x=(j-25.5)*.026
  o.position.set(x,.744,.103);o.scale.set(.024,.045,.2);o.updateMatrix()
  white.setMatrixAt(j,o.matrix);keys.push(o.matrix.clone())
  if(j<51&&![1,4].includes(j%7)){
   o.position.set(x+.013,.782,.069);o.scale.set(.015,.037,.135);o.updateMatrix()
   black.setMatrixAt(n++,o.matrix)
  }
 }
 const play=artist(g,true),pos=new T.Vector3(0,0,.66)
 const pose={seat:1,bend:.08,keyboard:0}
 return (t,dt)=>{
  pose.keyboard=t
  play(pos,-Math.PI/2,0,'walk',dt,true,pose)
  for(let j=0;j<52;j++){
   const pressed=Math.abs(j-25-8*Math.sin(t*1.6))<1||Math.abs(j-33-5*Math.cos(t*2))<1
   keys[j].elements[13]=pressed?.728:.744;white.setMatrixAt(j,keys[j])
  }
  white.instanceMatrix.needsUpdate=true
 }
}

function mobile(g,two){
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([
  0,0,.29, -.65,.24,-.13, 0,0,-.19, 0,0,.29, 0,0,-.19, .65,.24,-.13,
  0,0,.29, 0,-.14,-.25, 0,0,-.19
 ],3))
 wing.computeVertexNormals()
 const birds=new T.InstancedMesh(wing,new T.MeshStandardMaterial({color:two?0x94dbfa:0xffcd77,side:T.DoubleSide,metalness:.25,roughness:.24}),48)
 const wire=new T.InstancedMesh(cube,lacquer,48)
 g.add(birds,wire)
 const o=new T.Object3D()
 return t=>{
  for(let i=0;i<48;i++){
   const x=(i%16-7.5)*.91,z=Math.floor(i/16)*1.15+.6
   const y=4.05+.6*z+1.01*Math.sin(x*.68+t*.59+z)
   o.position.set(x,y,z);o.rotation.set(.2*Math.cos(x+t),.6+Math.sin(i)*.4,.36*Math.cos(x*.68+t*.59+z))
   o.updateMatrix();birds.setMatrixAt(i,o.matrix)
   o.position.y=(y+10.7)/2;o.rotation.set(0,0,0);o.scale.set(.007,10.7-y,.007)
   o.updateMatrix();wire.setMatrixAt(i,o.matrix);o.scale.setScalar(1)
  }
  birds.instanceMatrix.needsUpdate=wire.instanceMatrix.needsUpdate=true
 }
}
export function culture(parent,two,floor,block,panel){
 if(floor!==1&&floor!==3)return
 const show=floor===1,x=show&&!two?0:-22,z=show?(two?-21:-18.25):16
 const name=show?(two?'그레이트홀 · 달빛의 춤':'밀레니엄홀 · 노을 소나타'):(two?'달빛 항로':'해질녘의 비행')
 const group=new T.Group();group.position.set(x,0,z);parent.add(group)
 const art=horizon(two),w=show?11:16,h=show?4.15:6,y=show?2.88:7
 const trim=new T.MeshBasicMaterial({color:two?0x9feaff:0xffd68a})
 box(group,lacquer,0,y,-.18,w+.38,h+.38,.34)
 mesh(group,new T.PlaneGeometry(w,h),art,0,y,.005)
 for(const side of [-1,1]){
  box(group,trim,0,y+side*(h/2+.06),.011,w+.12,.037,.045)
  box(group,brass,side*(w/2+.06),y,.011,.038,h+.16,.04)
 }
 if(!show){
  box(group,lacquer,0,10.6,1.6,16,.19,3.6)
  for(const u of [-6,0,6])box(group,lacquer,u,two?12.7:11.2,0,.045,two?4.3:1.4,.045)
  panel(x,9.62,z+.04,6,.54,['ICN   ART   ·   '+name],'#132439')
 }else{
  block(x,z+1.8,13,4.7)
  box(group,lacquer,0,.2,1.8,13,.4,4.7)
  box(group,trim,0,.28,4.16,12.94,.025,.025)
  for(let j=-29;j<=29;j++)box(group,brass,j*.21,.407,1.84,.203,.015,4.54)
  for(const side of [-1,1]){
   for(let j=0;j<11;j++)box(group,brass,side*(5.78+j*.074),2.94,.04,.04,5.4,.18)
   for(let j=0;j<4;j++){
    box(group,lacquer,side*5.16,3.8+j*.31,.39,.55,.29,.57)
    box(group,trim,side*5.16,3.72+j*.31,.68,.23,.01,.01)
   }
   box(group,lacquer,side*4.75,.65,3.45,.9,.42,.64).rotation.x=-.26
  }
  box(group,lacquer,0,5.48,.1,12.9,.68,.35)
  panel(x,5.47,z+.29,9,.57,[name+'    /    ICN   LIVE'],'#162034')
  for(let i=-4;i<=4;i++){
   box(group,lacquer,i*1.28,5.67,1.6,.23,.39,.38)
   box(group,trim,i*1.28,5.46,1.6,.19,.03,.3)
  }
  box(group,lacquer,0,5.91,1.6,12,.16,.18)
 }
 const flock=show?null:mobile(group,two)
 let piano,dance,shadow
 const performer=new T.Vector3()
 function animate(time,dt,px,pz){
  group.visible=Math.hypot(px-x,pz-z)<87
  if(!group.visible)return
  const t=still?0:time
  art.uniforms.time.value=t
  if(flock)return flock(t)
  const stageTime=t*(two?1:.8)
  if(!piano){
   const deck=new T.Group();group.add(deck);deck.position.set(0,.42,2.44)
   piano=grand(deck,two)
   const u=two?-1.45:0
   pool(group,u+.6,2.24,5.9,3.6,false)
   pool(group,u+.67,2.14,4.7,2.45,true)
   pool(group,u-.62,2.68,1.3,1.05,true)
   if(two){
    dance=artist(deck,false)
    pool(group,2,2.4,3.5,3.1,false)
    shadow=pool(group,2,2.4,1.32,.65,true)
   }
   const glow=new T.PointLight(two?0x9ebeff:0xffce92,34,9)
   glow.position.set(0,4.2,3);group.add(glow)
  }
  piano(stageTime,dt)
  if(dance){
   performer.set(2+.58*Math.sin(t*1.6),0,.32*Math.cos(t))
   shadow.position.set(performer.x,.421,performer.z+2.44)
   dance(performer,Math.PI/2+Math.sin(t*.8)*.57,still?0:.38,'walk',dt,true,{gesture:'dance',phase:t*Math.PI/5})
  }
 }
 return {name,x,z,animate,show}
}
