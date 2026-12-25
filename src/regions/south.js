import {silmiPath,silmiWidth} from '../ocean/silmi.js'
import {tidalGround} from '../ocean/access.js'
// Map pins use the walking destination. Car routes end at the road approach.
export const southern=[
 ['seonnyeo','선녀바위해수욕장',-10817,5482,-3.02,'선녀바위로',-18],
 ['geojam','거잠포선착장',-6638,7520,1.14,'잠진도길',34],
 ['muui','무의도',-8050,11536,1.35,'하나개로',20],
 ['somuui','소무의도',-5263.3,13029.3,-2.11,'대무의로',22],
 ['silmi','실미도',-9140,9670,.34,'큰무리로',-15],
 ['hanagae','하나개해수욕장',-8123,11518,-1.26,'하나개로',-24]
].map(([key,label,x,z,a,road,offset])=>({key,label,x,z,road,offset,spawn:[x,0,z,a],views:[null,[x,2.6,z,a,-.02,label],[x-110,90,z+105,-.75,-.47,'해안 전경']]}))
export const village=[[-5100,12924],[-5140,12948],[-5120,12996],[-5100,12996],[-5200,13020],[-5160,13020],[-5140,13020],[-5120,13020],[-5100,13020],[-5180,13044],[-5160,13044],[-5140,13044],[-5120,13044]]
export function extendSouth(data,extra){
 for(const k of ['land','roads','green','buildings','water'])data[k].push(...extra[k])
 data.beaches=extra.beaches
 data.trails=extra.trails
 data.crossings=[
  [extra.footbridge,5,'bridge'],
  [silmiPath,silmiWidth,'sand'],
  [[[-6640,7515],[-6600,7600]],12,'pier'],
  ...data.roads.filter(r=>r[0]==='무의대교로'&&r[4]).map(r=>[r[5],r[2],'road'])
 ]
}
export function onCrossing(data,x,z){
 if(z<7500||x> -5000)return false
 for(const [path,width,kind] of data.crossings)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],u=path[i][0]-a,v=path[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if(Math.hypot(x-a-u*t,z-b-v*t)<width/2-.2){
   if(kind==='sand')return tidalGround(x,z)?.allowed??true
   return true
  }
 }
 return false
}

// Scenic relief, not survey elevations. Radii leave the mapped roads clear.
export const ridges=[
 [-8015,12058,66,81,48],[-8016,11962,42,56,24],[-8057,12154,44,53,18],
 [-10801,5272,73,44,25],[-10636,5665,50,38,22],[-10965,5340,38,23,13],[-6705,7415,35,40,16],
 [-9415,9790,211,305,72],[-5010,13114,126,74,37],[-7500,11980,315,211,99],
 [-7230,10460,340,228,121],[-7970,10170,98,120,48],[-6560,12090,211,237,110]
]
export function relief(x,z){
 if(z<5200||x> -4800)return 0
 for(const [u,v,w,d,h] of ridges){
  const t=1-((x-u)/w)**2-((z-v)/d)**2
  if(t>0)return t*t*h
 }
 return 0
}


// Project onto the nearest section so the walking surface follows every bend.
export const seaWalk=[[-8038,11868],[-8065,11875],[-8094,11915],[-8110,11977],[-8123,12012],[-8136,12080],[-8155,12126],[-8150,12160],[-8101,12168]]
export function walkDistance(x,z){
 let distance=Infinity
 for(let i=1;i<seaWalk.length;i++){
  const [a,b]=seaWalk[i-1],u=seaWalk[i][0]-a,v=seaWalk[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  distance=Math.min(distance,Math.hypot(x-a-u*t,z-b-v*t))
 }
 return distance
}
export const huts=Array.from({length:19},(_,i)=>{
 const z=11407+10*i
 return [-8005+(z-11407)*.293+2*Math.sin(i*.7),z]
})


// Cross sections of the wide intertidal zone. Only the central flats are open to walkers.
export const hanaShore=[
  [-8217,11197,-8143,11163],[-8193,11272,-8084,11255],[-8139,11331,-8053,11320],
  [-8115,11419,-8011,11419],[-8095,11527,-7979,11527],[-8085,11657,-7949,11657],
  [-8083,11759,-7909,11759],[-8052,11837,-7946,11813],[-8052,11889,-7961,11905],[-8069,11958,-7961,11905]
 ]
export function mudHeight(x,z){
 if(z<11419||z>11759||x< -8290||x> -8080)return
 for(let i=4;i<=6;i++){
  const [a,b]=hanaShore[i-1],[u,v]=hanaShore[i]
  if(z>v)continue
  const t=(z-b)/(v-b),edge=a+(u-a)*t
  const f=(edge-x)/(205+16.4*Math.sin(z*.071)+Math.sin(edge*.7))
  if(f<0||f>.8)return
  const bands=[[0,0],[.23,-.55],[.51,-.98],[.84,-1.33]]
  for(let j=1;j<bands.length;j++){
   const [start,y]=bands[j-1],[end,h]=bands[j]
   if(f<=end)return y+(h-y)*(f-start)/(end-start)
  }
 }
}

const hana=southern.find(q=>q.key==='hanagae')
export function southAt(x,z){
 if(Math.hypot(x-hana.x,z-hana.z)<445||x< -8010&&x> -8180&&z>11855&&z<12180)return hana
 return southern.find(q=>Math.hypot(x-q.x,z-q.z)<450)
}
