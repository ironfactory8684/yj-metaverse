import {beachDetails} from './jin-beach.js'
import {gardenDeck} from './plaza-deck.js'
import {monumentEntry} from './monument-entry.js'
import {historyGrove} from './history-grove.js'
import {coastMap} from '../environment/coast-detail.js'
import {lawnMaterial,asphaltMaterial} from './history-materials.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {jinGardens,theatreGarden} from './jin-gardens.js'
import {outdoorShow} from './shows.js'
import {shoreMaterial} from '../ocean/shore-material.js'
import {courtyardGate,approach,ticketWalk,museumPoint,museumRise} from './history-approach.js'
import {stageBase,tierRise,stageLip,eastStageWalk,northWalk,upperWalk,meadowPaths,plazaBeds,theatrePath,gardenPaths,aisle,parkingLink,parkSteps,jinCoast,beachStart,beachWidth,beachHeight,jinPaths,jinHill,nearPath} from './jin-layout.js'

function view(x,y,z,u,h,v,label){
 const d=Math.hypot(u-x,v-z)
 return [7102+x,y,23+z,Math.atan2(v-z,u-x),.045+(h-y)/d,label]
}
function historyView(u,y,v,a,h,b,label){
 const [x,z]=museumPoint(u,v),[tx,tz]=museumPoint(a,b)
 return view(x,y,z,tx,h,tz,label)
}
export const jinViews=[null,
 view(-17,18.8,22,0,21,0,'태평루'),
 view(-49,17.2,-23,-51,20,-40,'중앙광장 · 영종진기념비'),
 view(-179,stageBase+9*tierRise+1.91,34,-157,stageBase+1.4,52,'야외무대'),
 historyView(0,9.9,46,0,16.8,16,'영종역사관'),
 view(-235,museumRise+2.4,101,-233,museumRise+2,89,'선사문화마당'),
 view(-21,18,17,13,16.8,24,'성곽 산책길'),
 view(0,21.05,3.2,9,9,78,'태평루 바다 전망'),
 view(42,1.94,59,-21,-2.1,87,'영종진해변'),
 view(-276,7.3,-43,-289,6.1,-57,'숲체험장'),
 view(-292,1.78,153,-268,1.13,162,'해안산책로'),
 view(10,16.9,-36,17,16.65,-45,'태평루 화장실'),
 view(-296,2.2,-9,-274,2,24,'역사관 주차장'),
 view(-332,1.86,123,-320,1.96,123,'레일바이크 매표소'),
 view(-338,2.2,142,-344,2.3,160,'레일바이크 승강장'),
 historyView(48,2.2,34,15,12,22,'역사관 진입로'),
 historyView(24,7.6,30,8,15,12,'역사관 필로티'),
 view(-168,1.82,90,-165,6.45,80,'영종진 공원 계단'),
 view(-335,2.1,110,-329,2.6,132,'레일바이크 광장'),
 view(-353,2.12,-6.6,-333,2.08,-4.8,'레일바이크 입구'),
 view(-237,9.8,70,-203,9.1,61,'역사관 · 야외무대 산책로'),
 view(-300,112,37,-300,0,36.95,'역사관 주차장 전경'),
 view(-331,51,135,-331,0,134.95,'레일바이크 배치'),
 historyView(45,33,35,0,11,0,'역사관 항공 전경'),
 historyView(23,40,-52,0,10,0,'역사관 뒤뜰 전경'),
 view(-124,206,293,-143,9,16,'영종진 전경'),view(-208,101,49,-208,8,48.95,'역사관 · 야외무대 산책로 전경'),
 view(-75,169,-7,-75,15,-7.05,'야외무대 · 중앙광장 · 태평루 전경'),
 view(-31,108,-25,-31,15,-25.05,'중앙광장 · 태평루 정원'),
 view(-138,304,0,-138,10,-.05,'영종진 산책로 전경'),
 view(-48,1.85,-93,-48,7.2,-65,'구읍뱃터 · 기념비 목재 계단'),
 view(-6,17.78,-22,0,21,0,'태평루 · 앞마당'),
 view(-111,2,75.6,-78,1.5,68,'영종진 해안 목재 데크'),
 view(-3.7,21.05,3.2,-58,11,62,'태평루 · 서쪽 해안'),
 view(-50,12.82,16,-64,13.4,8,'중앙광장 · 지그재그 목재 데크'),
 view(-184,9.48,61,-158,6.2,55,'야외무대 · 서쪽 오르막'),
 view(-141,stageBase+2.2,45,-103,9.5,43,'야외무대 · 태평루 방향'),
 view(-137,stageBase+2.45,59,-168,stageBase+.53,61,'야외무대 · 해안 비탈'),
 view(-28,1.98,67,28,-1.9,63,'영종진해변 · 태평루 방향'),
 view(14,3.28,54,58,2,40,'영종진해변 · 해안 난간'),
 view(-170,99,-123,-102,8,-4,'영종진 하늘뷰 · 숲에서 바다로'),
 view(75,101,60,-58,10,7,'영종진 하늘뷰 · 태평루에서 역사관으로')]

export function jinPark({box,tree,pole,sign,group,rand}){
 const stone=0xb1ada3,oak=0x915838,slate=0x485258,cream=0xe3dcc8
 const rock=new T.DodecahedronGeometry(1),orb=new T.SphereGeometry(1,12,8)
 const ground=(x,z)=>Math.max(0,jinHill(x,z))
 function lamp(x,z){
  const y=ground(x,z)
  box(x,y+2.15,z,.14,4.45,.14,oak,0,0,pole)
  box(x,y+4.26,z,.78,.1,.17,slate)
  box(x+.29,y+4.04,z,.24,.36,.24,cream,0,0,pole)
 }
 function pine(x,y,z,h){
  box(x,y+h*.37,z,.28,h*.8,.26,0x684633,0,.09,pole)
  for(let j=0;j<7;j++){
   const a=j*2.4
   box(x+Math.cos(a)*h*.21,y+h*(.67+.05*j),z+Math.sin(a)*h*.22,h*.29,h*.13,h*.26,j%2?0x456438:0x365637,a,0,orb)
  }
 }
 monumentEntry({box})
 gardenDeck(box)
 courtyardGate({box,pole,ground})
 historyGrove(group,ground)
 // Yellow edge stripe along the uphill paved approach.
 for(let i=0;i<64;i++){
  const x=-282+.34*i,z=44+i*.5,y=ground(x,z)
  box(x,y+.135,z,.15,.052,.635,0xe1ae42,.597,0,undefined,-Math.atan((ground(x,z+.25)-ground(x,z-.25))/.6))
 }
 // Each side of the trail follows the bank independently.
 const vertices=[],tri=[],colors=[],road=[],uv=[]
 for(const line of jinPaths)for(let i=1;i<line.length;i++){
  if(line===jinCoast&&i>=13&&i<=15)continue
  if(plazaBeds.includes(line)||line===parkSteps&&i===2)continue
  // The parking aisles already have asphalt and painted bays.
  if(line===parkingLink||line===ticketWalk&&i<=2)continue
  const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,d=Math.hypot(dx,dz),n=Math.ceil(d)
  const garden=gardenPaths.includes(line)||meadowPaths.includes(line)
  const width=line===eastStageWalk?1.76:line===upperWalk?1.85:line===northWalk?1.72:garden?.87:line===theatrePath?1.32:line===aisle?1.52:line===approach?3.3:line===jinCoast?2.05:1.17
  const shade=new T.Color(line===eastStageWalk||line[0][0]===-166&&line[0][1]===57?0xb5b6b4:line===upperWalk?0xe1ae82:line===northWalk?0xc9c9be:garden?0xbeb9a4:line===theatrePath?0xd0c7ad:line===aisle?0xdaaa80:line===approach?0x676461:line===jinCoast?0xd79772:line[0][1]<-26?0xc5bda9:0xc9aa86)
  function vertex(u,v){
   uv.push((u*.82-v*.57)/4,(u*.57+v*.82)/4)
   vertices.push(u,ground(u,v)+(line===jinCoast?.115:line===approach?.11:.075),v)
   colors.push(shade.r,shade.g,shade.b)
  }
  // Round the joints so acute turns and forks never expose the grass below.
  if(i>1){
   const center=vertices.length/3
   vertex(x,z)
   const sides=d<2?8:16
   for(let t=0;t<=sides;t++){
    vertex(x+width*Math.cos(t*2*Math.PI/sides),z+width*Math.sin(t*2*Math.PI/sides))
    if(t)(line===approach?road:tri).push(center,center+t+1,center+t)
   }
  }
  for(let j=0;j<=n;j++){
   const k=vertices.length/3
   for(const s of [-width,0,width]){
    const u=x+dx*j/n-s*dz/d,v=z+dz*j/n+s*dx/d
    vertex(u,v)
   }
   if(j)(line===approach?road:tri).push(k-3,k-2,k,k,k-2,k+1,k-2,k-1,k+1,k+1,k-1,k+2)
  }
 }
 const path=new T.BufferGeometry()
 path.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 path.setAttribute('position',new T.Float32BufferAttribute(vertices,3));path.setIndex(tri.concat(road));path.computeVertexNormals()
 path.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 path.addGroup(0,tri.length,0);path.addGroup(tri.length,road.length,1)
 const walk=new T.Mesh(path,[new T.MeshLambertMaterial({map:coastMap("concrete_pavers_02"),vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),asphaltMaterial()])
 walk.receiveShadow=true;group.add(walk)
 for(const [x,z] of [[-237,64],[-222,48],[-202,30],[-120,28],[-86,25],[-49,20],[-34,-34],[-75,-46],[-91,-49],[26,-17],[19,15],[-17,14]])lamp(x,z)
 jinGardens({box,sign,pole,tree,rand,ground,orb,rock})
 // Memorial plaza and split granite obelisk.
 const mx=-51,mz=-40
 box(mx,15.04,mz,32,.16,32,0xc9c7bd,0,0,pole)
 for(let i=-15;i<=15;i+=3){
  const span=2*Math.sqrt(254-i*i)
  box(mx+i,15.13,mz,.14,.018,span,0x737675)
  box(mx,15.132,mz+i,span,.018,.14,0x737675)
 }
 for(let j=0;j<2;j++)box(mx,15.22+j*.23,mz,5.6-j*1.3,.24,5.6-j*1.3,stone,0,0,pole)
 for(const x of [-1,1])for(const z of [-1,1]){
  const g=new T.BoxGeometry(.92,11,.92),p=g.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){
   const u=p.getX(i),v=p.getZ(i)
   p.setXYZ(i,u*.72-x*.14,5.5-.82*(x*u+z*v),v*.72-z*.14)
  }
  g.computeVertexNormals()
  box(mx+x*.53,21.05,mz+z*.53,1,1,1,x===z?0xbac0c3:0xa4abb1,0,0,g)
 }
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=1024
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#101820';ctx.textAlign='center';ctx.font='bold 99px serif'
 Array.from('영종진기념비').forEach((c,i)=>ctx.fillText(c,64,120+i*153))
 const writing=new T.Mesh(new T.PlaneGeometry(.61,4.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true}))
 writing.position.set(mx+.54,18.5,mz+1.027);group.add(writing)
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12,x=mx+15.6*Math.cos(a),z=mz+15.6*Math.sin(a)
  if(nearPath(x,z,3))continue
  box(x,15.56,z,.14,.92,.14,slate,0,0,pole)
  box(x,16,z,.17,.11,.17,cream,0,0,pole)
  if(j%3===0)pine(x,15,z,4.6)
 }
 // Shade trees beyond the stage and along the hillside.
 for(let i=0;i<255;i++){
  const x=-209+rand()*128,z=28+rand()*59
  if(x> -115&&z>47-x*.22||x< -188&&z<64||z>80-(x+157)*.24||nearPath(x,z,3.7)||Math.hypot(x+157,z-52)<30)continue
  tree(x,ground(x,z)-.35,z,6+rand()*9)
 }
 const sx=-157,sz=52
 outdoorShow(group,sx,sz,stageBase+stageLip)
 theatreFinishes({group,box,pole,ground,orb,tree})
 const raised=(x,y,...args)=>box(x,y+museumRise,...args)
 for(let j=0;j<3;j++){
  const h=[1.75,3.55,2.4][j],r=h*.34,x=-238+j*3.5
  const pot=new T.LatheGeometry([[.16,0],[.53,.18],[.92,.58],[1,1],[.91,1],[.83,.58],[.43,.18],[0,.08]].map(([u,v])=>new T.Vector2(u*r,v*h)),32)
  raised(x,0,88,1,1,1,0xb49b68,0,0,pot)
  for(let k=0;k<5;k++)for(let i=0;i<40;i++){
   const a=i*Math.PI/20,radius=r*(.934+k*.016)
   raised(x+radius*Math.sin(a),h*(.63+.077*k),88+radius*Math.cos(a),.024,h*.092,.025,0x70583e,a,k%2?.57:-.57)
  }
 }
 for(const s of [-1,1])raised(-222+s*1.25,.8,83,.6,1.18,1.14,0x838077,0,0,rock)
 raised(-222,2.05,83,2.9,.63,1.89,stone,.35,0,rock)
 for(const [x,z] of [[-238,88],[-234.5,88],[-231,88],[-222,83]])
  raised(x,-.13,z,3.35,.29,3.35,0x999680,0,0,pole)
 for(const [x,z] of [[-264,68],[-238,108],[-95,60],[34,30]])lamp(x,z)
 for(let i=0;i<68;i++){
  const x=-297+rand()*73,z=49+rand()*27
  if((x< -286||x> -221)&&!nearPath(x,z,4))tree(x,ground(x,z)-.35,z,5+rand()*6)
 }
 for(const side of [-1,1]){
  for(let i=0;i<82;i++){
   const z=122+rand()*17,x=-258+side*(3.95+rand()*3.6)
   if(!nearPath(x,z,2))box(x,ground(x,z)+.23,z,.65+rand(),.48+rand()*.55,.85,i%3?0x607339:0x86944b,i,0,orb)
  }
  for(let i=0;i<4;i++){
   const x=-258+side*(11+rand()*9),z=131+rand()*6
   tree(x,ground(x,z)-.2,z,6+rand()*3)
  }
 }
 for(let i=0;i<160;i++){
  const a=i*2.4,r=30+rand()*13
  const [x,z]=museumPoint(r*Math.cos(a),r*Math.sin(a))
  if(z<46||z>138||x< -301||x> -216||nearPath(x,z,4.6))continue
  if(z<80&&x> -290&&x< -222)continue
  if(z>113&&Math.abs(x+273)<11)continue
  tree(x,ground(x,z)-.44,z,6+rand()*7)
 }
 jinBeach({group,box,rock,rand,sign,pole})
 // Low pines and shrubs frame the monument without blocking the central view.
 for(let j=0;j<92;j++){
  const a=j*.46,r=17+rand()*4,x=mx+r*Math.cos(a),z=mz+r*Math.sin(a)
  if(!nearPath(x,z,3))box(x,ground(x,z)+.64,z,1.65,.83+rand(),1.5,j%2?0x768d38:0x506528,a,0,orb)
 }
 for(let i=0;i<18;i++){
  const x=mx-22+i*2.5,z=mz-19-rand()*4
  if(!nearPath(x,z,3.6))tree(x,ground(x,z)-.45,z,9+rand()*5)
 }
 for(let i=0;i<22;i++){
  const x=-26+rand()*54,z=-19-rand()*10
  if(Math.abs(x)>19&&!nearPath(x,z,4))tree(x,ground(x,z)-.45,z,8+rand()*7)
 }
 for(let i=-11;i<=11;i++){
  box(i*1.33,16.083,9,.028,.014,8,0x918879)
  box(i*1.33,16.083,-5,.028,.014,4,0x918879)
 }
 for(let j=0;j<9;j++)box(0,16.087,5+j,31,.018,.025,0x918879)
 for(let j=0;j<58;j++){
  const x=-281+rand()*192,z=33+rand()*66
  if(!(x> -115&&z>47-x*.22)&&!(x> -286&&x< -221&&z>44)&&x> -297+.68*Math.min(z,43)&&!nearPath(x,z,5)&&Math.hypot(x-sx,z-sz)>34&&!(x< -210&&z>70))tree(x,ground(x,z),z,4+rand()*5)
 }
 theatreGarden({ground,tree,box,rock,orb,rand})
 // Follow the northern ridge, leaving both sides of each fork clear.
 for(let i=0;i<540;i++){
  const x=-352+rand()*240,z=-159+rand()*88
  if(z< -154+Math.max(0,x+228)*.67||ground(x,z)<1||nearPath(x,z,3.8))continue
  tree(x,ground(x,z)-.35,z,5+rand()*8)
 }
 for(const [x,z] of [[-23,-13],[17,-10],[22,6],[-27,12]])pine(x,ground(x,z),z,6)
}

function jinBeach({group,box,rock,rand,sign,pole}){
 const vertices=[],colors=[],indices=[]
 for(let x=-162;x<=74;x++){
  const start=beachStart(x),width=beachWidth(x)
  for(let j=0;j<=40;j++){
   const z=start+width*j/40,k=vertices.length/3
   vertices.push(x,beachHeight(x,z),z)
   colors.push(...new T.Color(0xdec79f).multiplyScalar(.87+.17*rand()).toArray())
   if(j&&x> -162)indices.push(k-42,k-41,k,k-42,k,k-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const sand=new T.Mesh(geo,shoreMaterial({flat:false,jin:true}))
 sand.receiveShadow=true;group.add(sand)
 beachDetails({group,box,pole,rand})
 for(const x of [37,39])box(x,1,48,.12,2,.12,0x69533c,0,0,pole)
 sign('영종진해변',38,1.65,48.1,2.65,.72)
 sign('영종진해변',38,1.65,47.9,2.65,.72,Math.PI)
}

// Continuous sectors keep the paving joints and grass texture aligned across the fan.
function theatreFinishes({group,box,pole,ground,orb,tree}){
 const turf=lawnMaterial()
 const paving=new T.MeshStandardMaterial({map:coastMap('concrete_pavers_02'),color:0xaba79f,roughness:.93})
 const concrete=new T.MeshStandardMaterial({map:coastMap('concrete_floor_02'),color:0xaaa79f,roughness:.84})
 function ring(inner,outer,y,mat,start=0,end=Math.PI*2){
  const g=new T.RingGeometry(inner,outer,112,1,start,end-start)
  const p=g.attributes.position,uv=g.attributes.uv,colors=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getY(i)
   uv.setXY(i,x/3.8,z/3.8)
   colors.push(...new T.Color(0xb69f63).multiplyScalar(.9+.12*Math.sin(i*7)).toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const m=new T.Mesh(g,mat)
  m.rotation.x=-Math.PI/2;m.position.set(-157,stageBase+y,52)
  m.receiveShadow=true;group.add(m)
 }
 ring(0,8,stageLip,concrete)
 ring(7.99,11.1,.085,paving)
 for(const r of [8.12,9.95,10.38,10.86])ring(r,r+.07,.094,concrete)
 ring(7.84,8,stageLip+.005,paving)
 box(-157,stageBase+.09,52,15.98,.32,15.98,0x625f59,0,0,new T.CylinderGeometry(.5,.5,1,112))
 for(let row=0;row<10;row++){
  const inner=11+1.8*row,h=.12+row*tierRise,n=Math.ceil(inner*1.82/.82)
  const gap=.88/inner
  for(const [a,b,mat] of [[-.23,1.21-gap,turf],[1.21-gap,1.21+gap,paving],[1.21+gap,1.59,turf]])
   ring(inner,inner+1.8,h,mat,Math.PI-b,Math.PI-a)
  for(let i=0;i<n;i++){
   const a=.68+1.82*((i+.5)/n-.5),r=inner+.14
   box(-157-r*Math.cos(a),stageBase+h-.195,52-r*Math.sin(a),.295,.44,1.82*r/n-.005,
    Math.abs(a-1.21)<gap?0x89847a:i%3?0xd5cfbb:0xc9c4b3,-a)
  }
 }
 // Low, clipped sea-side hedge and a staggered line of deciduous trees.
 for(let i=0;i<104;i++){
  const x=-164+i*.79,z=x< -146?63:54+Math.sin((x+146)*.07)*1.5-Math.max(0,x+120)*.46
  if(nearPath(x,z,2.75))continue
  const y=ground(x,z)
  const tone=[0x56592e,0x65673a,0x75713b,0x595a2b]
  box(x,y+.38,z,.93,.67,1.06,tone[0])
  for(let j=0;j<16;j++){
   const a=i*19+j*2.4
   const u=x+.4*Math.cos(a),v=z+.48*Math.sin(a)
   box(u,y+.57+.14*Math.cos(j*9+i),v,.24,.21,.23,tone[(i+j)%4],a,0,orb)
  }
  if(i%9===3){
   const b=z+3,base=ground(x,b),h=7+2*Math.cos(i)
   box(x,base+h*.32,b,.22,h*.68,.22,0x514337,0,.033,pole)
   tree(x,base+1,b,h)
  }
 }
 // Taper the grass banks with low clusters along the uphill edge.
 for(let i=0;i<130;i++){
  const x=-147+i*.49,z=39+4*Math.sin(i*.045)-Math.max(0,x+118)*.36
  if(nearPath(x,z,2.46)||Math.cos(i*.24)<-.48)continue
  const y=ground(x,z)
  for(let k=0;k<5;k++)box(x+.29*Math.sin(i+k),y+.3,z+.74*Math.cos(k*2),.46,.27+.16*Math.sin(i*.33+k),.48,k%2?0x677735:0x56602b,i,0,orb)
 }
 for(const [x,z] of [[-169,53],[-156,40],[-140,41],[-121,45],[-103,39],[-92,34],[-81,31]]){
  const y=ground(x,z)
  box(x,y+.34,z,.15,.68,.15,0x47392d,0,0,pole)
  box(x,y+.61,z,.16,.09,.16,0xe7d5a6,0,0,pole)
 }
}
