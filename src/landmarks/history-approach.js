import {turn,parkingAngle,museumLoop} from './history-roads.js'
// Park-local metres. The roof's long axis points northeast towards the forecourt.
export const museumAngle=Math.PI-.61
const c=Math.cos(museumAngle),s=Math.sin(museumAngle)
export function museumPoint(u,v){
 return [-258+c*u+s*v,98-s*u+c*v]
}
export function museumLocal(x,z){
 return [(x+258)*c-(z-98)*s,(x+258)*s+(z-98)*c]
}
export function approachingDoor(p,before){
 const [u,v]=museumLocal(p.x-7102,p.z-23)
 return Math.abs(u)<2.2&&v>10.6&&v<12.2&&v<museumLocal(before.x-7102,before.z-23)[1]
}
export const museumRise=8
export const approach=[turn,[-280,42],[-268,59],[-258,71],[-248,76],museumPoint(0,20)]
export const ticketWalk=[[-319,45],[-317,79],[-326,110],[-327.6,131],[-323,141],[-331,147],[-335,155]]
export function parkingAndTickets({box,sign,pole,parkVehicle,tree}){
 const asphalt=0x686d70,white=0xeeeae0,steel=0x38424b,wood=0x754730
 const paint=[0xf3f3ec,0x242831,0x768189,0xbcc1c4,0x152939]
 function lot(x,z,r,n,offset){
  function local(u,v){return [x+Math.cos(r)*u+Math.sin(r)*v,z-Math.sin(r)*u+Math.cos(r)*v]}
  function part(u,y,v,w,h,d,color){
   const [a,b]=local(u,v)
   box(a,y,b,w,h,d,color,r)
  }
  const length=n*2.65
  part(0,-.14,length/2,18,.36,length,asphalt)
  for(const side of [-1,1]){
   part(side*9,.09,length/2,.24,.22,length,white)
   for(let i=0;i<=n;i++){
    part(side*6,.05,i*2.65,5.5,.018,.09,white)
    if(i===n)break
    const v=(i+.5)*2.65,[a,b]=local(side*6,v)
    if(b>109&&side>0||Math.abs(b)<4||Math.abs(b-45)<3||offset&&b>25||Math.abs(a+317)<3.4&&b>60&&b<82)continue
    for(const k of [-.68,.68])part(side*8,.116,v+k,.16,.14,.57,steel)
    if((i*5+side+offset)%8===0||i===5&&side===1||offset&&i===10&&side===-1){
     parkVehicle(a,b,r+side*Math.PI/2,paint[(i+side+6)%5])
    }
   }
  }
  for(let i=0;i<6;i++)part(i*.93-2.32,.06,length-2,.52,.02,3,white)
 }
 // Long side lot follows the bend of the western parking aisle.
 lot(-325,4,.202,12,0)
 lot(-318.62,35.15,.014,12,0)
 lot(-318.17,66.94,-.138,16,0)
 lot(-335,-48,.215,10,0)
 // The diagonal lot has two parking rows and a separate downhill return lane.
 const [x,z]=museumLoop[3]
 lot(x,z,parkingAngle,19,1)
 for(const [a,b] of museumLoop.slice(1,-1))box(a,-.14,b,6.6,.35,6.6,asphalt,0,0,pole)
 for(let i=1;i<museumLoop.length;i++){
  const [a,b]=museumLoop[i-1],[u,v]=museumLoop[i]
  box((a+u)/2,-.15,(b+v)/2,Math.hypot(u-a,v-b)+.2,.36,6.6,asphalt,Math.atan2(b-v,u-a))
 }
 // Planted divider between the return lane and parking bays.
 for(let i=0;i<15;i++){
  const a=-309.9+i*1.76,b=-12+i*2.55
  if(Math.abs(b)<4||b>22)continue
  box(a,.07,b,2.25,.22,3.2,0x738142,parkingAngle)
  if(i%3===0)tree(a,.14,b,4.5+i%4)
 }
 // Brick pedestrian landing and bollards at the uphill end.
 box(-274.8,.032,32.9,12.4,.135,4.2,0xbe8d72,parkingAngle)
 for(const t of [-4,-2,0,2,4]){
  const a=-274.8+t*Math.cos(parkingAngle),b=32.9-t*Math.sin(parkingAngle)
  box(a,.58,b,.14,.97,.14,steel,0,0,pole)
  box(a,.94,b,.152,.086,.152,0xf4cd62,0,0,pole)
 }
 for(let i=0;i<7;i++)box(-349+i*.93,.026,7-i*.22,.53,.025,3.5,white,.235)
 for(let i=0;i<10;i++){
  const z=13+i*10,x=-332+3*Math.sin(i*.32)
  tree(x,0,z,5+i%3)
  box(x,2.85,z,.16,5.7,.16,steel,0,0,pole)
  box(x+.43,5.7,z,1.17,.13,.38,white)
 }
 // Timber ticket office facing the end of the roadside lot.
 box(-331,-.12,129,34,.32,25,0xb9a992)
 for(const x of [-336,-332,-329,-322]){
  box(x,.46,138,.19,.91,.19,steel,0,0,pole)
  box(x,.78,138,.2,.1,.2,0xf3bd46,0,0,pole)
 }
 box(-321,1.15,143,.18,2.3,.18,wood)
 sign('승강장  ↗',-321,2,142.87,3,.72,Math.PI)
}

// Stone approach on the uphill pedestrian side.
export function deckHeightAt(v){
 return museumRise+.245-Math.max(0,Math.floor((-v-28.44)/.52))*.06
}
export function gateFloor(x,z){
 if(Math.abs(x+265)>3.1||z<48||z>57)return
 return .4+Math.min(10,1+Math.floor((z-48)/.4))*.15
}
export function courtyardGate({box,pole,ground}){
 const red=0x6a3022,tile=0x34383c
 for(let i=0;i<10;i++){
  const z=48.2+i*.4,y=gateFloor(-265,z)
  box(-265,y-.12,z,6.2,.24,.41,0xb8b5ae)
  for(const x of [-268,-262])box(x,y+.13,z,.34,.56,.44,0xd3d1c7)
 }
 box(-265,1.37,54.5,7,1.06,5,0xb8997d)
 for(const x of [-267.4,-262.6]){
  box(x,3.56,53,.39,3.36,.39,red,0,0,pole)
  box(x,2.1,53,.56,.42,.56,0xbdb9af)
  box(x,4.79,53,.75,.27,1.72,red)
 }
 for(let j=0;j<3;j++)box(-265,4.94+j*.17,53,6.8,.17,.42,j===1?0x335746:red)
 for(let i=-18;i<=18;i++){
  const lift=.47*(i/18)**4
  for(const s of [-1,1]){
   box(-265+i*.205,5.29+lift,53+s*.85,.17,.17,2.17,0x754135,0,0,pole,1.57+s*.32)
   box(-265+i*.205,5.54+lift,53+s*.85,.214,.22,2.04,i%2?tile:0x484b51,0,0,undefined,s*.32)
  }
  box(-265+i*.205,5.99+lift,53,.22,.29,.35,tile)
 }
 for(let i=0;i<110;i++){
  const z=44+i*.215,x=-275+.68*(z-44)
  for(let j=-3;j<=3;j++){
   const u=x+j*.242,v=z-j*.165
   box(u,ground(u,v)+.109,v,.284,.16,.254,i%21<4?0xaf7158:(i+j)%3?0xceae8d:0xd9c3a5,.597)
  }
  const a=x-.92,b=z+.63
  box(a,ground(a,b)+.13,b,.16,.18,.27,0xd4d4cb,.597)
 }
}
