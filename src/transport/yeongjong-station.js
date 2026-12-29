import {stationPlaza} from './station-plaza.js'
import * as T from 'three'
// Local +z faces the north forecourt. The upper concourse spans the rail corridor.
import {X,Z,a,c,s,local,terrace,wall,half,start,flight,stairHeight} from './station-levels.js'
export {local}
export const stationEntry={x:X+36.7*s,z:Z+36.7*c,yaw:-Math.PI/2-a}
function view(u,v,h,angle,pitch,label){
 return [X+u*c+v*s,h,Z-u*s+v*c,angle-a,pitch,label]
}
export const stationViews=[null,
 view(26,42.6,2.1,-2.29,.21,'영종역 · 북측 광장'),
 view(0,21,1.68,-Math.PI/2,.11,'영종역 · 2번 출입구'),
 view(-21,44,1.72,-.25,.04,'영종역 · 버스 정류장'),
 view(68,34,1.83,-1.94,.2,'영종역 · 금산IC 고가도로'),
 view(75,87,34,-2.61,-.36,'영종역 · 환승 주차장'),
 view(0,36.7,1.73,Math.PI/2,.08,'영종역 · 주차장 계단'),
 view(0,56,3.23,-Math.PI/2,-.1,'영종역 · 주차장에서 본 정류장'),
 view(83,50.5,1.8,3.01,.04,'영종역 · 주차장 진입로'),
 view(28,54.7,3.24,3.12,.02,'영종역 · 환승주차장'),
 view(115,51,2.3,-2.91,.06,'영종역 · 고가 아래 주차장')]
export function stationFloor(x,z){
 const [u,v]=local(x,z)
 if(v>=start&&Math.abs(u)<=half)return v<start+flight?stairHeight(v):terrace(u,v)
 if(v>=wall)return terrace(u,v)
 if(Math.abs(u)>90||v>14||v< -63)return 0
 if(v>=-6)return Math.abs(u)<4?(14-v)*.4:0
 if(v< -43)return Math.abs(u)<4?(63+v)*.4:0
 return Math.abs(u)<(v>=-16?21:6)?8:0
}
export function stationOpen(x,z){
 if(Math.abs(x-X)>130||Math.abs(z-Z)>130)return true
 const [u,v]=local(x,z),w=Math.abs(u)
 if(Math.abs(u-91)<4.7&&Math.abs(v-37)<1.2)return false
 if(v>=start&&v<start+flight&&Math.abs(w-half)<.26)return false
 if(Math.abs(v-wall)<.36&&w>=half-.22&&terrace(u,wall)>.22)return false
 if(u>=-32&&u<=46&&Math.abs(v-72)<.56)return false
 if(w>20.9&&w<21.9&&v>=-13&&v<14)return false
 if(v>14||v< -63)return true
 if(v>=-6||v< -43)return w<3.65||w>(v< -43?4.9:21.3)
 if(v>=-16)return w>21||w<20.5&&!(w>8&&w<13&&v< -12)&&!(Math.abs(v+10)<.6&&Math.abs(u-Math.round(u/1.8)*1.8)<.39&&w>.8&&w<6)
 return w<5.55||w>90
}
export function stationModel(scene,data,lotCar){
 data.buildings=data.buildings.filter(([,p])=>!(p.length===4&&p[0][0]===2130&&p[0][1]===-2481.8)&&!(p.length===33&&p[0][0]===2129&&p[0][1]===-2432.3))
 const group=new T.Group(),batches=new Map(),unit=new T.BoxGeometry()
 group.position.set(X,0,Z);group.rotation.y=a;scene.add(group)
 const white=0xe4e9ee,blue=0x125392,steel=0x526575,glass=0x477e97,yellow=0xffc54a
 function box(x,y,z,w,h,d,color,rz=0,rx=0){
  if(!batches.has(color))batches.set(color,[])
  const o=new T.Object3D()
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.updateMatrix()
  batches.get(color).push(o.matrix)
 }
 function sign(x,y,z,w,h,text,back=false,bg='#073963',ink='white'){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=Math.round(1024*h/w)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,canvas.height)
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+canvas.height*.64+'px sans-serif';ctx.fillText(text,512,canvas.height*.53,956)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:.4}))
  m.position.set(x,y,z);if(back)m.rotation.y=Math.PI;group.add(m)
 }
 stationPlaza(group,box,sign,lotCar)
 box(0,.018,18.9,48,.06,9.6,0xb8b9b3)
 // Recessed lighting, window framing and tactile guidance through the concourse.
 for(let j=0;j<9;j++){
  box(0,13.78,-14+j*3.6,39,.13,.16,steel)
  for(const k of [-1,1])box(k*3,13.68,-14+j*3.6,3.5,.1,.38,0xfff6d2)
 }
 for(let j=0;j<7;j++){
  box(0,12.56,-17-j*4,3.3,.09,.44,0xfff7dd)
  box(0,8.01,-18-j*4,11.6,.022,.038,0xa6aeb6)
 }
 box(0,8.04,-24.5,.68,.04,37,yellow)
 box(0,7.77,-11,42,.46,10,white)
 for(const side of [-1,1]){
  box(side*12.5,3.75,4,17,7.5,20,0xb4bbc0)
  box(side*12.5,7.85,4,17,.7,20,steel)
  for(let j=0;j<8;j++){
   const x=side*(5.15+j*2.08)
   box(x,4.6,14.04,1.94,5.4,.14,glass)
   box(x,10.65,-5.94,1.95,5,.12,glass)
   box(x,10.65,-16,1.95,5,.12,glass)
   box(x,5.7,14.13,2,.11,.1,white)
  }
  for(let j=0;j<7;j++){
   const u=side*(6.2+2.08*j)
   box(u,4.6,14.18,.1,5.5,.24,white)
   box(u,8.57,14.12,1.96,.36,.28,blue)
  }
  box(side*12.5,3.42,15.1,16.8,.22,2.5,steel)
  box(side*12.5,3.28,16,15,.07,.17,0xfff6de)
  for(const x of [4.3,12,20.5])box(side*x,7.3,13.68,.48,14.6,.62,white)
  box(side*20.9,10,-11,.22,5,10,glass)
  box(side*10.5,8.9,-14,4,1.8,2,blue)
  sign(side*10.5,9.25,-12.96,3.9,.66,side<0?'승차권   Tickets':'고객안내센터')
  for(let i=1;i<=3;i++){
   box(side*i*1.8,8.52,-10,.38,1.04,1.1,steel)
   box(side*i*1.8,9.06,-10,.35,.05,.4,0x54edbd)
  }
  for(const x of [7,14,20]){
   box(side*x,.54,20,3,.14,.68,0x975e3b)
   for(const k of [-1,1])box(side*x+k,.27,20,.13,.54,.51,steel)
  }
 }
 box(0,14.03,-11,42,.26,10,white)
 sign(0,4.57,14.2,7,.96,'②   공항철도   AREX   ↑')
 box(0,4.57,14.1,8,.98,.15,blue)
 sign(0,11.32,-15.9,10,1.05,'← 인천공항     타는 곳     서울역 →')
 sign(0,11,-17,9,1,'②   나가는 곳   Exit',true)
 sign(0,5,-60,8,1.25,'①   영종역   Yeongjong',true)
 for(const k of [-1,1]){
  box(k*4.2,2.8,-60,.4,5.6,.4,steel)
  box(k*4.25,4,-53,.44,8,19.8,glass)
  box(k*4.25,8.25,-53,.56,.52,20,white)
  for(let j=0;j<6;j++)box(k*4.51,4,-62+j*3.55,.12,8,.18,white)
 }
 box(0,5,-59.88,8.4,1.4,.2,white)
 sign(0,11,-42,7,1,'①   나가는 곳   Exit')
 for(const end of [0,1]){
  const start=end?-63:14,dir=end?1:-1
  for(let j=0;j<50;j++){
   box(0,j*.16+.005,start+dir*(j+.5)*.4,8,.16,.41,0x818e95)
   box(0,j*.16+.085,start+dir*(j+.08)*.4,8,.018,.055,white)
  }
  for(const k of [-3.85,3.85]){
   box(k,4.55,start+dir*10,.24,1,21.55,glass,0,-dir*.381)
   box(k,5.06,start+dir*10,.28,.1,21.55,steel,0,-dir*.381)
  }
 }
 box(0,7.74,-29.5,12,.52,27,white)
 box(0,12.8,-29.5,13,.34,27,white)
 for(const k of [-1,1]){
  box(k*5.86,8.6,-29.5,.2,1.2,27,glass)
  for(let j=0;j<=6;j++)box(k*5.86,10,-16-j*4.5,.24,5,.25,steel)
  const v=-30+k*6
  box(0,.5,v,180,1,5,0xa7afb2)
  box(0,1.03,v-k*2,180,.045,.55,yellow)
  box(0,5.35,v,156,.25,6,white)
  for(let j=-9;j<=9;j++){
   box(j*8,3.1,v,.2,4.3,.2,steel)
   box(j*8,2.1,v-k*2.4,7.9,2.2,.1,glass)
  }
  for(const d of [-.75,.75])box(0,.18,-30+k*1.75+d,240,.17,.14,steel)
 }
 for(let j=-120;j<120;j++)box(j,.08,-30,.19,.15,7,0x726759)
 for(let j=0;j<5;j++){
  const x=12+j*15
  box(x,2.07,-28.25,14.8,3.4,3,white)
  box(x,1.27,-26.73,14.8,.38,.08,blue)
  for(let i=-3;i<=3;i++)box(x+i*2,2.59,-26.72,1.68,1.18,.1,0x243c50)
 }
 for(const [color,mats] of batches){
  const mesh=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color}),mats.length)
  mats.forEach((m,i)=>mesh.setMatrixAt(i,m));group.add(mesh)
 }
 return group
}
