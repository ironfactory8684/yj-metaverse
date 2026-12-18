// Facing the airside corridor from entrances 8 and 7. Distances are compressed
// to the playable hall, with the public map's left-to-right order preserved.
export const counters='NMLKJHGFEDCBA'.split('').map((id,i)=>({
 id,x:[-106,-90,-74,-58,-42,-26,16,31,46,61,76,91,106][i]
}))
export const entrances=Array.from({length:14},(_,i)=>({number:14-i,x:(i-6.5)*16}))
export const halls=[[-94,5],[-39,4],[39,3],[78,2],[106,1]]
const frontage=[
 [-109,12,'ZIMCARRY','수하물 보관','#224862'],
 [-78,12,'환전  ·  Exchange','은행','#195e69'],
 [-56,10,'TAX REFUND','세금 환급','#354c88'],
 [-30,4,'환전','Exchange','#195e69'],
 [-23,9,'SHAKE SHACK','Food & Beverage','#284f36'],
 [-16.6,3.2,'화장실','Toilets','#007897'],
 [-12,5.4,'SKYWELL 약국','Pharmacy','#a32335'],
 [-5.8,6.4,'국제운전면허','Driving Permit','#1e4973'],
 [0,4.8,'병무청','MMA','#1e4973'],
 [6,6.7,'외교부 여권민원','Passport Service','#1e4973'],
 [12.4,5.3,'W-STORE STAR','약국  Pharmacy','#a32335'],
 [17.2,3.4,'화장실','Toilets','#007897'],
 [23.5,8.6,'PARIS BAGUETTE','Bakery & Café','#153b65'],
 [30,4,'KB 환전','Exchange','#845900'],
 [34,3.5,'KT · LG U+','Roaming','#623457'],
 [51,7,'TAX REFUND','세금 환급','#354c88'],
 [90,6,'CU','편의점','#553287']
]
export function departures(parts,furnish){
 const {box,panel,block,cylinder,ice,metal,ink,navy}=parts
 const locations=[]
 function shop(x,z,w,d,name,sub,bg){
  block(x,z,w,d)
  box(x,2,z,w,4,d,ink)
  const face=z+d/2
  box(x,1.56,face+.04,w-.16,3.04,.08,0x416072)
  for(const side of [-1,1]){
   box(x+side*(w/2-.1),1.58,face+.12,.12,3.15,.14,metal)
   box(x+side*.57,1.51,face+.11,.06,3,.09,ice)
  }
  box(x,3.06,face+.13,w,.075,.16,0xffdb9a)
  panel(x,3.56,face+.16,w-.09,.88,[name,sub],bg)
  locations.push({x,z,name})
 }
 if(furnish){furnish({...parts,shop,locations});return locations}
 for(const [x,w,name,sub,bg] of frontage)shop(x,-32.55,w,2.72,name,sub,bg)
 // Shops lining the inside of H face east towards the atrium.
 for(const [z,name,color] of [[1,'PASCUCCI','#7c1426'],[6.5,'CU  편의점','#573699'],[10.3,'K-Books','#1f5367']]){
  const d=z===1?5:3.5
  block(-18,z,3,d)
  box(-18,1.73,z,3,3.46,d,ink)
  box(-16.46,1.26,z,.09,2.5,d-.18,0x638292)
  panel(-16.38,3,z,d,.85,[name],color,Math.PI/2)
  panel(-18,3,z+d/2+.03,3,.85,[name],color)
  locations.push({x:-18,z,name})
 }
 for(const [x,z,name,bg] of [[-21,-17,'우리은행 ATM','#105eaa'],[21,-17,'KB ATM','#905d08'],[-20,15.7,'KB 스마트뱅킹','#905d08'],[21,15.7,'우리 스마트뱅킹','#105eaa']]){
  block(x,z,2.3,1.2)
  box(x,1.22,z,2.3,2.44,1.2,ice)
  for(const offset of [-.55,.55]){
   box(x+offset,1.32,z+.62,.86,.7,.08,ink)
   box(x+offset,1.32,z+.67,.7,.51,.03,0x4587af)
   box(x+offset,.91,z+.68,.86,.1,.24,metal)
  }
  for(const s of [-1,1])panel(x,2.13,z+s*.63,2.27,.56,[name],bg,s===1?0:Math.PI)
  locations.push({x,z,name})
 }
 for(const [x,n] of halls){
  box(x,2.2,-33.4,7,4.4,.8,0x29485b)
  for(const dx of [-3,-1,1,3])box(x+dx,2,-32.95,.12,4,.25,ice)
  panel(x,4.6,-32.77,7,1.02,[n+'   출국장   Departures'], '#123963')
 }
 // Central information desk and robot meeting point on the landside.
 block(-10,18,4.2,2.2)
 box(-10,.63,18,4.2,1.26,2.2,navy)
 box(-10,1.31,18,4.46,.1,2.4,ice)
 panel(-10,.72,19.12,4,.65,['ⓘ  안내  Information'])
 box(-11.72,2,18,.12,4,.12,metal)
 panel(-11.72,3.4,18.1,1.3,1.3,['?'],'#a06808')
 box(0,.033,27,1.3,.04,1.3,0x168b9e,0,cylinder)
 box(0,.059,27,1.08,.02,1.08,ice,0,cylinder)
 box(0,.52,27,.36,.94,.36,ice,0,cylinder)
 box(0,1.18,27,.48,.47,.48,ink,0,cylinder)
 for(const s of [-1,1])box(s*.17,1.23,27.46,.08,.09,.05,0x55ffd9)
 panel(0,.62,27.38,.66,.33,['안내 로봇'],'#006b7a')
 block(0,27,1,1)
 return locations
}

// Shaft centre, landing Z, landing X. The front doors face each other.
export const lifts=[[-5,8,8,-2.6],[5,8,8,2.6],[-1.55,-27.3,-29.5],[1.55,-27.3,-29.5]]
export function liftBanks({box,block,panel,metal,ice,ink},floor){
 const active=floor?lifts:lifts.slice(0,2)
 for(const [x,z] of active){
  const front=z>0,side=-Math.sign(x)
  const w=front?2:2.8,d=front?3.6:2
  block(x,z,w,d)
  box(x,2.25,z,w,4.5,d,metal)
  const u=front?x+side*1.05:x,v=front?z:z-1.05
  for(const offset of [-.58,.58])
   box(front?u:u+offset,1.56,front?v+offset:v,front?.1:1.13,3.12,front?1.13:.1,ice)
  box(front?u:u+1.28,1.32,front?v+1.28:v,.16,.49,.16,ink)
  panel(front?u+side*.05:u,3.68,front?v:v-.05,2.78,.76,
   ['↕  승강기   '+(floor?floor+'F':'B1')],'#104664',front?side*Math.PI/2:Math.PI)
 }
 return active
}
