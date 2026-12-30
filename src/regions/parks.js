import {railSign} from '../landmarks/rail-layout.js'
import {platformShift} from '../landmarks/rail-layout.js'
import {entranceTruss,railPlaza,platform,lowerPromenade} from '../landmarks/rail-plaza.js'
import {lawnMaterial} from '../landmarks/history-materials.js'
import {historyExterior} from '../landmarks/history-building.js'
import {museumRise,museumAngle,parkingAndTickets} from '../landmarks/history-approach.js'
import {yongyuExterior} from '../landmarks/yongyu.js'
import {duration,bikeMotion} from '../transport/timetable.js'
import * as T from '../../node_modules/three/build/three.module.js'

import {angle,hill as height,rideAt,total} from '../player/walking.js'
import {crossing} from './sky-plaza-layout.js'
import {seaside} from './seaside.js'
import {cloud,shoreView,yongyu} from './coast-sites.js'
import {track} from '../transport/rail.js'
function railView(x,y,z,a,t,label){
 return [6780+x*Math.cos(angle)+z*Math.sin(angle),y,171-x*Math.sin(angle)+z*Math.cos(angle),a-angle,t,label]
}
export const railViews=[null,railView(-13,2.1,11,-.66,0,'레일바이크 승강장'),railView(-95,2,2,3.27,-.06,'해안 선로'),railView(-245,1.8,10,.42,-.02,'바닷길'),
 cloud.views[1],
 shoreView(1146,-49,3.4,1090,-44,6,'CAFE GEON'),
 shoreView(1236,-58,24,1150,-70,0,'물놀이장과 야외무대'),
 shoreView(1284,0,2.6,1258,.5,7,'경관폭포',track),
 shoreView(2490,14,23,2530,-48,0,'송산공원 테니스장'),
 shoreView(2755,-18,12,2796,0,0,'회차장',track),
 shoreView(1052,17,3.4,1030,70,0,'방파제')]
export {jinViews} from '../landmarks/jin-park.js'
import {jinPark} from '../landmarks/jin-park.js'
import {nearPath,pavilionWall,nearLine} from '../landmarks/jin-layout.js'
export function parks(scene,lotCar){
 const root=new T.Group()
 scene.add(root)
 const leaf=new T.TextureLoader().load('assets/textures/tree.webp')
 leaf.colorSpace=T.SRGBColorSpace
 const leaves=new T.MeshBasicMaterial({map:leaf,side:T.DoubleSide,alphaTest:.42})
 // Preserve the scanned leaf detail while tinting only foliage, not bark.
 const autumn=leaves.clone()
 autumn.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float green=smoothstep(.002,.045,diffuseColor.g-diffuseColor.b);
   float value=dot(diffuseColor.rgb,vec3(.35,.57,.08));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(value*1.62),green);
  `)
 }
 const crowns=[]
 const solid=new T.MeshStandardMaterial()
 let seed=83
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function site(x,z,rotation,build,parent=root){
  const group=new T.Group(),o=new T.Object3D(),batches=new Map()
  parent.add(group);group.position.set(x,0,z);group.rotation.y=rotation
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),pole=new T.CylinderGeometry(.5,.5,1,16)
  function box(x,y,z,w,h,d,c,ry=0,rz=0,g=cube,rx=0){
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,g===plane&&seasonal?'YXZ':'XYZ');o.updateMatrix()
   if(!batches.has(g))batches.set(g,[])
   batches.get(g).push([o.matrix.clone(),new T.Color(c)])
  }
  const seasonal=build===jinPark||build===terrace||build===lowerPromenade
  function tree(x,y,z,h){
   const color=new T.Color().setHSL(.21+rand()*.08,.23+rand()*.3,.58+rand()*.34)
   const a=rand()*3
   if(seasonal){
    const patch=Math.sin(x*.137+z*.07)+.75*Math.sin(z*.213-x*.045)+.35*Math.cos(4*a)
    const green=z>28||h<4
    color.set(green?(patch>.6?0xb5be61:0x778f51):patch>1.38?0xc34d28:patch>.54?0xffcf36:patch>-.23?0xccbb52:0x73904c)
    color.multiplyScalar(1.06+.25*Math.sin(a*9))
    crowns.push([x,z,h])
    // Angled, overlapping leaf clusters keep the crown visible from above.
    for(let j=0;j<3;j++){
     const t=a+j*2.094
     box(x+h*.095*Math.cos(t),y+h*(.67+j*.062),z+h*.095*Math.sin(t),
      h*.77,h*.79,1,color.clone().multiplyScalar(.78+j*.16),t,0,plane,1.13+j*.17)
    }
   }
   for(const r of [a,a+Math.PI/2])box(x,y+h*.49,z,h,h,1,color,r,0,plane)
  }
  function sign(text,x,y,z,w,h,rotation=0){
   const c=document.createElement('canvas');c.width=1024;c.height=256
   const ctx=c.getContext('2d')
   ctx.fillStyle='#242c2e';ctx.fillRect(0,0,1024,256)
   ctx.strokeStyle=ctx.fillStyle='#ffe8af';ctx.lineWidth=6;ctx.strokeRect(10,10,1004,236)
   ctx.textAlign='center';ctx.font='bold 172px serif';ctx.fillText(text,512,186,935)
   if(text==='CAFE  G E O N'){
   ctx.clearRect(0,0,1024,256);ctx.fillStyle='#151d2a';ctx.font='bold 135px sans-serif'
   ctx.fillText(text,512,170,987)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.25}))
   m.position.set(x,y,z);m.rotation.y=rotation;group.add(m)
  }
  function parkVehicle(x,z,angle,color,y=0){
   const o=lotCar(color)
   o.position.set(x,y,z);o.rotation.y=angle;group.add(o)
  }
  group.userData.jinReflection=build===jinPark||build===terrace||build===lowerPromenade
  build({box,tree,pole,sign,group,rand,parkVehicle})
  for(const [g,items] of batches){
   const m=new T.InstancedMesh(g,g===plane?(seasonal?autumn:leaves):solid,items.length)
   items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
   m.castShadow=true;m.receiveShadow=true;group.add(m)
  }
  return group
 }
 const grounds=site(7102,23,0,terrace)
 site(7102,23,0,jinPark)
 site(6844,121,museumAngle,args=>historyExterior(args,museumRise))
 site(7102,23,0,parkingAndTickets)
 site(7102,23,0,railPlaza)
 site(7102+railSign.x,23+railSign.z,railSign.r,entranceTruss)
 site(7102,23,0,lowerPromenade)
 // Soft contact shade on the grass remains visible outside the live shadow map.
 const lawn=grounds.children.find(o=>o.name==='jin-lawn').geometry
 const shade=new Float32Array(lawn.attributes.position.count),tint=lawn.attributes.color
 for(const [x,z,h] of crowns){
  const cx=(x+369+h*.15)/1.5,cz=(z+183+h*.17)/1.5,r=h*.39
  for(let j=Math.max(0,Math.floor(cz-r));j<=Math.min(220,cz+r);j++)
   for(let i=Math.max(0,Math.floor(cx-r));i<=Math.min(312,cx+r);i++){
    const k=j*313+i,d=((i-cx)**2+(j-cz)**2)/(r*r)
    shade[k]=Math.max(shade[k],.56*Math.max(0,1-d)**2)
   }
 }
 for(let i=0;i<tint.count;i++){
  const f=1-shade[i]
  tint.setXYZ(i,tint.getX(i)*f,tint.getY(i)*f,tint.getZ(i)*f)
 }
 site(6780+platformShift*Math.cos(angle),171-platformShift*Math.sin(angle),angle,railway)
 root.update=seaside(site,()=>root.crossingClosed)
 // The west-side annex is outside the eastern coast visibility bounds.
 root.yongyu=site(yongyu.x,yongyu.z,yongyu.r,yongyuExterior,scene)
 const bike=site(0,0,0,({box,pole})=>{
  bikeModel(box,pole,0,0,0x8abe4a)
  box(1.39,1.02,0,.14,.47,1.7,0x8abe4a)
  box(1.4,1.26,0,.16,.05,1.72,0xffd776)
  for(const z of [-.68,.68])box(1.33,1.38,z,.055,.33,.055,0x54585b)
  box(1.33,1.53,0,.055,.055,1.43,0x4a4f51)
  for(const z of [-.4,.4])box(1.33,1.53,z,.078,.078,.33,0x231f1c)
 })
 const fleet=[bike]
 root.updateFleet=(now,cx,cz,departures,motions)=>{
  let used=0,near=false
  function place(d){
   if(Math.abs(Math.min(d,total-d)-crossing)<24)near=true
   const {x,z,yaw}=rideAt(d)
   if(Math.hypot(x-cx,z-cz)>350)return
   if(!fleet[used]){
    const copy=bike.clone()
    root.add(copy);fleet.push(copy)
   }
   const car=fleet[used++]
   car.visible=true;car.position.set(x,0,z);car.rotation.y=-yaw
  }
  let parked=true
  for(const key of Object.keys(departures)){
   const elapsed=now-Number(key)
   if(elapsed>=duration)continue
   const d=bikeMotion(key,now,motions).distance
   if(d<3.6)parked=false
   place(d)
  }
  if(parked)place(0)
  root.crossingClosed=near
  for(let i=used;i<fleet.length;i++)fleet[i].visible=false
 }
 return root
}

function terrace({box,tree,pole,sign,group,rand}){
 // Flatten the crest and taper the wooded bank down to the OSM shore.
 const hill=new T.PlaneGeometry(468,330,312,220).rotateX(-Math.PI/2).translate(-135,0,-18)
 const pos=hill.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=height(x,z)
  pos.setY(i,y<0?y*7:y)
  hill.attributes.uv.setXY(i,x/3.6,z/3.6)
  colors.push(...new T.Color(0x697940).lerp(new T.Color(0xc5a961),.48+.27*Math.sin(x*.104+z*.08)+.22*Math.cos(z*.19-x*.035)).multiplyScalar(.69+rand()*.44).toArray())
 }
 hill.setAttribute('color',new T.Float32BufferAttribute(colors,3));hill.computeVertexNormals()
 const bank=new T.Mesh(hill,lawnMaterial())
 bank.name='jin-lawn';bank.receiveShadow=true;group.add(bank)
 for(let i=0;i<660;i++){
  const x=rand()*380-305,z=rand()*113-57,y=height(x,z)
  if(x< -276+.68*z&&z> -42||Math.abs(x)<19&&z> -35)continue
  if(x> -143&&x< -37&&z> -53&&z<26)continue
  if(y<0||Math.hypot(x-17,z+45)<8||x>-35&&x<39&&z>-17||nearPath(x,z,5)||Math.hypot(x+51,z+40)<21||Math.hypot(x+157,z-52)<34)continue
  tree(x,y-1,z,6+rand()*10)
 }
 for(let i=0;i<96;i++){
  const x=-153+(i*17.4)%98,z=-53+(i*7.17)%67
  if(nearPath(x,z,4)||Math.hypot(x+51,z+40)<22||Math.sin(x*.2+z*.07)<-.1)continue
  tree(x,height(x,z)-.4,z,6+3*Math.cos(i))
 }
 for(let i=0;i<280;i++){
  const x=-136+rand()*185,z=23+rand()*26
  if(nearPath(x,z,4)||nearLine(pavilionWall,x,z,4)||z>46-x*.14||x< -68&&z<32||x>29&&z>32)continue
  tree(x,height(x,z)-.42,z,4+rand()*6)
 }
 for(let i=0;i<530;i++){
  const x=rand()*77-39,z=30+rand()*27
  if(nearPath(x,z,3)||nearLine(pavilionWall,x,z,2)||z>46-x*.16)continue
  tree(x,height(x,z)-.46,z,1.2+rand()*2.6)
 }
 // Meadow copses and the wooded crest along the seaward side.
 for(let i=0;i<145;i++){
  const x=-145+(i*13.347)%117,z=-46+(i*7.47)%85
  if(z<23&&Math.cos(.16*x+.12*z)<.05||nearPath(x,z,4.3)||Math.hypot(x+51,z+40)<20||Math.hypot(x+157,z-52)<35)continue
  tree(x,height(x,z)-.24,z,5+3*Math.abs(Math.sin(i)))
 }
 box(0,16,3,34,.15,20,0xc6b89e)
 // Pale stone apron north of Taepyeongnu.
 box(0,15.99,-19,32,.17,24,0xd0cbbd)
 for(let row=0;row<48;row++)for(let j=0;j<27;j++){
  const x=-15.6+j*1.2+(row%2)*.6
  box(x,16.078,-30.75+row*.5,1.188,.015,.49,[0xb3b1a6,0xbdbbb1,0xb7b8b2,0xc3bfb6][(j*17+row*23+j*row)%4])
 }
 for(let i=1;i<pavilionWall.length;i++){
  const [x,z]=pavilionWall[i-1],[u,v]=pavilionWall[i]
  const d=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x),count=Math.ceil(d/3.25),w=d/count
  for(let j=0;j<count;j++){
   const t=(j+.5)/count,a=x+(u-x)*t,b=z+(v-z)*t,y=height(a,b)
   box(a,y-1.39,b,w+.14,2.9,.96,0x696861,yaw)
   for(let r=0;r<9;r++){
    const cols=Math.max(2,Math.round(w/.34))
    for(let k=0;k<cols;k++){
     if(r>=3&&r<=6&&k%3===1&&w>1.4)continue
     const q=((k+.5)/cols-.5)*w
     box(a+q*Math.cos(yaw),y+.063+r*.118,b-q*Math.sin(yaw),w/cols-.008,.11,.64,[0x474443,0x4e4946,0x383735][(r+k+6)%3],yaw)
    }
   }
   box(a,y+1.15,b,w+.035,.18,.86,0xcfc6b3,yaw)
  }
 }
 const red=0x792c23,jade=0x214e40,tile=0x252830
 for(const x of [-6,-2,2,6])for(const z of [-3.4,3.4]){
  box(x,17.51,z,.83,2.96,.83,0xc2beb4)
  box(x,16.25,z,1.05,.35,1.05,0xa8a59e)
  box(x,18.79,z,1.05,.4,1.05,0xb0afa7)
 }
 for(let i=0;i<20;i++){
  const x=-13.84+i*.33,y=16.08+.156*i
  box(x,y-.08,0,.35,.16,3,0x894930)
  for(const s of [-1,1]){
   box(x,y+.84,s*1.53,.41,.1,.11,red,0,.44)
   if(i%3===0)box(x,y+.4,s*1.53,.1,.9,.1,red)
  }
 }
 box(0,18.92,0,15.1,.46,8.65,0x693b28)
 const baseBox=box
 function upper(x,y,z,...args){baseBox(x,y+2.51,z,...args)}
 for(let i=-24;i<=24;i++)upper(i*.29,16.64,0,.28,.1,8,0x995d39)
 for(const x of [-6,-2,2,6])for(const z of [-3.4,3.4]){
  upper(x,16.9,z,.86,.5,.86,0x99978e,0,0,pole)
  upper(x,18.86,z,.54,3.6,.54,red,0,0,pole)
  for(let i=0;i<4;i++)upper(x,20.2+i*.22,z,.8+i*.32,.23,.85+i*.49,[jade,red,0x58927d,jade][i])
 }
 for(const z of [-3.4,3.4]){
  for(let i=0;i<4;i++)upper(0,20.45+i*.19,z,15,.19,.48,[red,jade,0xe1aa56,jade][i])
  for(let i=-20;i<=20;i++)upper(i*.3,17.1,z,.085,.88,.085,red)
  for(const x of [-4,0,4])upper(x,17.52,z,4.3,.12,.15,red)
 }
 // Swept hip roof with raised corners, individual tile rolls and painted rafters.
 for(const side of [-1,1])for(let i=0;i<25;i++){
  const t=i/24,w=5.2+4*t,z=side*5.8*t,y=24.2-5.2*t+2.3*t*t
  for(let j=-29;j<=29;j++){
   const u=j/29,lift=.86*t*u**6
   upper(w*u,y+lift,z,w/28,.24,.4,j%2?tile:0x414956,0,0,undefined,side*(.8-.7*t))
   if(i===24){
    upper(w*u,y+lift-.23,z,w/28,.23,.33,j%2?jade:0xc08441)
    upper(w*u,y+lift-.4,z-side*.53,.17,.16,1.4,j%2?0x37655a:0xd4dfc3)
   }
  }
 }
 for(const side of [-1,1]){
  for(let j=-30;j<=30;j++){
   const u=j/30,lift=.86*u**6,x=u*9.2
   upper(x,21.34+lift,side*5.9,.21,.52,.21,tile,0,0,pole,Math.PI/2)
   upper(x,21.34+lift,side*6.17,.15,.025,.15,0x646456,0,0,pole,Math.PI/2)
   upper(x,20.97+lift,side*5.98,.107,.033,.107,0xe5cc94,0,0,pole,Math.PI/2)
  }
  for(let j=-7;j<=7;j++){
   upper(j,17.15,side*3.68,.125,1.07,.125,red)
   upper(j,17.71,side*3.68,.16,.08,.16,0x432f24)
  }
  for(const y of [16.89,17.24,17.57])upper(0,y,side*3.68,14.6,.1,.125,red)
  for(const x of [-6,-2,2,6]){
   for(let k=-2;k<=2;k++)upper(x+.33*k,20.47+.08*Math.abs(k),side*3.95,.23,.29,1.41,k%2?0x81352c:jade)
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<24;i++)upper(s*6.1,21.3+i*.12,0,.22,.14,8.5-i*.35,red)
  for(let i=0;i<16;i++)upper(s*(6.1+i*.19),21.84-i*.045,0,.28,.2,8.4+i*.18,tile)
 }
 upper(0,24.5,0,11,.48,.48,tile)
 sign('太 平 樓',0,22.87,4.62,3.6,1.1)
 // Gun carriages flanking the pavilion, facing the channel.
 for(const x of [-11,11]){
  box(x,16.49,7,1.42,.54,2.1,0x563421)
  for(const side of [-1,1]){
   box(x+side*.55,16.85,7,.19,.58,1.7,0x72452b)
   for(const z of [6.4,7.6])box(x+side*.74,16.38,z,.57,.18,.57,0x342e27,0,1.57,pole)
  }
  for(const [z,r,len] of [[7.4,.55,2.85],[6.1,.68,.33],[7,.62,.12],[8.78,.65,.22],[8.9,.43,.025]])
   box(x,17.1+(z-7)*.14,z,r,len,r,z===8.9?0x08090a:0x252d30,0,0,pole,1.43)
 }
 for(const side of [-1,1])for(let i=-17;i<=17;i++){
  const x=i*.39
  upper(x,19.95,side*3.45,.31,.26,.61,i%2?jade:0x973b24)
  upper(x,19.95,side*3.78,.15,.15,.05,0xf0b551,0,.785)
 }
 sign('太 平 樓',0,22.87,-4.62,3.6,1.1,Math.PI)
}

function railway(tools){
 const {box,pole}=tools
 platform(tools)
 for(const x of [-22,-17,-12,-7,-2,12])for(const z of [-2,2]){
  bikeModel(box,pole,x,z,z>0?0x8abe4a:0x83b44b)
 }
}
function bikeModel(box,pole,x,z,paint){
  const steel=0x495153,cream=0xffe7b4
  box(x,.63,z,2.8,.2,1.73,paint)
  for(const i of [-1,1])for(const j of [-1,1]){
   box(x+i,.46,z+j*.72,.34,.12,.34,steel,0,0,pole,Math.PI/2)
   box(x+i,1.48,z+j*.8,.055,1.8,.055,steel)
   box(x+i*.66,1,z+j*.38,.54,.15,.65,0x392d29)
   box(x+i*.66-(z===0?1:Math.sign(z))*.25,1.28,z+j*.38,.12,.6,.65,0x53392c)
  }
  for(let i=-6;i<=6;i++)box(x,2.64-i*i*.009,z+i*.16,2.62,.068,.18,cream,0,0,undefined,i*.11)
 }
