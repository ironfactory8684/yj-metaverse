import {buildDecks} from './baegun-decks.js'
import {roadside} from './yonggungsa-road.js'
import {surfaces,tiledRoof} from './baegun-detail.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {footpaths,mountainside} from './baegun-paths.js'
import {buildYonggungsa} from './yonggungsa.js'
import {hikes,elevation,inHermitage} from './baegun-layout.js'

export const mountainViews=[null,
 [2234,48.3,-711,-1.52,.03,'용궁사 · 느티나무 마당'],
 [2223.5,46,-732,-1.57,.24,'관음전과 미륵불'],
 [2251,46,-714,-1.02,.14,'용궁사 · 범종각'],
 [1405,257.2,-393,-2.32,-.065,'백운산 정상 · 백운정'],
 [1400,257.35,-392,1.57,-.04,'정상 데크'],
 [1284,211.1,-330.8,2.23,-.19,'백운산전망대'],
 [1630,575,533,-1.8,-.42,'백운산 남릉과 동서 능선'],
 [1384,elevation(1384,40)+2.45,40,-1.88,.23,'남릉 갈림길'],
 [2237,46,-736,-.77,.28,'대웅보전 · 꽃살문'],
 [2233,46,-709,-2.37,.29,'용궁사 · 보호수'],
 [2382,elevation(2382,-745)+1.7,-745,2.63,.26,'용궁사로 · 숲길'],
 [2331,elevation(2331,-728)+1.7,-728,-3.04,.18,'용궁사로 · 쉼터'],
 [2273,45.8,-714,-2.95,.03,'용궁사로 · 범종각 앞'],
 [1396,257.6,-379,1.02,-.145,'백운산 정상 · 전망 안내']]
export const hermitageViews=[null,
 [1625,1.65,340,-1.18,.19,'백운사 · 대웅전'],
 [1637,1.65,344,-.82,.1,'백운사 · 관세음보살상과 종각'],
 [1616,1.55,336,-1.57,.08,'백운사 · 지장전']]
export function buildBaegun(scene,data){
 const group=new T.Group()
 scene.add(group)
 data.buildings=data.buildings.filter(([,ring])=>!ring.some(([x,z])=>inHermitage(x,z)||Math.hypot(x-2240,z+730)<62))
 data.baegunTrails=hikes.map(([,p])=>p)
 const batches=new Map(),dummy=new T.Object3D()
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,12),orb=new T.SphereGeometry(.5,10,8)
 function part(shape,c,x,y,z,w,h,d,a=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix()
  if(!batches.has(shape))batches.set(shape,[])
  batches.get(shape).push([dummy.matrix.clone(),c])
 }
 const box=(...args)=>part(cube,...args)
 const wood=0x79432c,jade=0x197968,red=0xa63224,tile=0x343940,stone=0xbdb7a8,gold=0xe6b356
 function sign(name,x,y,z,w,h,yaw=0){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#242329';ctx.fillRect(0,0,512,128)
  ctx.fillStyle='#ffdc94';ctx.font='bold 80px serif';ctx.textAlign='center'
  ctx.fillText(name,256,93,480)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  board.rotation.y=yaw;board.position.set(x,y,z);group.add(board)
 }
 const color=new T.Color()
 let seed=517
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const {shadow,earth,duff,asphalt}=surfaces(group,random)
 data.baegunContours=mountainside(group,duff)
 const nearTrail=footpaths(group,box,sign,earth,asphalt)
 const foliage=new T.TextureLoader().load('assets/textures/tree.png')
 foliage.colorSpace=T.SRGBColorSpace
 const tree=new T.PlaneGeometry()
 function plant(x,z,h,scale=1){
  const y=elevation(x,z)
  for(const a of [0,Math.PI/2])part(tree,0xffffff,x,y+h*.49,z,h*scale,h,1,a)
  part(round,0x574435,x,y+h*.11,z,h*.025*scale,h*.26,h*.025*scale)
 }
 for(let i=0;i<54000;i++){
  const x=random()*3200,z=-1500+random()*2300,h=elevation(x,z)
  if(inHermitage(x,z)||h<4||Math.hypot(x-2240,z+730)<61||Math.hypot(x-1400,z+400)<48||nearTrail(x,z))continue
  if((z> -375&&z< -270&&Math.abs(x-1400)<60)||(z> -345&&z< -230&&Math.abs(x-1280)<53))continue
  const size=(9+random()*11)*(1-.21*h/255)
  const shade=[0xb6c58a,0x99b88e,0xe1d79d,0xc8d7a7][i%4]
  for(const a of [0,Math.PI/2])part(tree,shade,x,h+size*.48,z,size,size,1,a)
 }
 // Saplings, exposed stone and low growth at the edge of the walking corridor.
 const rock=new T.IcosahedronGeometry(.5,0)
 for(const [,route] of hikes)for(let j=1;j<route.length;j++){
  const [x,z]=route[j-1],[u,v]=route[j],len=Math.hypot(u-x,v-z)
  for(let k=1;k<len;k+=2+random()*3){
   const side=random()<.5?-1:1,offset=side*(2.1+random()*1.4)
   const a=x+((u-x)*k-(v-z)*offset)/len,b=z+((v-z)*k+(u-x)*offset)/len
   const h=elevation(a,b)
   if((a>2257&&b< -690&&b> -820)||h<2||Math.hypot(a-2240,b+730)<62||Math.hypot(a-1400,b+400)<50||Math.hypot(a-1280,b+330)<20)continue
   const size=.38+random()*1.33
   if(random()<.42)part(rock,0x8e8574,a,h,b,size,size*.73,size*.77,k)
   else for(const angle of [0,1.57])part(tree,0xb2bd80,a,h+.33*size,b,size*1.8,size,1,angle)
   if(random()<.37){
    const tx=a-side*(v-z)*4/len,tz=b+side*(u-x)*4/len
    if(!nearTrail(tx,tz)&&elevation(tx,tz)>3)plant(tx,tz,7+random()*6)
   }
  }
 }
 roadside(group,box,plant,random)
 buildYonggungsa(group,shadow)
 for(let i=0;i<86;i++)plant(2199+random()*83,-762-random()*16,11+random()*15)
 for(let i=0;i<68;i++){
  const side=i%2===0?1:-1
  const x=2240+side*(36+random()*13),z=-759+random()*58,h=8+random()*13
  if(!nearTrail(x,z))plant(x,z,h)
 }
 for(const [x,z,label] of [[1306,264,'백운사 0.3 km →'],[2223,-699,'← 백운산 정상'],[2205,-717,'용궁사 →'],[1412,-385,'← 전망대']]){
  const y=elevation(x,z)
  box(wood,x,y+1,z,.15,2,.15)
  box(wood,x,y+1.8,z,3.1,.77,.16)
  sign(label,x,y+1.8,z+.09,3,.7)
 }
 function hall(x,z,w,d,name,y){
  for(const side of [-1,1])for(let i=0;i<=5;i++){
   if(i&&i!==5)continue
   const u=x+w*(i/5-.5),v=z+side*d/2
   part(round,red,u,y+1.9,v,.38,3.8,.38)
   part(round,stone,u,y+.24,v,.65,.5,.65)
   for(let j=0;j<3;j++)box([jade,gold,red][j],u,y+3.25+j*.15,v,.63+j*.17,.16,.8+j*.4)
  }
  for(let j=0;j<3;j++)box([jade,red,jade][j],x,y+3.65+j*.15,z,w+1+j*.55,.16,d+1+j*.55)
  tiledRoof(group,x,y,z,w,d)
  shadow(x,y+.05,z+1,w*1.8,d*2)
  box(tile,x,y+6.57,z,w-d+.7,.27,.42)
  for(const side of [-1,1])for(let i=-1;i<=1.001;i+=1/Math.ceil((w+3)*2)){
   const u=x+i*(w+3)/2,h=y+4+.79*i**6,v=z+side*(d+3)/2
   part(orb,0x565960,u,h,v,.25,.22,.21)
   box(jade,u,h-.19,v-side*.52,.22,.2,1.09)
   part(orb,i<0?gold:0xe39c59,u,h-.19,v,.12,.12,.13)
  }
  sign(name,x,y+3.65,z+d/2+1.2,3,.83)
 }
 hall(1386,-408,7,6,'백운정',255)
 box(0xb2a18a,1400,255.14,-400,2.22,.29,1.74)
 // Low scrub behind the summit marker keeps the approach and the view open.
 for(let i=0;i<140;i++){
  const x=1389+random()*24,z=-402-random()*4,h=2.6+random()*3.7
  for(const a of [0,1.57])part(tree,[0xd2b05b,0xb7b96e,0x96ab62][i%3],x,255+h*.065,z,h,h,1,a)
 }
 for(let i=0;i<76;i++){
  const side=i%2?1:-1,z=-400+random()*16,x=1400+side*(6+random()*8)
  if(side>0&&z> -394)continue
  plant(x,z,1.5+random()*3.8)
 }
 const paving=new T.CylinderGeometry(.5,.54,1,7)
 for(let i=0;i<19;i++)for(let j=-1;j<=1;j++){
  const z=-398.45+i*.75,x=1400+Math.sin(i*.23)*1.25+j*.86
  part(paving,[0xb9aa95,0xc6b697,0xa59782][Math.floor(random()*3)],x,255.04,z,.91,.095,.76,random())
 }
 // Shrubs along the flagstone walk and tree cover around the cleared courts.
 for(let i=0;i<175;i++){
  const side=i%2?1:-1,z=-397+random()*10.1,x=1400+side*(2.45+random()*2.3)
  const h=.6+random()*1.35
  for(const a of [0,1.57])part(tree,[0xbab375,0x9d914e,0x81915e][i%3],x,255+h*.09,z,h*1.35,h,1,a)
 }
 for(let i=0;i<125;i++){
  const a=random()*6.28,r=21+random()*24,x=1400+r*Math.cos(a),z=-400+r*Math.sin(a)
  if(!nearTrail(x,z)&&z< -379)plant(x,z,6+random()*7)
 }
 for(let i=0;i<56;i++){
  const x=1604+random()*50,z=315+random()*6
  if(!nearTrail(x,z))plant(x,z,7+random()*9)
 }
 for(let i=0;i<22;i++)plant(1653+random()*3,322+i*1.6,7+random()*6)
 buildDecks({group,box,part,round,orb,random})
 for(const [shape,items] of batches){
  const mat=new T.MeshLambertMaterial(shape===tree?{map:foliage,alphaTest:.45,side:T.DoubleSide}:{})
  const mesh=new T.InstancedMesh(shape,mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))})
  group.add(mesh)
 }
 return group
}
