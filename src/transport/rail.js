import {CatmullRomCurve3,Vector3} from '../../node_modules/three/build/three.module.js'

// Metres east/south. Interpolate the park corridor independently of vehicle roads.
const points=[
 [6767.07,180.43],[6580,317],[6360,477],[6230,572],[6161,627],
 [6110,682],[6079,731],[6034,815],[5994,888],[5936,967],
 [5885,1022],[5820,1074],[5758,1119],[5698,1146],
 [5580,1183],[5370,1241],[5180,1297],[4930,1367],[4690,1435],
 [4530,1479],[4390,1509],[4170,1533]
]
function line(points){
 const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)))
 curve.arcLengthDivisions=4000
 const length=curve.getLength()
 return (d,b=0)=>{
  const t=Math.min(1,Math.max(0,d)/length),p=curve.getPointAt(t),v=curve.getTangentAt(t)
  return {x:p.x+v.z*b+v.x*Math.min(d,0),z:p.z-v.x*b+v.z*Math.min(d,0),yaw:Math.atan2(v.z,v.x)}
 }
}
export const leg=2800-Math.PI,total=5600
// Metres along the seawall and seaward of it. The promenade and the park are laid out on this line.
export const shore=line(points)
// OSM way 450196352: the rails leave the shore and pass between the falls, 42 m inland.
const inland=[[1150,0],[1164,-2],[1176,-6.5],[1188,-13.5],[1202,-22],[1216,-30.5],[1234,-39],[1252,-42],[1268,-41.5],[1284,-38],[1300,-31.5],[1316,-22],[1333,-11.5],[1350,-3.5],[1366,0]]
const railbed=[]
for(let d=0;d<1150;d+=10)railbed.push(shore(d))
for(const [d,b] of inland)railbed.push(shore(d,b))
for(let d=1376;d<2830;d+=10)railbed.push(shore(d))
export const track=line(railbed.map(p=>[p.x,p.z]))
export function rideAt(d){
 if(d<leg)return track(d,2)
 if(d>total-leg){
  const p=track(total-d,-2)
  p.yaw+=Math.PI
  return p
 }
 const {x,z,yaw}=track(leg),t=yaw+(d-leg)/2
 return {x:x+2*Math.sin(t),z:z-2*Math.cos(t),yaw:t}
}

// Positive offset faces the tidal flats, negative offset faces the park.
export const stops=[
 [0,'승강장'],[500,'수목터널'],[875,'하늘구름광장',-53],
 [1087,'CAFE GEON',-46],[1105,'어린이물놀이장',-83],[1201,'야외무대',-62],
 [1257.5,'경관폭포'],[1690,'영종해안남로'],[2200,'해안 산책로'],
 [2530,'테니스장',-48],[2660,'송산공원',-66],[leg,'회차장']
]
export function section(d){
 const s=Math.min(d,total-d)
 return stops.reduce((a,b)=>Math.abs(s-a[0])<Math.abs(s-b[0])?a:b)[1]
}

// Nearest point in the coastal path's own coordinates, also on curved sections.
const samples=Array.from({length:Math.ceil(leg/6)+1},(_,i)=>shore(i*6))
export function shorePoint(x,z){
 if(x<4130||x>6820||z<135||z>1580)return
 let best=26**2,result
 for(let i=0;i<samples.length;i++){
  const p=samples[i],dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz
  if(d2>=best)continue
  best=d2
  const u=Math.cos(p.yaw),v=Math.sin(p.yaw)
  result={d:i*6+dx*u+dz*v,b:dx*v-dz*u}
 }
 if(result&&result.d>=-30&&result.d<leg)return result
}
