// Map pins use the walking destination. Car routes end at the road approach.
export const southern=[
 ['seonnyeo','선녀바위해수욕장',-10817,5482,-3.02,'선녀바위로',-18],
 ['geojam','거잠포선착장',-6638,7520,1.14,'잠진도길',34],
 ['muui','무의도',-8050,11536,1.35,'하나개로',20],
 ['somuui','소무의도',-5263.3,13029.3,-2.11,'대무의로',22],
 ['silmi','실미도',-9140,9670,.34,'큰무리로',-15]
].map(([key,label,x,z,a,road,offset])=>({key,label,x,z,road,offset,spawn:[x,0,z,a],views:[null,[x,2.6,z,a,-.02,label],[x-110,90,z+105,-.75,-.47,'해안 전경']]}))
export const village=[[-5100,12924],[-5140,12948],[-5120,12996],[-5100,12996],[-5200,13020],[-5160,13020],[-5140,13020],[-5120,13020],[-5100,13020],[-5180,13044],[-5160,13044],[-5140,13044],[-5120,13044]]
export function extendSouth(data,extra){
 for(const k of ['land','roads','green','buildings','water'])data[k].push(...extra[k])
 data.beaches=extra.beaches
 data.trails=extra.trails
 data.crossings=[
  [extra.footbridge,5,'bridge'],
  [[[-9170,9664],[-9113,9676],[-9025,9707],[-8863,9795],[-8822,9810]],19,'sand'],
  [[[-6640,7515],[-6600,7600]],12,'pier'],
  ...data.roads.filter(r=>r[0]==='무의대교로'&&r[4]).map(r=>[r[5],r[2],'road'])
 ]
}
export function onCrossing(data,x,z){
 if(z<7500||x> -5000)return false
 for(const [path,width] of data.crossings)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],u=path[i][0]-a,v=path[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if(Math.hypot(x-a-u*t,z-b-v*t)<width/2-.2)return true
 }
 return false
}

// Scenic relief, not survey elevations. Radii leave the mapped roads clear.
export const ridges=[
 [-10636,5665,50,38,22],[-10965,5340,38,23,13],[-6705,7415,35,40,16],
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
