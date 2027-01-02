// Shops around Unseo station and the Peace Forest, placed from assets/data/unseo.json.
export function inside(x,z,ring){
 let hit=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function pathDistance(x,z,path){
 let best=Infinity
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],u=path[i][0]-a,v=path[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  best=Math.min(best,Math.hypot(x-a-u*t,z-b-v*t))
 }
 return best
}
// Same test against a limit, skipping segments by their bounds.
function within(x,z,path,r){
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i]
  if(x<Math.min(a,c)-r||x>Math.max(a,c)+r||z<Math.min(b,d)-r||z>Math.max(b,d)+r)continue
  if(pathDistance(x,z,[path[i-1],path[i]])<r)return true
 }
 return false
}
// Buildings with known tenants. The generic signs of scenery.js stay off them.
export const tenanted=new Set()
// Drawn by landmarks/unseo.js: Megastar, Lotte Mart and Yeongjong P Tower.
export const modelled=new Set(['-677.4,-413.1','-823.5,-341.2','-39.2,-174.2'])
// West gate of Megastar, kept clear of shop fronts.
const gate={x:-822.9,z:-403.5,r:11}
export const bay=4.6
export const towns=[{key:'west',x:-712,z:-450},{key:'east',x:-215,z:-130}]

// Walk the street faces of a building. Yaw turns local +z outdoors.
export function faces([,ring],others){
 let area=0
 ring.forEach(([x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];area+=x*v-z*u})
 const path=area>0?ring:[...ring].reverse()
 return path.flatMap(([x,z],i)=>{
  const [u,v]=path[(i+1)%path.length],l=Math.hypot(u-x,v-z)
  if(l<bay)return []
  const dx=(u-x)/l,dz=(v-z)/l,nx=dz,nz=-dx
  const mx=(x+u)/2+nx*2.4,mz=(z+v)/2+nz*2.4
  if(others.some(r=>inside(mx,mz,r)))return []
  return [{x,z,dx,dz,nx,nz,l,n:Math.floor(l/bay)}]
 })
}
// Give every shop the bay of the nearest street face. Later arrivals take an upper row,
// as on the real sign-covered fronts.
export function placeShops(shops,buildings){
 const near=buildings.filter(([,[[x,z]]])=>x> -900&&x<80&&z> -620&&z<80)
 const rings=near.map(b=>b[1]),homes=new Map(),spots=[]
 const order=[...shops].sort((a,b)=>(b[1]==='market')-(a[1]==='market')||a[2]-b[2]||a[3]-b[3])
 for(const [name,kind,x,z] of order){
  let home=near.find(b=>inside(x,z,b[1])),gap=8
  if(!home)for(const b of near){
   const d=pathDistance(x,z,[...b[1],b[1][0]])
   if(d<gap){gap=d;home=b}
  }
  if(!home)continue
  if(!homes.has(home))homes.set(home,{used:new Set(),walls:faces(home,rings.filter(r=>r!==home[1]))})
  const {used,walls}=homes.get(home)
  const at=f=>{
   const s=Math.max(0,Math.min(f.l,(x-f.x)*f.dx+(z-f.z)*f.dz))
   return [Math.hypot(x-f.x-f.dx*s,z-f.z-f.dz*s),s]
  }
  const wide=kind==='market'?4:1,rows=home[0]<9?1:home[0]<14?2:3
  let best=null
  for(let w=0;w<walls.length;w++){
   const f=walls[w],[d,s]=at(f),unit=f.l/f.n
   const shut=i=>Math.hypot(f.x+f.dx*(i+.5)*unit-gate.x,f.z+f.dz*(i+.5)*unit-gate.z)<gate.r
   if(f.n<wide)continue
   for(let row=0;row<rows;row++)for(let i=0;i+wide<=f.n;i++){
    if(Array.from({length:wide},(_,k)=>used.has([w,row,i+k].join())||shut(i+k)).some(Boolean))continue
    const cost=d+Math.abs((i+wide/2)*unit-s)+row*9
    if(!best||cost<best.cost)best={cost,w,row,i,unit,f}
   }
  }
  if(!best||best.cost>45)continue
  const {w,row,i,unit,f}=best,s=(i+wide/2)*unit
  for(let k=0;k<wide;k++)used.add([w,row,i+k].join())
  tenanted.add(home[1][0].join(','))
  spots.push({name,kind,row,x:f.x+f.dx*s,z:f.z+f.dz*s,nx:f.nx,nz:f.nz,yaw:Math.atan2(f.nx,f.nz),w:unit*wide,town:x< -560?'west':'east'})
 }
 // Ground bays without a known tenant still get a glazed front.
 const plain=[]
 for(const [home,{used,walls}] of homes)if(!modelled.has(home[1][0].join(',')))walls.forEach((f,w)=>{
  for(let i=0;i<f.n;i++)if(!used.has([w,0,i].join())){
   const unit=f.l/f.n,s=(i+.5)*unit,x=f.x+f.dx*s,z=f.z+f.dz*s
   plain.push({x,z,nx:f.nx,nz:f.nz,yaw:Math.atan2(f.nx,f.nz),w:unit,row:0,town:x< -560?'west':'east'})
  }
 })
 return {spots,plain}
}
function random(seed){
 return ()=>(seed=seed*16807%2147483647)/2147483647
}
// Stands of pine towards the sea and broadleaf towards the town, clear of paths and water.
export function forestTrees({forest,paths,lake,lotus},buildings,roads=[]){
 const trees=[],rand=random(4127)
 const houses=buildings.filter(([,[[x,z]]])=>x> -2050&&x< -640&&z< -370&&z> -1760).map(b=>[...b[1],b[1][0]])
 const streets=roads.filter(r=>r[5].some(([x,z])=>x> -2060&&x< -620&&z< -340&&z> -1780))
 const shore=[lake,lotus].map(r=>[...r,r[0]])
 const clear=(x,z)=>inside(x,z,forest)&&!inside(x,z,lake)&&!inside(x,z,lotus)&&!shore.some(r=>within(x,z,r,5))&&
  !paths.some(p=>within(x,z,p,2.7))&&!houses.some(r=>inside(x,z,r)||within(x,z,r,5))&&
  !streets.some(r=>within(x,z,r[5],r[2]/2+4))&&Math.hypot(x-lawn.x,z-lawn.z)>lawn.r
 for(let x=-2000;x< -660;x+=11)for(let z=-1716;z< -390;z+=11){
  const u=x+9*rand(),v=z+9*rand(),seed=rand(),pick=rand()
  if(!clear(u,v))continue
  // Distance from the town side of the long strip decides the mix.
  const sea=(-u*.47-v*.88-1830)/90
  trees.push({x:u,y:0,z:v,h:5.6+4.6*seed,kind:pick<.3+.3*sea?'pine':'broad',seed})
 }
 // An avenue follows the main walk.
 const walk=paths.reduce((a,b)=>b.length>a.length?b:a)
 for(let i=1;i<walk.length;i++){
  const [a,b]=walk[i-1],[c,d]=walk[i],l=Math.hypot(c-a,d-b),nx=-(d-b)/l,nz=(c-a)/l
  for(let s=4;s<l;s+=8)for(const side of [-1,1]){
   const x=a+(c-a)*s/l+nx*side*3.6,z=b+(d-b)*s/l+nz*side*3.6,seed=rand()
   if(clear(x,z))trees.push({x,y:0,z,h:6.4+2.2*seed,kind:'broad',seed})
  }
 }
 return trees
}
export const lawn={x:-1680,z:-920,r:17}
export function extendUnseo(data,extra){
 data.buildings.push(...extra.buildings)
 data.trails.push(...extra.paths)
 data.water.push(extra.lotus)
 data.ponds=[extra.lake,extra.lotus]
 // The DEM leaves a ridge between the two flat station sites, and dunes in the wood.
 data.flats=[extra.forest,[[-160,-720],[-30,-720],[-30,190],[-160,190]]]
 data.unseo=extra
 extra.placed=placeShops(extra.shops,data.buildings)
}
// Map pins. Spawn and views are x, eye height, z, heading, pitch.
export const market={key:'haetnae',label:'햇내로28번길',x:-45,z:-150,offset:22,spawn:[-73.5,0,-133.5,-1.05,.1]}
market.views=[null,
 [-77,2.3,-127,-1.05,.13,'GS더프레시 인천운서역점'],
 [-43,2.3,-107,-2.02,.2,'영종P타워'],
 [-76,2.3,-127.5,-2.606,.13,'햇내로28번길 골목'],
 [-22,42,-92,-2.25,-.5,'햇내로28번길 전경']]
export const peace={key:'peace-forest',label:'세계평화의숲',x:-1700,z:-900,offset:-24,spawn:[-1684.5,0,-853.5,-2.05,.02]}
peace.views=[null,
 [-1684,1.9,-855,-2.1,.02,'세계평화의숲 입구'],
 [-1733,2.1,-941,-2.95,-.03,'유수지 전망 데크'],
 [-1595,1.9,-1237,-2.6,.05,'숲길'],
 [-1630,62,-850,-2.5,-.36,'유수지와 세계평화의숲'],
 [-780,2.2,-1607,-.9,-.06,'연꽃단지']]
// Models in the wood: name, x, z, yaw, blocked radius, then copies on a ring.
export const props=[['board',-1689,-862.5,.62,2.2],['stage',-1685,-914,.3,4.9],['shelter',-1681,-930,.12,2.7],['marker',-1669,-917,Math.PI/2,.5],['stump',-1690,-905,0,.1,7,1.9]]
export const propAt=(x,z)=>props.some(p=>Math.hypot(x-p[1],z-p[2])<p[4])
// Timber deck over the lake edge: platform, then the walkway from the shore.
export const deck={x:-1744,z:-944}
export function onDeck(x,z){
 const u=x-deck.x,v=Math.abs(z-deck.z)
 return u> -7.7&&u<.2&&v<3.7||u>=.2&&u<12.5&&v<1.2
}
