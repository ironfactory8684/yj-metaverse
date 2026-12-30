import {shore} from '../transport/rail.js'
const {cos,sin,hypot,PI}=Math

// Measured in metres along the seawall (d) and seaward of it (b) on aerial imagery and OSM.
export const zone=[720,1345]
function spot(d,b,turn=0){
 const p=shore(d,b)
 return {d,b,x:p.x,z:p.z,r:PI-p.yaw+turn}
}
// Same local axes as the park sites: x back towards the boarding platform, z towards the sea.
export const spots={
 stage:spot(928,-87,-.585),lookout:spot(1010,-34,.4),cafe:spot(1087,-46),pool:spot(1105,-83),
 theatre:spot(1201,-62),pavilion:spot(1188,-41,.35),hut:spot(1072,14.6)
}
export const crossing=1060
export const spirals=[[846,-32,8.4],[877,-61,7],[771,-30,7]]
const inland=[[700,-110],[740,-101],[780,-95],[820,-94],[860,-98],[900,-106],[940,-115],[980,-123],[1020,-132],[1060,-137],[1100,-140],[1160,-142],[1220,-141],[1244,-137],[1262,-108],[1280,-68],[1300,-42],[1320,-27],[1345,-18]]
export function roadside(d){
 const i=Math.max(1,inland.findIndex(p=>p[0]>=d)),[a,b]=inland[i-1],[c,e]=inland[i]
 return b+(e-b)*(d-a)/(c-a)
}
export function local(s,x,z){
 const a=x-s.x,b=z-s.z
 return [a*cos(s.r)-b*sin(s.r),a*sin(s.r)+b*cos(s.r)]
}
const centre=shore(1040,-50)
export function plazaBlocked(x,z){
 if(hypot(x-centre.x,z-centre.z)>230)return false
 const box=(s,u0,u1,v0,v1)=>{const [u,v]=local(s,x,z);return u>u0&&u<u1&&v>v0&&v<v1}
 const {stage,lookout,cafe,pavilion,theatre,hut}=spots
 const [u,v]=local(cafe,x,z),[p,q]=local(theatre,x,z),r=hypot(p,q),a=Math.atan2(p,-q)
 return hypot(u/20.8,v/8.4)<1||v>0&&hypot((u+3)/16.4,v/16.6)<1||
  box(lookout,-3.3,2.9,-9,-2.6)||box(lookout,-2.9,2.9,4.8,8.8)||box(stage,-15.8,12.8,-4.8,7.8)||
  box(pavilion,-4.9,4.9,-2.9,2.9)||box(hut,-4.8,4.8,-1.6,1.6)||r<11||r>15.2&&r<34.8&&a>-1.2&&a<1.07
}

// OSM way 234784005: out from the shore, then parallel to it.
export const breakwater=[[1061,10.9],[1058,40],[1053,71],[1026,81],[994,92.5]].map(([d,b])=>shore(d,b))
export const pierHalf=2.3
export function onBreakwater(x,z){
 for(let i=1;i<breakwater.length;i++){
  const a=breakwater[i-1],b=breakwater[i],u=b.x-a.x,v=b.z-a.z
  const t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)))
  // The square end at the shore keeps the promenade itself out of this surface.
  if(i===1&&(x-a.x)*u+(z-a.z)*v<0)continue
  if(hypot(x-a.x-t*u,z-a.z-t*v)<pierHalf)return true
 }
 return false
}

// Groves stand clear of the paving: [kind, count, d from, d to, b from, b to].
const groves=[
 ['pine',70,850,962,-11.5,-27],['pine',26,935,985,-24,-38],['broadleaf',14,745,838,-10.5,-13],
 ['pine',44,848,892,-82,-97],['broadleaf',52,752,822,-62,-92],
 ['pine',64,1024,1066,-74,-126],['broadleaf',30,1066,1086,-68,-132],['pine',40,1126,1178,-92,-134],['broadleaf',26,1128,1172,-62,-86],
 ['pine',58,1096,1166,-11.5,-19],['broadleaf',22,1090,1130,-104,-134],['pine',30,1180,1236,-101,-134],
 ['pine',58,1206,1320,-10.5,-16],['broadleaf',16,1216,1300,-10,-17],['broadleaf',16,1012,1048,-11.5,-22]
]
const avenue=[[800,-38],[812,-50],[826,-58],[868,-22],[880,-24],[966,-61],[976,-66],[988,-72],[1000,-78],[944,-102],[958,-104],[972,-107],[1130,-59],[1146,-59],[1160,-56],[1256,-88],[1256,-98]]
export function plazaTrees(){
 let seed=4177
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const out=[]
 const add=(kind,d,b)=>{
  const {x,z}=shore(d,b)
  if(b<roadside(d)+3||plazaBlocked(x,z)||out.some(p=>hypot(p.x-x,p.z-z)<3.1))return
  out.push({x,y:-.05,z,h:kind==='pine'?6.4+rand()*3.4:5+rand()*3,kind,seed:rand(),scale:kind==='pine'?1.15:.95})
 }
 for(const [kind,count,d0,d1,b0,b1] of groves)for(let i=0;i<count;i++)add(kind,d0+rand()*(d1-d0),b0+rand()*(b1-b0))
 for(const [d,b] of avenue)add('broadleaf',d,b)
 return out
}
