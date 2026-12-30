import {fallsDistance,summit,stairHeight} from './falls-layout.js'
import {dongTwoExterior} from '../landmarks/dong-two.js'
import {dongExterior} from '../landmarks/yeongjong-dong.js'
import {bankHeight,grade,wallHeight} from './seawall.js'
import {promenade} from './promenade.js'
import {officeAnnexExterior} from '../landmarks/office-annex.js'
import {deck,museum,sports,camp,library,dongTwo,yeongjongDong,health,annex,officeAnnex} from './coast-sites.js'
import {healthExterior,annexExterior} from '../landmarks/health.js'
import {libraryExterior} from '../landmarks/library.js'
import {athletics,campsite} from './recreation.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {track,shore,leg} from '../transport/rail.js'
import {basin,model,skyPlaza} from './sky-plaza.js'
import {crossing,spots,zone} from './sky-plaza-layout.js'
const {sin,cos,PI}=Math
const steel=0x50585c,white=0xe8e6db,wood=0x83583c,blue=0x255880
export function seaside(site,crossingClosed){
 const segments=[]
 // +X points back to the boarding platform, +Z toward the sea.
 function at(d,b,build,line=shore){
  const p=line(d,b)
  const group=site(p.x,p.z,PI-p.yaw,build)
  segments.push([p,group])
  return group
 }
 for(let start=-36;start<leg;start+=180){
  const end=Math.min(leg,start+180),origin=shore((start+end)/2)
  const group=site(origin.x,origin.z,0,tools=>corridor(tools,Math.max(-12,start),end,origin))
  segments.push([origin,group])
 }
 at(leg,0,turntable,track)
 for(const [p,build] of [[deck,lookout],[museum,memorial],[sports,athletics],[camp,campsite],[library,libraryExterior],[dongTwo,dongTwoExterior],[yeongjongDong,dongExterior],[health,healthExterior],[annex,annexExterior],[officeAnnex,officeAnnexExterior]]){
  segments.push([p,site(p.x,p.z,p.r,build)])
 }
 const horizon=site(2870,2250,-.35,bridgeVista)
 segments.push([deck,horizon])
 at(spots.pool.d,spots.pool.b,pool)
 const falls=at(fallsDistance,0,waterfall,track)
 const square=skyPlaza(site,segments)
 at(2530,-48,courts)
 at(2660,-110,grove)
 const walk=promenade(site,segments)
 return (x,z,time,signalTime)=>{
  walk(x,z,time)
  square(time,crossingClosed())
  for(const [p,g] of segments){
   g.visible=Math.hypot(x-p.x,z-p.z)<790
   if(g.visible)g.userData.signals?.(signalTime)
  }
  falls.userData.flow(time)
 }
}

// Pitch in local coordinates before following the shoreline's changing yaw.
const bankCore=new T.BoxGeometry(3.16,.46,4.78).rotateX(Math.atan(grade))
const bankStone=new T.BoxGeometry(.976,.38,.882).rotateX(Math.atan(grade))
const rubble=new T.DodecahedronGeometry(.54,0)
const grassBlade=new T.ConeGeometry(.5,1,4)
function corridor({box,tree,pole,rand},start,end,o){
 function pos(d,b,line=shore){
  const p=line(d,b)
  return [p.x-o.x,p.z-o.z,PI-p.yaw]
 }
 // Join the offset curves at shared endpoints even on the inside of a bend.
 function strip(d,next,b,y,width,h,color,line){
  const [x,z]=pos(d,b,line),[a,c]=pos(next,b,line)
  box((x+a)/2,y,(z+c)/2,Math.hypot(a-x,c-z)+.014,h,width,color,Math.atan2(z-c,a-x))
 }
 for(let d=start;d<end;d+=3){
  const next=Math.min(d+3,end),park=d>=zone[0]&&d<zone[1]
  // Planked crossings: the harbour path, then the cycle lane where the rails leave and rejoin the shore.
  const cross=d>=crossing-6&&d<crossing+6||d>=1170&&d<1182||d>=1350&&d<1362,falls=Math.abs(d+1.5-fallsDistance)<13
  strip(d,next,0,-.18,25,.16,0x879354)
  strip(d,next,8,-.065,6,.14,0xaba397)
  strip(d,next,-6,-.04,3.6,.11,d<1360?0x99958c:0xa36257)
  strip(d,next,5.4,.02,.18,.022,0xe3ba5e)
  if(d>1380)strip(d,next,-41,-.214,55,.09,0x859258)
  if(!park&&d>770&&d<1390)strip(d,next,-11,-.09,5,.16,0xc3b7a9)
  if(d<1380&&!park)strip(d,next,-45,-.225,66,.08,0x8a9f64)
  if(d<crossing-1||d>=crossing+5){
   // The outer face meets the pitched stone revetment directly.
   const slab=[0xbab7aa,0xb5b2a6,0xbebab0,0xb9b6aa][Math.abs(d/3)%4]
   strip(d,next,11.6,wallHeight/2-.12,.46,wallHeight+.04,slab)
   strip(d,next,11.6,wallHeight-.055,.58,.11,0xd4d0c1)
   strip(d,next,11.6,wallHeight-.135,.51,.052,0x858580)
   strip(d,next,11.6,.078,.68,.14,0x96968c)
   if(d%6===0)strip(d,d+.025,11.6,wallHeight/2,.59,wallHeight+.004,0x89877e)
   let seed=(d+400)*137
   const noise=()=> (seed=seed*16807%2147483647)/2147483647
   const [cx,cz,cr]=pos((d+next)/2,14)
   box(cx,bankHeight(14)-.33,cz,1,1,1,0x595852,cr,0,bankCore)
   const stone=[0x88847b,0x99948a,0x77736d,0x696b69,0xa19b8f]
   for(let row=0;row<5;row++){
    const b=12.27+row*.89
    // Stagger joints and vary the exposed faces of the fitted stones.
    for(let j=0;j<3;j++){
     const [x,z,r]=pos(Math.min(leg,d+j+.24+(row%2)*.5),b)
     box(x,bankHeight(b)-.21+noise()*.046,z,1,1,1,
      stone[Math.floor(noise()*5)],r+(noise()-.5)*.045,(noise()-.5)*.065,bankStone)
    }
   }
   for(let row=0;row<4;row++)for(let j=0;j<3;j++){
    const b=16.88+row*.92+noise()*.25
    const [x,z,r]=pos(Math.min(next,d+j+noise()*.6),b)
    box(x,bankHeight(b)-.24+noise()*.13,z,1.18+noise()*.5,.88+noise()*.45,1.52,
     stone[Math.floor(noise()*5)],r+noise(),noise()*.65,rubble,noise())
   }
   if(noise()<.57)for(let i=0;i<18;i++){
    const b=16.38+noise()*.37
    const [x,z,r]=pos(d+noise()*2,b)
    const h=.32+noise()*.48
    box(x,bankHeight(b)+h*.4,z,.066,h,.054,i%3?0x828442:0xb6a665,r,noise()-.5,grassBlade,noise()-.5)
   }
  }
  if(cross)for(let j=0;j<12;j++)strip(d+j/4,d+j/4+.216,0,.25,Math.abs(d-crossing)<9?10:7.4,.078,j%2?0xb08764:0xc09571,track)
  for(const b of [-2,2]){
   if(!falls)strip(d,next,b,-.025,3.28,.18,0x686665,track)
   else if(d%6===0)strip(d,d+.9,b,.0,2.1,.2,0x99958a,track)
   for(const j of [-.72,.72]){
    strip(d,next,b+j,.194,.09,.18,0x78452f,track)
    strip(d,next,b+j,.298,.125,.032,0xb7b8b2,track)
   }
  }
  if(d%6===0&&!cross&&!falls&&d>20){
   for(const b of [-3.88,3.88]){
    const [x,z,r]=pos(d,b,track)
    box(x,.57,z,.09,1.2,.09,steel,r)
    for(const y of [.38,.73,1.12])strip(d,Math.min(leg,d+6),b,y,.046,.045,y>1?wood:0xbfc0b9,track)
   }
  }
  if(d%12===0&&d>22){
   const [x,z,r]=pos(d,-8.6)
   if(d<zone[0]||d>1340&&d<2470)tree(x,-.22,z,6+rand()*4)
   if(d>=390&&d<680){
    tree(...treeArgs(pos(d,4.95),12+rand()*4))
    tree(...treeArgs(pos(d,-4.95),12+rand()*4))
   }
   if(d%36===0&&d!==1332){
    box(x,2.65,z,.14,5.4,.14,steel,0,0,pole)
    box(x+.32*sin(r),5.25,z+.32*cos(r),.42,.14,1.1,steel,r)
   }
   if(d>=1380&&d<2480)for(let j=0;j<6;j++)tree(...treeArgs(pos(d+rand()*9,-20-rand()*53),6+rand()*9))
  }
  if(d>2420&&d%9===0){
   for(let j=0;j<4;j++)tree(...treeArgs(pos(d+rand()*6,-18-9*rand()),4+rand()*3))
  }
  if(d%9===0&&d>30&&d<zone[0]-9){
   for(let j=0;j<4;j++){
    const b=-15-rand()*62
    tree(...treeArgs(pos(d+rand()*8,b),4+rand()*6))
   }
  }
 }
 for(let d=start+.375;d<end;d+=.75)for(const b of [-2,2]){
  const [x,z,r]=pos(d,b,track)
  box(x,.107,z,.19,.128,2.24,rand()>.5?0x625041:0x51443d,r)
 }
 function treeArgs([x,z],h){return [x,-.22,z,h]}
}

function turntable({box,pole,sign,rand,tree}){
 box(-24,-.19,0,46,.17,23,0x909459)
 for(let j=0;j<9;j++){
  tree(-8-j*3,-.26,-5+rand()*4,5+rand()*4)
  tree(-12-j*3,-.26,4+rand()*5,3+rand()*3)
 }
 box(0,.02,0,8,.18,8,0x585652,0,0,pole)
 for(let i=0;i<48;i++){
  const t=(i+.5)*PI/48
  for(const r of [1.28,2.72])box(-r*sin(t),.286,r*cos(t),r*.068,.066,.12,0xa8a9ac,-t)
 }
 for(const b of [-3.6,3.6])for(const x of [-5.5,4])box(x,2,b,.22,4,.22,steel)
 box(-.7,4.2,0,11,.4,8.4,0x426979)
 sign('송산공원  ·  회차장',4.16,3.4,0,5,1,PI/2)
}
function lookout({box,pole,sign,tree,rand}){
 const bush=new T.SphereGeometry(.5,8,5)
 for(let j=-64;j<=64;j++){
  const x=j*2
  if(Math.abs(x)>42){
   box(x,-.19,0,2,.15,24,0x829254)
   if(j%3===0)tree(x,-.2,-3+rand()*6,4+rand()*3)
  }
  if(Math.abs(x)>4&&Math.abs(x)<36)for(let k=0;k<6;k++)
   box(x+rand()*2,.45,-16+rand()*4,2.3,1+rand()*.6,2,j%2?0x688540:0x79974d,0,0,bush)
 }
 for(let j=-9;j<=9;j++)for(let i=-6;i<=6;i++)
  box(i*.48,.023,-18+j*.48,.46,.042,.46,rand()>.8?0xb4775b:0x9a9892)
 for(const i of [-2,-1,1,2])box(i*1.3,.46,-20.6,.14,.94,.14,steel)

 box(0,.12,0,34,.68,29,0xbab4a6,0,0,pole)
 for(let i=-33;i<=33;i++){
  const z=5*cos(i*.092)
  box(i,3.65,z,1.08,.42,3.6,wood,-Math.atan(-.46*sin(i*.092)))
  if(i%4===0)for(const b of [-1.44,1.44])box(i,1.15,z+b,.27,5.4,.27,steel)
  for(const b of [-1.66,1.66]){
   box(i,4.35,z+b,.064,1.1,.064,steel)
   box(i,4.87,z+b,1.16,.08,.08,steel,-Math.atan(-.46*sin(i*.092)))
  }
 }
 for(const side of [-1,1])for(let i=0;i<64;i++){
  const t=(i+.5)*PI/64
  box(side*6+cos(t)*8,1+sin(t)*14,side*2,1.05,.94,1.65,white,0,Math.atan2(14*cos(t),-8*sin(t)))
 }
 for(const b of [-1,1])for(let i=0;i<22;i++)box(b*(33.5+i*.34),3.75-i*.17,-5, .36,.19,3.6,wood)
 sign('씨사이드파크  스카이데크',0,2.86,3.1,6,1,PI)
 box(0,-.08,-16,7,.16,12,0xbc9b83)
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   box(side*(5+j*1.7),.39,-14,2,.91,3,j%2?0x667338:0x819248,0,0,pole)
  }
  for(const i of [4,15,26]){
   box(side*i,1.16,-13,.28,2.4,.28,steel)
   box(side*i,2.52,-13,.33,.35,.33,white)
  }
 }
}
function pool({box,pole,tree,rand}){
 const cone=new T.ConeGeometry(.5,1,8)
 for(const [x,z,w,d] of [[0,0,41,36],[-14,6,26,22],[11,-7,23,24]]){
  box(x,-.05,z,w+9,.2,d+9,0xd3b591,0,0,pole)
  box(x,.07+x*.0005,z,w,.15,d,0x42badd,0,0,pole)
 }
 for(let i=0;i<14;i++){
  const a=i*.45,x=24*cos(a),z=19*sin(a)
  box(x,1.55,z,.11,3,.11,steel)
  box(x,3.34,z,6,1.75,6,i%4?white:0xeca747,0,0,cone)
  if(i%2)tree(x*1.33,-.25,z*1.45,6+rand()*3)
 }
 for(const x of [-7,0,7]){
  const h=x?4.7:6.4
  for(const j of [-1,1])for(const b of [-1,1])box(x+j*1.58,h*.5,b*1.55,.19,h,.19,blue)
  box(x,h-2,0,3.6,.32,3.6,blue)
  box(x,h+.72,0,5,2,5,0x1364a2,0,0,cone)
  for(let j=0;j<13;j++)box(x,h-2.1-(h-2.3)*j/12,2+j*.51,1.65,1.55,.66,j%4===0?white:x?0x1766a8:0xdf5140,0,0,pole,PI/2)
 }
 for(let i=0;i<15;i++)box(rand()*24-12,.63,rand()*16-8,.46,1.12,.46,0xf6c44a,0,0,pole)
}

function waterfall({box,group,rand,pole,sign}){
 const rock=new T.DodecahedronGeometry(.61,0)
 const stone=[0x76665f,0x8d7b72,0x665853,0x968274,0x544b48]
 const drops=[]
 const time={value:0}
 group.add(model('cliff-park'),model('cliff-sea'));basin(group,time)
 for(let i=0;i<64;i++){
  const a=i*PI/32,x=13.7*cos(a),z=9.5*sin(a)
  if(Math.abs(z)>3.9)box(x,.14,z,1.3,.36,.5,0xa8a297,Math.atan2(-9.5*cos(a),-13.7*sin(a)))
 }
 cliffDeck({box,group,rand,pole,sign},rock,stone)
 for(const side of [-1,1]){
  for(let i=0;i<900;i++)drops.push((rand()-.5)*2.65,rand(),side*(4.4+rand()*.92))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 const mat=new T.ShaderMaterial({
  uniforms:{time},transparent:true,depthWrite:false,
  vertexShader:`uniform float time;
   void main(){
    float t=fract(position.y+time*.58);
    vec3 p=vec3(position.x*(.74+.35*t),13.4-13.1*t*t,position.z-sign(position.z)*.52*t);
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(95./max(1.,-v.z),1.,9.);
   }`,
  fragmentShader:`void main(){
   float a=length((gl_PointCoord-.5)*vec2(2.,1.));
   gl_FragColor=vec4(.82,.94,1.,.5*(1.-smoothstep(.08,.51,a)));
  }`
 })
 const spray=new T.Points(geo,mat)
 spray.frustumCulled=false;group.add(spray)
 group.userData.flow=t=>time.value=t
}
function courts({box}) {
 for(const x of [-21,21]){
  box(x,.01,0,39,.14,33,x>0?0x65967e:0xb77e58)
  for(const z of [-7,7]){
   for(const j of [-1,1]){
    box(x,.1,z+j*5.48,23.8,.025,.11,white)
    box(x+j*11.9,.1,z,.11,.025,11,white)
    box(x+j*6.4,.1,z,.08,.02,8.2,white)
   }
   box(x,.1,z,12.8,.025,.09,white)
   box(x,1,z,.08,.1,12,white)
   for(let i=0;i<10;i++)box(x,.12+i*.088,z,.045,.035,12,steel)
  }
  for(const side of [-1,1]){
   for(let i=-19;i<=19;i+=2)box(x+i,2.1,side*16,.09,4.2,.09,0x336554)
   for(let i=1;i<=12;i++)box(x,i*.34,side*16,39,.035,.042,0x3d6559)
  }
 }
}
function grove({box,tree,pole,rand}){
 const hill=new T.SphereGeometry(.5,38,16)
 box(0,-3,-95,614,95,300,0x526d40,0,0,hill)
 for(let i=0;i<1150;i++){
  const x=rand()*520-260,z=rand()*207-169
  const h=Math.max(0,47.5*Math.sqrt(Math.max(0,1-(x/307)**2-((z+95)/150)**2))-3)
  tree(x,h-1,z,7+rand()*12)
 }
 for(let i=0;i<12;i++){
  const x=-i*9
  box(x,1.4,76,4.1,2.8,6.7,white)
  box(x,1.72,79.4,2.7,.95,.15,blue)
  box(x,2.8,76,4.28,.25,6.9,0xaaa99f)
 }
}


// Compressed horizon silhouette as seen from the seaward deck.
function bridgeVista({box}){
 const grey=0x83949f
 box(0,7,0,1400,1.3,3,grey)
 for(let i=-32;i<=32;i++)if(Math.abs(i)>3)box(i*21,2.5,0,1.2,9,1.5,grey)
 for(const s of [-1,1]){
  box(s*76,19,0,2.8,43,3,grey)
  for(let i=1;i<=15;i++)for(const side of [-1,1]){
   const dx=side*i*4.87,h=14+i*1.22
   box(s*76+dx/2,7+h/2,0,Math.hypot(dx,h),.21,.26,grey,0,Math.atan2(-h,dx))
  }
 }
}


// Tapered footprint, rounded seaward curtain wall and a pointed metal sail.
function memorial({box,pole,tree,sign,group,rand}){
 const glass=0x31556a,trim=0xb9c2c4
 box(0,-.11,1,59,.2,62,0xbdb7aa)
 box(0,-.085,33,8,.16,6,0xab9e8f)
 for(let i=-4;i<=4;i++)box(i*.73,.035,40,.38,.06,5,white)
 for(const x of [-11,11]){
  box(x,1.1,24,.18,2.3,.18,steel)
  sign('인천대교 기념관',x,2.35,24.15,4.6,.95)
 }
 for(let i=-14;i<=14;i++)box(i*2,.004,1,.035,.014,60,0x9b9388)
 for(let i=0;i<4;i++){
  const y=i*4
  box(0,y+1.85,-5,28,3.85,16,glass)
  box(0,y+3.95,-5,28.4,.33,16.4,trim)
  for(let j=-14;j<=14;j++){
   const a=j*PI/28
   box(14*sin(a),y+1.9,3+14*cos(a),1.64,3.92,.21,j%4===0?0x42687d:glass,a)
   box(14.16*sin(a),y+1.95,3+14.16*cos(a),.09,4,.14,trim,a)
   box(14.1*sin(a),y+3.92,3+14.1*cos(a),1.69,.36,.46,trim,a)
  }
 }
 box(0,16.1,3,28.5,.32,28.5,trim,0,0,pole)
 for(let i=0;i<=48;i++){
  const a=i*PI/24
  box(13.9*sin(a),16.84,3+13.9*cos(a),.07,1.2,.07,steel)
  box(13.9*sin(a),17.44,3+13.9*cos(a),1.86,.08,.09,steel,a)
 }
 const facets=[]
 for(const side of [-1,1]){
  const tip=[side*2,side===1?37:28,17]
  const corners=[[side*15,0,-13],[side*15,16,-13],[side*13,16,9],[side*10,0,13]]
  for(let i=0;i<3;i++)facets.push(...corners[i],...corners[i+1],...tip)
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(facets,3));shell.computeVertexNormals()
 const wing=new T.Mesh(shell,new T.MeshStandardMaterial({color:0xc8ae79,metalness:.25,roughness:.45,side:T.DoubleSide}))
 wing.castShadow=wing.receiveShadow=true;group.add(wing)
 box(0,4.1,18,15,.52,5,0x9fa7ad)
 for(const x of [-6,6])box(x,2,19,.22,4,.22,trim)
 for(const x of [-1.5,1.5]){
  box(x,1.72,17.24,3.01,3.46,.18,trim)
  box(x,1.72,17.37,2.76,3.2,.12,0x14354a)
 }
 sign('인천대교 기념관',0,5.54,17.72,10.7,1.56)
 sign('INCHEON BRIDGE MEMORIAL HALL',0,4.1,20.56,10,.71)
 for(const side of [-1,1])for(let j=0;j<8;j++){
  const x=side*(21+rand()*4),z=j*6-19
  tree(x,-.1,z,5+rand()*4)
  box(x,.42,z,4,.89,5,0x627f43,0,0,pole)
 }
}

function cliffDeck({box,group,rand,pole,sign},rock,stone){
 const metal=0xc2c7c5,H=summit
 // Finished floors inside the carved rock of cliff-park.
 box(0,H-.08,-7.85,18.8,.16,4.6,0x8a5f50)
 box(-8.4,H-.1,-11.6,2.3,.2,4,0x8a5f50)
 // Free-standing signs in front of the uneven faces.
 for(const [x,z,w,text,turn] of [[13.6,-7.6,4.2,'전망대 입구 →',PI/2],[-13.6,-9,4.2,'← 공원길 따라 반대편',-PI/2]]){
  for(const s of [-1,1])box(x,1.3,z+s*1.7,.12,2.6,.12,steel)
  box(x,2.3,z,.16,1.08,w+.1,steel);sign(text,x+Math.sign(x)*.1,2.3,z,w,1,turn)
 }
 for(const z of [-13.39,-10.61]){
  box(13,1.62,z,.14,3.25,.14,0xffbf39)
  box(13,3.23,z,.24,.16,.24,white)
 }
 box(13,3.5,-12,.16,.7,3.2,steel);sign('↑ 바다 전망대',13.1,3.5,-12,3.1,.66,PI/2)
 const lights=[]
 for(let i=0;i<75;i++){
  const x=7.9-i*.2,y=stairHeight(x-.1)
  box(x,y-.14,-12,.202,.28,3.1,stone[2])
  box(x+.077,y+.005,-12,.045,.012,2.85,0xffbe38)
  if(i%5===0)box(x,y+.47,-13.24,.06,.98,.06,metal,0,0,pole)
  if(i%10===0&&i<40){
   box(x,y+3,-12,.13,.09,2.94,steel)
   lights.push([x,y+2.94,-12,2.65,0xffe2aa])
   for(let k=0;k<24;k++)lights.push([x+rand()*.7,y+3.05,-13.3+rand()*2.6,.04,[0x5affdb,0x869cff,0xff927d][k%3]])
  }
 }
 box(.5,7.73,-13.24,18.75,.075,.075,metal,0,-Math.atan(.9))
 const glow=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),lights.length)
 lights.forEach(([x,y,z,w,color],i)=>{
  glow.setMatrixAt(i,new T.Matrix4().makeScale(.06,.04,w).setPosition(x,y,z))
  glow.setColorAt(i,new T.Color(color))
 })
 group.add(glow)
 sign('← 바다 전망대',-9.64,H+.85,-11.9,1.32,.34,PI/2)
 const glass=new T.Mesh(new T.BoxGeometry(19.6,1.22,.035),new T.MeshBasicMaterial({color:0xabe4fa,transparent:true,opacity:.16,depthWrite:false}))
 glass.position.set(0,H+.64,-5.45);group.add(glass)
 for(let i=-6;i<=6;i++){
  const x=i*1.6
  box(x,H+.61,-5.45,.095,1.28,.095,steel)
  if(i>=-4)box(x,H+.52,-9.97,.09,1.06,.09,steel)
 }
 box(1.6,H+1,-9.97,16.15,.08,.08,metal)
 box(4,H+.22,-9.31,3,.44,.65,wood)
 for(const x of [-4,6]){
  box(x,H+.72,-6.58,.14,1.44,.14,metal,0,0,pole)
  box(x,H+.09,-6.58,.56,.18,.56,steel,0,0,pole)
  box(x,H+1.51,-6.58,.61,.32,.73,white)
  for(const dx of [-.14,.14])box(x+dx,H+1.52,-6.98,.19,.16,.19,0x232733,0,0,pole,PI/2)
 }
}
