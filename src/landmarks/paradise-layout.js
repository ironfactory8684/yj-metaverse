// Paradise City. Footprints are OpenStreetMap ways in island metres; heights
// are estimated from storey counts and photographs, not surveyed.
const {sin,cos,atan2,hypot}=Math

// Lobby door on the hotel's north-west front. Local +V runs out along the
// arrival court, through the porte-cochere, to the fountain and cascade.
export const hotel={x:-3943.2,z:5810.3,a:-2.586}
export const place=(u,v)=>[hotel.x+u*cos(hotel.a)+v*sin(hotel.a),hotel.z-u*sin(hotel.a)+v*cos(hotel.a)]

// Three wings meet in a lower concave centre.
export const wings=[
 [[-4049.2,5859.2],[-3972.6,5857.6],[-3973.1,5837.6],[-4049.5,5839]],
 [[-3854.2,5736.6],[-3871.4,5727.4],[-3903.2,5789.2],[-3886.5,5796.8]],
 [[-3861.7,5968],[-3845.5,5958.5],[-3891.2,5885.2],[-3906.9,5894.4]]
]
export const centre=[[-3972.5,5859.9],[-3932.6,5859.4],[-3920.3,5865.6],[-3903.6,5892.4],[-3887.8,5883],[-3904.1,5856.6],[-3905.7,5840.3],[-3883.3,5797.9],[-3900.5,5790.9],[-3922.3,5832.2],[-3934.5,5839.7],[-3973.2,5840.5]]
// The OSM lobby outline includes the drive-through canopy. Keep only the
// enclosed part, so the lanes below the canopy stay open.
export const lobby=[[-3973.2,5840.5],[-3934.5,5839.7],[-3922.3,5832.2],[-3904.1,5797.7],[-3910.3,5792.4],[-3913.8,5799.5],[-3919.1,5796.5],[-3924,5798.4],[-3962.5,5822.2],[-3965.7,5824.9],[-3965.5,5830.7],[-3974.5,5830.5]]
export const paradiso=[[-3781.1,5849.6],[-3768.3,5849.6],[-3684.1,5894.5],[-3683.9,5918],[-3688.2,5919.8],[-3780.9,5869.7]]
export const office=[[-4023.8,5957.4],[-4012.7,5975.3],[-4005.1,5970.7],[-3993.9,5988.9],[-3970.3,5974.8],[-3979.3,5965.7],[-3983.3,5959],[-3974.8,5954.2],[-3984.5,5937.1],[-3993.5,5942],[-3999.1,5931.8],[-4006.5,5935.6],[-4014.4,5922],[-4025.2,5927.9]]
export const pools=[
 [[-4016.6,5915.1],[-4011.1,5914.9],[-4012.1,5906.7],[-4010.9,5889.1],[-4009.5,5883.7],[-4014,5883.9],[-4017.3,5893.2]],
 [[-4004.9,5887.2],[-4007.8,5891.7],[-4005.9,5899.5],[-4007.1,5914.7],[-3994.3,5915],[-3995.6,5886.9]]
]
export const roof=[[-3772.1,5832.2],[-3773.4,5843.1],[-3775.2,5860.1],[-3731.1,5876.7],[-3702.3,5899.6],[-3678.5,5902.2],[-3649.3,5882.8],[-3641.1,5857],[-3673.5,5827.9],[-3691.7,5797.1],[-3741.1,5799.7]]
export const chroma={n:[-3719.4,5924.7],e:[-3691.4,5939.8],s:[-3726.7,6004.9],w:[-3753.9,5988.3]}
export const square=[[-3850,5950],[-3817,5975],[-3775,5996],[-3742,6014],[-3726,6008],[-3688,5940],[-3650,5924],[-3652,5894],[-3684,5919],[-3782,5870],[-3782,5852],[-3834,5852],[-3843,5891],[-3866,5919]]
export const grounds=[[-4019.1,5661],[-4033,5677.6],[-4056,5717],[-4067.5,5758.2],[-4068.7,5793.3],[-4068.3,5837.5],[-4067.8,5867.4],[-4050.3,5949],[-4005.8,6004.1],[-3979.9,6024.1],[-3865.4,6066.9],[-3812.4,6088.9],[-3779.3,6097.8],[-3753.1,6101.6],[-3714.9,6103.5],[-3671.5,6095.4],[-3519.5,6024.9],[-3517.4,6013.2],[-3523.2,6003.9],[-3649.1,5833.5],[-3663.2,5812.2],[-3667.3,5792],[-3667.5,5775.1],[-3653.4,5740.1],[-3657,5726.1],[-3711.3,5700.2],[-3733.9,5672.8],[-3740.3,5659.1],[-3759.2,5644.3],[-3790.5,5634],[-3818,5635.8],[-3850.3,5656.4],[-3873.3,5671.2],[-3897.3,5681.1],[-3936.9,5665.3],[-3971.8,5639],[-3983.7,5638.9]]

// Footprints kept from the island data, keyed by their first vertex.
const kept={
 '-3929,5734.9':['convention',14],
 '-3862.2,5909.7':['terrace',9],
 '-4066.1,5867.7':['casino',7],
 '-3773.4,5843.1':['plaza',13],
 '-3693.5,5794.4':['gallery',13],
 '-3845.5,5958.5':['wonderbox',12],
 '-3810.3,6066.4':['cimer',10],
 '-3722.3,6092.8':['studio',14],
 '-3960.2,6014.4':['parking',7]
}
// The full hotel outline, lobby with canopy, plaza roof and Chroma are redrawn.
const replaced=new Set(['-4049.2,5859.2','-3973.2,5840.5','-3772.1,5832.2','-3732.9,5999.6'])
export const parts={}
export const lanes=[]
export function paradiseSite(data){
 for(const b of data.buildings){
  const entry=kept[b[1][0].join(',')]
  if(entry){b[0]=entry[1];b[2]='paradise';parts[entry[0]]=b[1]}
 }
 data.buildings=data.buildings.filter(([,p])=>!replaced.has(p[0].join(',')))
 const {n,e,s,w}=chroma
 for(const [h,p] of [...wings.map(p=>[37,p]),[33,centre],[12.8,lobby],[20,paradiso],[22,[n,e,s,w]]])
  data.buildings.push([h,p,'paradise'])
 for(const r of data.roads)for(let i=1;i<r[5].length;i++){
  const [a,b]=[r[5][i-1],r[5][i]]
  if([a,b].some(([x,z])=>x>-4100&&x<-3500&&z>5620&&z<6120))lanes.push([a,b,r[2]/2])
 }
}
// The water basin and cascade are the only obstacles outside the footprints.
export function paradiseBlocked(x,z){
 const dx=x-hotel.x,dz=z-hotel.z
 const u=dx*cos(hotel.a)-dz*sin(hotel.a),v=dx*sin(hotel.a)+dz*cos(hotel.a)
 return ((u-1)/10)**2+((v-70)/17)**2<1||Math.abs(u-1)<13&&v>93&&v<106
}
export function inside(x,z,ring){
 let hit=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function laneDistance(x,z){
 let best=Infinity
 for(const [[a,b],[c,d],r] of lanes){
  const l=(c-a)**2+(d-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l))
  best=Math.min(best,hypot(x-a-t*(c-a),z-b-t*(d-b))-r)
 }
 return best
}
const look=(x,h,z,X,y,Z,name)=>[x,h,z,atan2(Z-z,X-x),(y-h)/hypot(X-x,Z-z),name]
const front=(u,v,h,y,name)=>look(...[place(u,v)].flatMap(([x,z])=>[x,h,z]),hotel.x,y,hotel.z,name)
export const paradiseViews=[null,
 front(3,160,24,12,'호텔 정면 · 분수'),
 front(-13,60,2.6,9,'호텔 현관'),
 look(-3724,2.6,5907,-3763,11.5,5900,'원더박스'),
 look(-3636,7,5966,-3712,12,5966,'크로마'),
 look(-3672,5,5742,-3701,12,5815,'플라자'),
 look(-3765,3,5946,-3782,7,5990,'씨메르'),
 look(-4030,17,5924,-3952,15,5862,'호텔 수영장'),
 look(-4105,96,5668,-3868,2,5850,'리조트 전경'),
 look(-3588,82,6050,-3790,4,5890,'동쪽 전경')
]
