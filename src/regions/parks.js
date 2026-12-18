import {yongyuExterior} from '../landmarks/yongyu.js'
import {duration,bikeMotion} from '../transport/timetable.js'
import * as T from '../../node_modules/three/build/three.module.js'

import {angle,hill as height,rideAt} from '../player/walking.js'
import {seaside} from './seaside.js'
import {cloud,yongyu} from './coast-sites.js'
import {track} from '../transport/rail.js'
function railView(x,y,z,a,t,label){
 return [6780+x*Math.cos(angle)+z*Math.sin(angle),y,171-x*Math.sin(angle)+z*Math.cos(angle),a-angle,t,label]
}
function lookoutView(d,b,y,target,offset,h,label){
 const p=track(d,b),q=track(target,offset)
 return [p.x,y,p.z,Math.atan2(q.z-p.z,q.x-p.x),.045+(h-y)/Math.hypot(q.x-p.x,q.z-p.z),label]
}
export const railViews=[null,railView(-13,2.1,11,-.66,0,'레일바이크 승강장'),railView(-95,2,2,3.27,-.06,'해안 선로'),railView(-245,1.8,10,.42,-.02,'바닷길'),
 cloud.views[1],
 lookoutView(1014,-6,3,1032,-36,5,'CAFE GEON'),
 lookoutView(1114,-165,82,1110,-56,0,'물놀이장과 야외무대'),
 lookoutView(1191,1.8,2.45,1225,0,5,'경관폭포'),
 lookoutView(2490,14,23,2530,-48,0,'송산공원 테니스장'),
 lookoutView(2755,-18,12,2796,0,0,'회차장')]
export {jinViews} from '../landmarks/jin-park.js'
import {jinPark} from '../landmarks/jin-park.js'
import {nearPath} from '../landmarks/jin-layout.js'
export function parks(scene,lotCar){
 const root=new T.Group()
 scene.add(root)
 const leaf=new T.TextureLoader().load('assets/textures/tree.png')
 leaf.colorSpace=T.SRGBColorSpace
 const leaves=new T.MeshBasicMaterial({map:leaf,side:T.DoubleSide,alphaTest:.42})
 const solid=new T.MeshStandardMaterial()
 let seed=83
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function site(x,z,rotation,build,parent=root){
  const group=new T.Group(),o=new T.Object3D(),batches=new Map()
  parent.add(group);group.position.set(x,0,z);group.rotation.y=rotation
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),pole=new T.CylinderGeometry(.5,.5,1,16)
  function box(x,y,z,w,h,d,c,ry=0,rz=0,g=cube,rx=0){
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
   if(!batches.has(g))batches.set(g,[])
   batches.get(g).push([o.matrix.clone(),new T.Color(c)])
  }
  function tree(x,y,z,h){
   const color=new T.Color().setHSL(.21+rand()*.08,.23+rand()*.3,.58+rand()*.34)
   const a=rand()*3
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
  function parkVehicle(x,z,angle,color){
   const o=lotCar(color)
   o.position.set(x,0,z);o.rotation.y=angle;group.add(o)
  }
  build({box,tree,pole,sign,group,rand,parkVehicle})
  for(const [g,items] of batches){
   const m=new T.InstancedMesh(g,g===plane?leaves:solid,items.length)
   items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
   m.castShadow=true;m.receiveShadow=true;group.add(m)
  }
  return group
 }
 site(7102,23,0,terrace)
 site(7102,23,0,jinPark)
 site(6780,171,angle,railway)
 root.update=seaside(site)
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
  let used=0
  function place(d){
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
  for(let i=used;i<fleet.length;i++)fleet[i].visible=false
 }
 return root
}

function nearPathOpening(x,z){
 const junctions=z>0?[-280,-225,-171,-110,-51,-17]:[-207,-171,-51,-17]
 return junctions.some(t=>Math.abs(t-x)<3.6)
}
function terrace({box,tree,pole,sign,group,rand}){
 // Flatten the crest and taper the wooded bank down to the OSM shore.
 const hill=new T.PlaneGeometry(414,198,276,132).rotateX(-Math.PI/2).translate(-108,0,12)
 const pos=hill.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=height(x,z)
  pos.setY(i,y)
  colors.push(...new T.Color(y===16?0x849454:0x66783e).multiplyScalar(.68+rand()*.52).toArray())
 }
 hill.setAttribute('color',new T.Float32BufferAttribute(colors,3));hill.computeVertexNormals()
 const bank=new T.Mesh(hill,new T.MeshLambertMaterial({vertexColors:true}))
 bank.receiveShadow=true;group.add(bank)
 for(let i=0;i<660;i++){
  const x=rand()*380-305,z=rand()*113-57,y=height(x,z)
  if(y<0||x>-35&&x<39&&z>-17||nearPath(x,z,5)||Math.hypot(x+51,z+40)<21||Math.hypot(x+151,z-42)<34)continue
  tree(x,y-1,z,6+rand()*10)
 }
 for(let i=0;i<530;i++){
  const x=rand()*77-39,z=30+rand()*27
  if(nearPath(x,z,3))continue
  tree(x,height(x,z)-.46,z,1.2+rand()*2.6)
 }
 for(let x=-302;x<-14;x++){
  const y=Math.max(0,height(x,0)),rise=Math.max(0,height(x+1,0))-y
  box(x+.5,y+rise/2-.02,0,1.01,.2,5,0xc5ae8b,0,Math.atan(rise))
  for(const z of [-2.46,2.46]){
   box(x+.5,y+rise/2+.11,z,1.01,.18,.18,0x846448,0,Math.atan(rise))
   if(nearPathOpening(x,z))continue
   if(x%4===0)box(x,y+.52,z,.14,1,.14,0x704834)
   box(x+.5,y+rise/2+1,z,1.02,.1,.13,0x915d34,0,Math.atan(rise))
  }
 }
 for(const x of [-288,-196,-96]){
  const y=height(x,0)
  box(x,y+1.2,-2.8,.16,3,.16,0x563e29)
  sign('태평루  ↑  '+(-x)+' m',x-.13,y+2,-2.74,3.6,.79,-1.1)
 }
 box(0,16,3,34,.15,20,0xc6b89e)
 const stone=[0x918d82,0xaca89c,0x827f76,0xb6b1a5]
 for(let r=-2;r<8;r++)for(let j=-25;j<=25;j++)
  box(j*1.3+r%2*.65,12.45+r*.47,26-r*.1,1.275,.449,4,stone[Math.floor(rand()*4)])
 for(let j=-10;j<=10;j++){
  const x=j*3.04
  for(let r=0;r<7;r++)for(let k=-2;k<=2;k++){
   if(r>=2&&r<=4&&k===0)continue
   box(x+k*.58,16.19+r*.156,24.6,.567,.146,.93,stone[(r+k+2)%4])
  }
  box(x,17.24,24.6,3.01,.18,1.17,0xcbc6ba)
 }
 box(0,16,16.3,56,.15,5,0xd5b393)
 const red=0x993c25,jade=0x24605a,tile=0x303843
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
 for(const s of [-1,1]){
  for(let i=0;i<24;i++)upper(s*6.1,21.3+i*.12,0,.22,.14,8.5-i*.35,red)
  for(let i=0;i<16;i++)upper(s*(6.1+i*.19),21.84-i*.045,0,.28,.2,8.4+i*.18,tile)
 }
 upper(0,24.5,0,11,.48,.48,tile)
 sign('太 平 樓',0,22.87,4.62,3.6,1.1)
 for(let i=0;i<320;i++){
  const x=rand()*112-60,z=60-Math.max(0,x-20)*.5+rand()*4
  box(x,rand()*.44-.42,z,1+rand(),1.3,1.6,stone[i%4],rand()*3,rand())
 }
}

function railway({box,tree,pole,sign,rand}){
 const steel=0x495153,wood=0x754833,cream=0xffe7b4
 box(21,1.68,-3,7,3.5,7,0xe1ddce)
 box(21,3.49,-3,8,.27,8,steel)
 for(const x of [19,21,23]){
  box(x,1.67,.57,1.77,1.44,.16,0x375467)
  box(x,.94,.77,1.86,.12,.55,wood)
 }
 sign('매 표 소',21,2.92,.68,4,.83)
 box(1,.2,-.05,32,.44,1.96,0xbaa488)
 for(let x=-14;x<=16;x+=5){
  box(x,2,0,.19,3.7,.19,steel)
  box(x,3.8,0,.15,.19,8,steel)
 }
 for(let i=-12;i<=12;i++)box(1,4.5-.006*i*i,i*.35,32,.12,.4,i%3?cream:0xb27945,0,0,undefined,.034*i)
 sign('영종 씨사이드 레일바이크',1,3.4,4.45,10,1.12)
 for(const x of [-12,-7,-2,3,8,13])for(const z of [-2,2]){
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
