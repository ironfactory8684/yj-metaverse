// Local metres along Eunhasu-ro (+u) and across it (+v, towards the market).
export const portOrigin=[7111.3,-212.9],portAngle=.136
const c=Math.cos(portAngle),s=Math.sin(portAngle)
export const portWorld=(u,v)=>[portOrigin[0]+c*u-s*v,portOrigin[1]+s*u+c*v]
export function portLocal(x,z){
 const a=x-portOrigin[0],b=z-portOrigin[1]
 return [c*a+s*b,-s*a+c*b]
}
// Mapped residential road from the Eunhasu-ro junction to the slipway.
// Each frame measures metres along the road and to the right of it.
function segment(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
 const x=dx/length,z=dz/length
 return {length,yaw:-Math.atan2(z,x),
  at:(d,r=0)=>[a[0]+d*x-r*z,a[1]+d*z+r*x],
  project:(u,v)=>[(u-a[0])*x+(v-a[1])*z,(v-a[1])*x-(u-a[0])*z]}
}
const bend=portLocal(7156.2,-287.2),end=portLocal(7240.2,-413.9)
export const approach=segment([0,0],bend),pier=segment(bend,end)
export const boarding=pier.at(pier.length-3),rampLength=6
export const berth=d=>pier.at(pier.length+rampLength+27.6+d)
export const pierPath=[[0,0],bend,end]
export const pierHeading=Math.atan2(-413.9-portOrigin[1],7240.2-portOrigin[0])
export const deckOutline=[pier.at(0,-6.5),pier.at(0,6.5),pier.at(pier.length,6.5),pier.at(pier.length,-6.5)]
export function rampDistance(x,z){
 return pier.project(...portLocal(x,z))[0]-pier.length
}
export function boardingZone(x,z){
 const [d,r]=pier.project(...portLocal(x,z))
 return d>=pier.length-7&&d<=pier.length+rampLength&&Math.abs(r)<(d>pier.length?2.85:5.6)
}
// Tables on the deck of the hotteok shop.
export const hotteokTables=[[137.08,8.28],[134.22,8.22]]
export function pierSurface(x,z){
 if(x>7100&&x<7250&&z> -260&&z< -155){
  const [u,v]=portLocal(x,z),[a,b,c,d]=vacantLot
  if(u>a&&u<b&&v>c&&v<d||Math.hypot(u-craneBase[0],v-craneBase[1])<1.8)return false
 }
 if(x>7210&&x<7320&&z> -215&&z< -150){
  const [u,v]=portLocal(x,z)
  if(Math.abs(u-164.6)<.68&&v> -12.5&&v<1.6)return false
  if(u>116&&u<120&&v>8.6&&v<10)return false
  if(hotteokTables.some(([a,b])=>Math.hypot(u-a,v-b)<.5))return false
 }
 if(x<7090||x>7260||z< -435||z> -206)return
 const [u,v]=portLocal(x,z),[d,r]=pier.project(u,v)
 if(fairBlocked(u,v)||u>67.35&&u<72.95&&v< -10.63&&v> -12.1)return false
 if(d>=0&&Math.abs(r)<10){
  if(d>pier.length)return d<=pier.length+rampLength&&Math.abs(r)<2.85
  return Math.abs(r)<5.85
 }
 const [t,w]=approach.project(u,v)
 if(t>38&&t<approach.length&&w< -5.95&&w> -6.5)return false
 if(t>30&&t<38&&w>6.28&&w<7.65)return false
 if(t>33&&t<38.2&&w> -15.4&&w< -14.65)return false
 if(t>=0&&t<=approach.length+.5&&Math.abs(w)<6)return true
 if(t>58.1&&t<74.9&&w>=6&&w<15)return w<6.65||marketGates.some(g=>Math.abs(g-t)<.7)&&w<14.5
 if(entranceBlocks.some(([a,b,l,r])=>t>a-.25&&t<b+.25&&w>l-.25&&w<r+.25)&&!insideCorner(t,w))return false
 if(t>33&&t<38&&w> -15&&w< -6)return true
 if(u>quayStart[0]&&u<141&&Math.abs(v-quayStart[1]-(u-quayStart[0])*quaySlope)<.62)return false
}
export function terminalRoad({a,b,name}){
 if(name||a.x<7100||a.x>7260)return false
 const p=portLocal((a.x+b.x)/2,(a.z+b.z)/2)
 return [approach,pier].some(frame=>{
  const [d,r]=frame.project(...p)
  return d>0&&d<frame.length&&Math.abs(r)<1
 })
}

export const quayStart=pier.at(0,6.3)
export const quaySlope=(-43-quayStart[1])/(141-quayStart[0])

// Along-road start/end, lateral limits and roof height in metres.
// Estimated from the satellite scale, with a gap for the side street.
export const entranceBlocks=[
 [21,33,-15,-6.6,5.7],
 [20,45,8,25,25],
 [56,77,8,30,36.55]
]
// Del Mar turns the Eunhasu-ro corner on a quarter circle.
export const cornerRadius=3.2
export function cornerArc(f,out=0){
 const [a,,l]=entranceBlocks[1],R=cornerRadius
 return [a+R-(R+out)*Math.cos(f),l+R-(R+out)*Math.sin(f)]
}
function insideCorner(t,w){
 const [a,,l]=entranceBlocks[1],R=cornerRadius
 return t<a+R&&w<l+R&&w>0&&t>a-1&&Math.hypot(t-a-R,w-l-R)>R+.25
}
// Eunhasu-ro blocks, in street metres. The arcade is recessed 7 m.
export const marketGates=[73.1,59.9]
export const marketDoors=marketGates.map(t=>approach.at(t,5.25))
export const marketHeading=Math.PI/2-approach.yaw+portAngle
export const shops={
 seven:[36,60,13,41,45],
 coffee:[60,87,-37,-12,18.8],
 hotel:[80,106,12,39,8.15],
 market:[116,152,10,35,8.15],
 plaza:[171,198,10,29,40.1],
 kiosk:[119,126,-32,-16,3.8],
 skyHotel:[-22.9,56.8,108.2,129.3,66]
}
export function registerEntrance(data){
 data.buildings=data.buildings.filter(([,[[x,z]],kind])=>kind!=='port-entry'&&kind!=='port-shops'&&(x!==7277.9||z!==-162.8)&&(x!==7178.1||z!==-263.4)&&(x!==7168.3||z!==-183.7)&&(x!==7150.2||z!==-77.9))
 for(const block of Object.values(shops)){
  const [a,b,l,r,h]=block
  const outline=[[a,l],[b,l],[b,r],[a,r]]
  data.buildings.push([h,outline.map(p=>portWorld(...p)),'port-shops'])
 }
 for(const [a,b,l,r,h] of entranceBlocks){
  const outline=[[a,l],[b,l],[b,r],[a,r]]
  if(a===56)outline.splice(1,0,[58.1,l],[58.1,15],[74.9,15],[74.9,l])
  if(a===20)outline.splice(0,1,...[0,1,2,3,4,5,6].map(i=>cornerArc(i*Math.PI/12)))
  const ring=outline.map(p=>portWorld(...approach.at(...p)))
  data.buildings.push([h,ring,'port-entry'])
 }
}

// Mapped slipways east of the ferry pier: quay end, sea end and width.
export const slipways=[[[110.4,-56],[128.6,-94.6],7.5],[[134.7,-46.5],[155.8,-73.3],13]]
export const craneBase=[125,-44.2]
// Fenced gravel lot between the crossroads and the 7-Eleven tower.
export const vacantLot=[6,35.4,11.7,40]

export const stalls=[91,95,99,105,109,113]
export function weekend(ms=Date.now()){
 const day=new Date(ms+9*3600000).getUTCDay()
 return day===0||day===6
}
export function fairBlocked(u,v,ms=Date.now()){
 return v< -14&&v> -24&&weekend(ms)&&stalls.some(x=>Math.abs(u-x)<1.72)&&Math.abs(v+19)>2
}
