import * as T from 'three'
import {escalators,rise} from '../airport/escalators.js'
import {avatar} from '../player/avatar.js'
export const stops=[
 ['영종역','Yeongjong','A072'],['운서역','Unseo','A08'],['공항화물청사역','Cargo Terminal','A09'],
 ['인천공항1터미널역','Incheon Airport Terminal 1','A10'],['인천공항2터미널역','Incheon Airport Terminal 2','A11']
]
export const entries=[null,{x:-642,z:-269,yaw:.549},{x:-1974,z:3468,yaw:-2.18}]
const grey=0x899499,silver=0xc7d0d4,white=0xf1f3ee,dark=0x24343f,blue=0x1474b3,yellow=0xffc33c
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,24)
function kit(group){
 const batches=new Map(),signs=new Map()
 function box(x,y,z,w,h,d,color,rotation=0,round=false){
  const key=color+(round?0x1000000:0)
  if(!batches.has(key))batches.set(key,[])
  const o=new T.Object3D()
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.x=rotation;o.updateMatrix()
  batches.get(key).push(o.matrix)
 }
 function sign(x,y,z,w,h,title,sub='',angle=0,bg='#152634'){
  const key=[title,sub,w,h,bg].join('|')
  if(signs.has(key)){
   const copy=signs.get(key).clone()
   copy.position.set(x,y,z);copy.rotation.y=angle;group.add(copy)
   return copy
  }
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=Math.round(1024*h/w)
  const g=canvas.getContext('2d'),H=canvas.height
  g.fillStyle=bg;g.fillRect(0,0,1024,H)
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='white'
  g.font='bold '+H*(sub?.45:.64)+'px sans-serif';g.fillText(title,512,H*(sub?.34:.52),956)
  if(sub){g.font='bold '+H*.23+'px sans-serif';g.fillStyle='#a0e1ff';g.fillText(sub,512,H*.785,970)}
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.FrontSide}))
  mesh.position.set(x,y,z);mesh.rotation.y=angle;group.add(mesh)
  signs.set(key,mesh)
  return mesh
 }
 function finish(){
  for(const [key,list] of batches){
   const mat=key===0x91aebe?new T.MeshBasicMaterial({color:key,transparent:true,opacity:.12,depthWrite:false}):new T.MeshStandardMaterial({color:key&0xffffff,roughness:.68})
   const mesh=new T.InstancedMesh(key>0xffffff?cylinder:cube,mat,list.length)
   list.forEach((m,i)=>mesh.setMatrixAt(i,m));group.add(mesh)
  }
 }
 return {box,sign,finish}
}
const cargo={x:-1994,z:3439,angle:.61}
export function cargoDoor(p){
 const dx=p.x-cargo.x,dz=p.z-cargo.z
 if(Math.abs(dx)>20||Math.abs(dz)>20)return false
 const c=Math.cos(cargo.angle),s=Math.sin(cargo.angle)
 return Math.abs(dx*c-dz*s)<6.5&&dx*s+dz*c<=7.5&&dx*s+dz*c>6
}
export function cargoExterior(scene,data){
 data.buildings=data.buildings.filter(([,p])=>p[0][0]!==-2028.6||p[0][1]!==3455.9)
 const g=new T.Group(),{box,sign,finish}=kit(g)
 scene.add(g);g.position.set(cargo.x,0,cargo.z);g.rotation.y=cargo.angle
 box(0,.02,10,79,.08,36,0xafafb0)
 for(let x=-38;x<=38;x+=2)box(x,.064,16,.024,.008,23,grey)
 for(let z=8;z<=27;z+=2)box(0,.064,z,78,.008,.024,grey)
 box(0,.09,25,26,.05,.48,yellow)
 box(0,3.57,7.55,16,.2,3.3,silver)
 box(0,3.51,9.2,16,.28,.1,blue)
 for(const k of [-1,1]){
  box(k*7.65,1.8,8.75,.24,3.5,.24,silver,0,true)
  box(k*4,3.43,8.4,5,.06,.19,0xfff2ce)
  sign(k*4,3.05,6.61,4.9,.6,(k<0?'①':'②')+'   ↓  B1  대합실','',0,'#155489')
  for(let j=0;j<4;j++){
   const x=k*(2.2+j*1.2)
   box(x,1.42,6.54,1.13,2.7,.06,0x366177)
   box(x,1.23,6.59,1.13,.12,.04,blue)
  }
 }
 box(0,2.38,0,62,4.76,12,0x2b6474)
 for(let i=-33;i<=33;i+=2)box(i,2.45,6.04,.09,4.9,.12,silver)
 for(let j=0;j<3;j++)box(0,1.55+j*1.52,6.08,68,.08,.12,silver)
 for(let i=-37;i<37;i++){
  const y=x=>5.65-.038*Math.max(0,Math.abs(x)-26)**2
  const h=y(i+.5)
  box(i+.5,h,0,1.1,.46,15,white)
  box(i+.5,h-.25,7.53,1.06,.64,.2,white)
 }
 for(const k of [-1,1]){
  box(k*4,1.7,6.3,5,3.4,.35,dark)
  box(k*4,1.7,6.5,.1,3.4,.08,white)
  box(k*4,.08,16,.55,.04,19,yellow)
  for(let j=-3;j<=3;j++)box(k*(12+j*2),2.45,6.25,.17,5,.22,white)
 }
 sign(0,4.46,7.67,16,1.26,'A09   공항화물청사역   Cargo Terminal')
 finish();return g
}
// Platform origin is the centre pair of doors. The train stays in the camera's
// coordinate frame while scenery and station platforms slide past the windows.
// Platform is y=0. The concourse sits above the tracks at Yeongjong and below at Unseo.
export const platformLevel=['1층','2층','B2','B4','B3']
const sections=n=>n===3?3:n===4?2:1
export const hallHeight=n=>n===1?-6:6*sections(n)
// Each 12 m run is followed by a 2 m landing except at the concourse.
export const hallEdge=n=>-24-14*(sections(n)-1)
export function flightHeight(n,x){
 const distance=Math.max(0,-12-x),level=Math.floor(distance/14)
 return Math.sign(hallHeight(n))*6*Math.min(sections(n),level+Math.min(1,(distance%14)/12))
}
export const lanes=[4.25,5.75,7.25]
function railFlight(g,i,k){
 const y=hallHeight(i),base=6*k,start=-12-14*k
 const ramp=new T.Group()
 ramp.position.set(start,base,0);ramp.rotation.y=-Math.PI/2
 ramp.scale.set(.9,6/rise,1);g.add(ramp)
 const animate=escalators(ramp,[-1,1].map(dz=>({
  x:lanes[dz+1]/.9,z:dz===1?0:12,dz,dir:dz*Math.sign(y),from:dz===1?1:1+Math.sign(y)
 })))
 const {box:part,finish}=kit(ramp)
 for(let j=0;j<36;j++){
  const top=(j+(y>0?1:0))*Math.sign(y)*rise/36
  part(5.75/.9,top-.12,(j+.5)/3,1.69,.24,.34,silver)
  part(5.75/.9,top+.005,(j+.1)/3,1.64,.012,.045,dark)
 }
 finish()
 if(i>=3){
  const {box,sign,finish}=kit(g)
  const wall=i===3?0x687985:0xc1d4cf
  for(const z of [3.5,8]){
   box(start-7,base+5.3,z,14,10.6,.1,wall)
   for(let j=0;j<12;j++)box(start-j-.5,base+1.6+j*.5,z,1,.13,.15,white)
  }
  box(start-7,base+10.6,5.75,14,.2,4.65,wall)
  for(let j=1;j<13;j+=3)box(start-j,base+10.42,5.75,.24,.1,3.9,0xfff8dc)
  if(k){
   box(start+1,base-.14,5.75,2,.28,4.55,silver)
   for(const z of [5,6.5])box(start+1,base+.55,z,2,1.1,.08,dark)
   for(const d of [-1,1])sign(start+1+d*.04,base+3.2,5.75,3.8,.7,
    'B'+(sections(i)+1-k)+'   '+(d>0?'↑ 여객터미널':'↓ 일반열차'),d>0?'B1   Terminal':platformLevel[i]+'   All Stop Train',d*Math.PI/2,'#145681')
  }
  finish()
 }
 return animate
}
function concourse(g,i){
 const y=hallHeight(i),accent=[0x16558b,0x197578,0x31536c,0x324d68,0x23695e][i]
 const animations=Array.from({length:sections(i)},(_,k)=>railFlight(g,i,k))
 g.animate=time=>animations.forEach(update=>update(time))
 const hall=new T.Group()
 hall.position.x=hallEdge(i)+24;g.add(hall)
 const {box,sign,finish}=kit(hall)
 box(-31,y-.15,5.75,14,.3,12,0xd5d2c9)
 box(-31,y+4.6,5.75,14,.2,12,white)
 for(let j=-37;j<=-25;j++){
  box(j,y+.006,5.75,.018,.01,12,grey)
  if(j%2)box(j,y+4.43,5.75,.22,.1,10,0xfffae4)
 }
 for(const z of [-.25,11.75]){
  box(-31,y+2.25,z,14,4.5,.14,i?0x76959e:0x91aebe)
  box(-31,y+1,z,14,.22,.2,accent)
  for(let x=-38;x<=-24;x+=2)box(x,y+2.3,z,.13,4.6,.24,white)
 }
 for(const z of [1.5,10]){
  box(-24,y+2.25,z,.2,4.5,3.5,accent)
  box(-38,y+2.25,z,.2,4.5,3.5,grey)
  box(-34,y+.93,z,1.2,1.86,.85,silver)
  box(-34,y+1.3,z,.88,.54,.89,dark)
 }
 if(i<3)for(const z of [3.5,5,6.5,8]){
  box(-30,y+.51,z,1.65,1.02,.26,silver)
  box(-30,y+1.05,z,1.58,.08,.28,dark)
  box(-30.55,y+1.1,z,.25,.03,.22,0x12cc93)
 }
 for(const z of [4.25,7.25])box(-31,y+.02,z,14,.03,.26,yellow)
 if(i===2){
  for(let x=-37;x<=-25;x+=2){
   box(x,y+4.27,5.75,.08,.13,12,grey)
   box(x,y+.013,5.75,.015,.01,12,silver)
  }
  for(let z=.75;z<12;z++)box(-31,y+.008,z,14,.01,.018,grey)
  sign(-34,y+2.42,1.5,2.65,.63,'승차권 발매기','Tickets',0,'#18558a')
  sign(-34,y+2.42,10,2.65,.63,'고객안내센터','Information',Math.PI,'#18558a')
  box(-34,y+1.22,9.53,1.32,1,.06,0x436678)
  box(-34,y+.9,9.42,1.46,.09,.28,white)
  sign(-24.14,y+2.35,1.5,3,.78,'A09   공항화물청사','Cargo Terminal',-Math.PI/2)
  sign(-24.14,y+2.35,10,3,.78,'B2   일반열차','All Stop Train',-Math.PI/2)
  box(-18,10.5,5.75,12,.2,5,white)
  for(const z of [3.42,8.08]){
   box(-18,8.25,z,12,4.5,.13,0xdcd9ce)
   box(-18,7.6,z,12,.18,.16,accent)
  }
  for(let x=-23;x<=-13;x+=2)box(x,10.31,5.75,.27,.12,4,0xfff9ee)
 }
 if(i>=3){
  const terminal='제'+(i-2)+'여객터미널'
  for(let j=-37;j<=-25;j++){
   box(j,y+4.35,5.75,.14,.15,12,i===3?dark:0xb98b64)
   box(j,y+.012,5.75,.02,.008,12,silver)
  }
  for(const z of [1.5,10]){
   sign(-34,y+2.42,z,2.8,.8,stops[i][2]+'   '+terminal,'B1   Transportation Center',z<5?0:Math.PI)
   box(-27,y+2.25,z,i===3?1.15:.7,4.5,i===3?1.15:.7,white,0,true)
   box(-27,y+1.4,z,1.18,.2,1.18,accent,0,true)
  }
  sign(-30,y+3.35,5.75,6,.98,'↓ '+platformLevel[i]+'   일반열차 타는 곳','AREX   All Stop Train',-Math.PI/2,'#075587')
  sign(-37.8,y+3,5.75,5,1,'↑ B1   '+terminal,'Terminal '+(i-2)+'   Arrivals',Math.PI/2,'#005947')
 }else{
  sign(-30,y+3,5.75,6,1,'↑  타는 곳    '+stops[i][1],i===2?'B2   Trains':'2F   Trains',-Math.PI/2,'#085587')
  sign(-37.8,y+3,5.75,5,1,'①  ②   나가는 곳','Exit',Math.PI/2,'#815c10')
 }
 for(const [x,h,d] of [[-24,y,-1],[-12-hall.position.x,0,1]]){
  sign(x,h+3.1,5.75,4.6,.8,d<0?'타는 곳     계단     진입금지':'진입금지     계단     나가는 곳','AREX   ·   '+stops[i][1],d*Math.PI/2,d<0?'#075787':'#735619')
 }
 if(i<3)for(const z of [3.5,8]){
  box(-18,y/2,z,12,6,.09,silver)
  box(-18,1,z,12,.09,.12,dark)
 }
 if(!i)box(-18,10.5,5.75,12,.2,5,white)
 finish()
}
function platform(i){
 const g=new T.Group(),{box,sign,finish}=kit(g),[name,en,code]=stops[i]
 const high=i<2,H=high?5.8:4.15
 const title=code+'   '+name.slice(0,-1)
 const neighbors=(stops[i-1]?.[0]||'청라국제도시역')+'   ←     '+en+'     →   '+(stops[i+1]?.[0]||'종착')
 concourse(g,i)
 if(i===1){
  box(-37,-.14,4.2,26,.28,8.4,0xa5afb6)
  box(19,-.14,4.2,62,.28,8.4,0xa5afb6)
  box(-18,-.14,1.75,12,.28,3.5,0xa5afb6)
 }else box(0,-.14,4.2,100,.28,8.4,[0xa1a4a3,0xa5afb6,0xd5d0c5,0xe4dfcf,0xdedbd2][i])
 for(let j=-48;j<=48;j+=2)if(i!==1||j<=-24||j>=-12)box(j,.004,4,.02,.01,8,grey)
 for(let j=1;j<=8;j++)if(i!==1||j<4)box(0,.006,j,99,.011,.016,grey)
 for(let j=0;j<4;j++)box(0,.02,1.06+j*.08,99,.026,.064,yellow)
 const airport=i>=3
 const ceiling=i===3?0x525e66:white
 if(i!==1){
  box(-36.5,H,4.1,25,.15,9,ceiling)
  box(18.5,H,4.1,61,.15,9,ceiling)
  box(-18,H,1.5,12,.15,3.8,ceiling)
 }
 if(i===1)for(let j=-6;j<=6;j++){
  if(!j)continue
  box(0,H-j*j*.049,4+j*.72,98,.14,.86,white,j*.136)
 }
 for(let x=-45;x<=45;x+=5){
  const gap=x<=-10&&x>=-25
  if(!gap)box(x,H-.16,4,.15,.21,8.6,silver)
  for(const z of [1.6,6])if(!gap)box(x,H-.3,z,4.35,.1,.25,0xffffff)
  for(const k of [-1,1])box(x+k*1.68,1.42,.01,1.58,.12,.08,grey)
  for(const k of [-1,1]){
   box(x+1.68*k,1.31,0,.12,2.62,.15,dark)
   box(x+k*1.68,.48,0,1.61,.96,.1,silver)
  }
  box(x,2.8,0,5,.53,.34,i===0?grey:silver)
  box(x,2.67,.185,4.98,.048,.03,blue)
  box(x,.023,.62,1.72,.018,.38,yellow)
  if(high){
   box(x,3.89,0,5,1.59,.23,silver)
   for(let j=0;j<8;j++)box(x,3.18+j*.18,.13,4.96,.06,.04,grey)
  }
  if(i===1){
   box(x,2.4,8.1,.16,4.8,.18,white)
   box(x,1,8.1,5,.09,.1,grey)
   box(x,1.7,8.1,5,.09,.1,grey)
  }else{
   box(x,2.5,8.25,4.99,5,.18,i===2?0xdbd8ce:silver)
   if(i===2)for(let j=0;j<8;j++)box(x,1.4+.1*j,8.12,5,.04,.1,grey)
  }
  if(x%10===0){
   sign(x,2.96,.22,4.6,.58,title+'   '+en,'',0,'#12558a')
   if(gap)continue
   sign(x,1.87,8.06,4.35,1.05,title,neighbors,Math.PI)
   if(airport&&x!==-20){
    const size=i===3?1.34:.82
    box(x+3,2,5.9,size,4,size,i===3?silver:white,0,true)
    if(i===3)for(let j=0;j<10;j++)box(x+3,2.3+j*.09,5.9,size+.04,.045,size+.04,grey,0,true)
    box(x+3,.1,5.9,size+.04,.2,size+.04,dark,0,true)
   }else if(i===0)box(x+3,2.9,5.9,.4,5.8,.4,white,0,true)
   if(!airport||x!==-20)for(const k of [-1,1]){
    sign(x,3.16,3.76,4.35,.96,title,neighbors,k*Math.PI/2)
   }
   for(const z of [2,5.5])box(x,3.62+(H-3.62)/2,z,.045,H-3.62,.045,dark)
   for(let j=0;j<3;j++){
    box(x-3+j*.78,.23,6.85,.55,.46,.55,silver)
    box(x-3+j*.78,.49,6.85,.71,.08,.69,i===3?0x875944:blue)
   }
  }
 }
 if(airport){
  for(const x of [-35,-5,15,35]){
   sign(x,2.65,8.06,4.6,.58,platformLevel[i]+'  일반열차   ·   '+stops[i][2],'',Math.PI,i===3?'#164779':'#196359')
   box(x,1.17,8.08,5,.15,.09,i===3?blue:0x227569)
  }
  for(let j=-48;j<=48;j+=i===3?1:2){
   if(j< -11&&j> -25)continue
   box(j,H-.12,4,i===3?.09:.035,i===3?.21:.04,8.3,i===3?dark:grey)
  }
 }else if(i===2){
  for(let x=-47;x<=47;x+=2){
   box(x,H-.11,1.65,.055,.1,3.3,grey)
   if(x< -24||x> -12)box(x,H-.11,5.9,.055,.1,5.2,grey)
  }
  for(const x of [-35,-5,15,35]){
   sign(x,2.6,8.02,4.5,.74,'B2   공항화물청사','A09   Cargo Terminal',Math.PI,'#145a89')
   box(x,1.15,8.08,4.96,.13,.08,blue)
  }
 }
 finish();return g
}
function train(scene){
 const {box,sign,finish}=kit(scene),doors=[]
 box(0,-.12,-1.85,39,.23,3.24,0x718596)
 box(0,2.49,-1.85,39,.15,3.24,white)
 for(let i=-16;i<=16;i+=4){
  box(i,2.37,-1.85,.05,.05,2.95,grey)
  box(i,.004,-1.85,.024,.014,3,grey)
 }
 for(const k of [-1,1]){
  box(k*19.39,1.1,-1.85,.12,2.2,1.2,dark)
  box(k*19.3,1.26,-1.85,.05,.78,.85,0x617887)
  sign(k*19.23,2.21,-1.85,1.9,.28,'AREX    일반열차','',-k*Math.PI/2)
 }
 for(const k of [-1,1]){
  box(19.5*k,1.24,-1.85,.13,2.48,3.23,silver)
  box(0,2.38,-1.85+k*.73,39,.06,.22,0xffffff)
  const z=k===1?-.28:-3.42
  for(const side of [-1,1])box(side*18.5,1.22,z,2,2.44,.15,white)
  for(let x=-15;x<=15;x+=5){
   for(const side of [-1,1]){
    const u=x+side*1.65
    box(u,.52,z,1.7,1.04,.085,white)
    box(u,1.35,z,1.69,.74,.04,0x91aebe)
    box(u+.812,1.35,z,.06,.74,.07,dark)
    box(u,1.97,z,1.7,.58,.085,white)
    box(u,.76,z+k*.055,1.7,.26,.04,blue)
    box(u,.2,z-k*.22,1.58,.4,.34,grey)
    box(u,.48,z-k*.34,1.63,.16,.58,0x357bbc)
    for(const offset of [-.28,.28])box(u+offset,.57,z-k*.34,.02,.015,.56,0x1c507f)
    box(u,.82,z-k*.105,1.63,.6,.14,0x25629b)
    box(x+side*.93,1.22,z-k*.63,.055,2.44,.055,silver,0,true)
    if(k===1){
     const leaf=new T.Group(),parts=kit(leaf)
     parts.box(0,.465,0,.8,.93,.07,silver)
     parts.box(0,2.09,0,.8,.42,.07,silver)
     for(const k of [-1,1])parts.box(k*.36,1.405,0,.08,.96,.07,silver)
     parts.box(0,1.405,0,.64,.95,.018,0x91aebe)
     parts.box(0,.68,.06,.8,.18,.035,blue)
     parts.finish();scene.add(leaf);doors.push({leaf,x,side})
    }
   }
   if(k===-1){
    box(x,1.14,z,1.6,2.28,.08,silver)
    box(x,1.4,z+.05,1.35,.95,.04,dark)
    box(x,1.4,z+.08,1.23,.81,.03,0x43515c)
   }
   sign(x,2.12,z-k*.09,1.54,.23,'영종  •  운서  •  화물청사  •  T1  •  T2','',k===1?Math.PI:0,'#073964')
   box(x,2.33,z,5,.23,.1,blue)
   box(x,2.11,z-k*.64,5,.04,.04,silver)
   for(let j=-2;j<=2;j++){
    box(x+j*.58,1.98,z-k*.64,.03,.25,.035,grey)
    box(x+j*.58,1.85,z-k*.64,.16,.04,.05,blue)
   }
   if(k===1)sign(x,2.34,z+.065,2.25,.21,'AREX     공항철도','',0,'#155a93')
  }
 }
 finish()
 return open=>{for(const {leaf,x,side} of doors)leaf.position.set(x+side*(.4+.8*open),0,-.38)}
}

const times=[14,16,12,13]
export function railway(){
 const scene=new T.Scene(),person=avatar(scene),door=train(scene),cache=new Map()
 scene.background=new T.Color(0xb5d7eb)
 scene.fog=new T.Fog(0xcddeed,25,68)
 scene.add(new T.HemisphereLight(0xf4fcff,0xf7ede0,2.13))
 const sun=new T.DirectionalLight(0xfff8e7,1.38)
 sun.position.set(5,9,4);scene.add(sun)
 const landscape=new T.Group(),tunnel=new T.Group()
 for(const layer of [landscape,tunnel]){
  scene.add(layer)
  const {box,finish}=kit(layer)
  for(let i=-16;i<=16;i++){
   const x=i*8
   for(const side of [-1,1]){
    if(layer===landscape){
     const h=5+Math.sin(i*7)*3
     box(x,h/2-2,side*22,7,h,5,0x9aafbc)
     for(let j=0;j<3;j++)box(x,h-3-j,side*19.44,6,.48,.15,0x436381)
     box(x,-.5,side*10,.15,8,.18,grey)
     box(x,-.88,side*9,8,.75,16,0x739566)
    }else{
     box(x,1.5,side*12,8,10,.3,0x192433)
     box(x,2.15,side*11.7,.35,1,.12,white)
     box(x,3.55,side*11.7,8,.13,.1,grey)
    }
   }
  }
  finish()
 }
 function station(n){
  if(!cache.has(n)){const g=platform(n);cache.set(n,g);scene.add(g)}
  return cache.get(n)
 }
 function update(h,dt,cam,yaw,pitch,pose,speed){
  const run=h.travel,dir=h.dir
  const t=run?Math.min(1,h.elapsed/times[Math.min(h.n,h.n+dir)]):0
  const fraction=t*t*(3-2*t),distance=420*fraction
  for(const g of cache.values())g.visible=false
  const current=station(h.n)
  current.visible=true;current.position.x=-dir*distance
  if(run){
   const next=station(h.n+dir)
   next.visible=true;next.position.x=dir*(420-distance)
  }
  h.stepTime=(h.stepTime??0)+dt
  const section=h.n+dir*fraction
  tunnel.visible=section>1.44
  landscape.visible=!tunnel.visible&&!(h.n===1&&(h.flight||h.concourse))
  scene.background.set(tunnel.visible?0x162432:0xa2cee7)
  scene.fog.color.copy(scene.background)
  landscape.position.x=tunnel.position.x=-dir*(distance%48)
  door(run?0:Math.min(1,h.dwell/.65,h.open))
  current.animate?.(h.stepTime)
  const y=h.y||0
  person(new T.Vector3(h.x,y,h.z),yaw+pose.angle,speed,'walk',dt,!h.aboard,pose)
  const dx=Math.cos(yaw),dz=Math.sin(yaw)
  if(h.flight){
   const d=h.flight.direction,slope=(flightHeight(h.n,h.x+d)-flightHeight(h.n,h.x-d))/2
   cam.position.set(h.x-d*2.45,y+2.35-slope*1.9,h.z)
   cam.lookAt(h.x+d*1.7,y+1.1+slope*1.7,h.z)
   return
  }
  let d=h.aboard?0:3
  while(d>0&&(h.concourse?h.x-d*dx<hallEdge(h.n)-13.7||h.z-d*dz<0||h.z-d*dz>11.5:h.z-d*dz<.35||h.z-d*dz>7.95))d-=.12
  cam.position.set(h.x-d*dx,h.aboard?1.52+Math.min(.66,pose.air):y+1.7+d*.19,h.z-d*dz)
  cam.lookAt(h.x+2*dx,(h.aboard?cam.position.y:y+1.68-d*.21)+pitch*2,h.z+2*dz)
 }
 return {scene,updateRail:update,hallEdge,platformLevel}
}
export function journey(n,hall){
 return {site:{key:'arex'},floor:n+1,hall,n,x:5,z:3.3,dir:n===4?-1:1,open:1,aboard:false,dwell:6,travel:false,elapsed:0}
}
export function rideStep(h,dt){
 h.open=Math.min(1,h.open+dt*2)
 if(!h.aboard)return
 if(h.travel){
  h.elapsed+=dt
  if(h.elapsed+1e-8>=times[Math.min(h.n,h.n+h.dir)]){
   h.n+=h.dir;h.floor=h.n+1;h.travel=false;h.open=0;h.dwell=9;h.elapsed=0
  }
 }else if(h.n+h.dir>=0&&h.n+h.dir<stops.length){
  h.dwell=Math.max(0,h.dwell-dt)
  if(h.dwell<1e-8){h.dwell=0;h.travel=true;h.elapsed=0}
 }
}
export function railFree(h,x,z){
 if(h.aboard)return Math.abs(x)<16.7&&z> -2.47&&z< -1.22
 if(h.concourse){
  x-=hallEdge(h.n)+24
  if(h.n>=3&&Math.abs(x+27)<1&&Math.min(Math.abs(z-1.5),Math.abs(z-10))<1)return false
  return x>=-37.6&&x<=-24&&z>.2&&z<11.3&&
  !(h.n<3&&Math.abs(x+30)<1.1&&[3.5,5,6.5,8].some(v=>Math.abs(v-z)<.42))&&
  !(Math.abs(x+34)<.93&&(Math.abs(z-1.5)<.8||Math.abs(z-10)<.8))
 }
 if(x< -12&&x> -24&&z>3.2)return false
 if(Math.abs(x)>38||z<.46||z>7.74)return false
 if(x> -26&&x< -8)return true
 const u=x-10*Math.round((x-3)/10)
 return !(Math.abs(u-3)<.99&&Math.abs(z-5.9)<1.01&&h.n!==1&&h.n!==2||u>5.18&&u<8&&Math.abs(z-6.85)<.62)
}
export function railStatus(h){
 const next=h.n+h.dir,terminal=!stops[next]
 if(!h.aboard)return (h.dir>0?'2터미널':'영종')+' 방면 · 승강장'
 if(terminal)return '운행 구간 끝 · 하차해 주세요'
 if(!h.travel)return Math.ceil(h.dwell)+'초 후 출발 · '+stops[next][0]
 return '다음 역  '+stops[next][0]+' · '+Math.ceil(times[Math.min(h.n,next)]-h.elapsed)+'초'
}
