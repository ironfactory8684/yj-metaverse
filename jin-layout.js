// Metres relative to Taepyeongnu. North is negative z.
export const jinPaths=[
 [[-302,0],[-7,0]],
 [[-280,0],[-266,23],[-270,47],[-254,74],[-240,82],[-241,111],[-252,114],[-276,113],[-284,124],[-314,144]],
 [[-254,74],[-218,72],[-197,58],[-183,65],[-148,69],[-108,54],[-65,42],[-44,22],[-30,17],[0,17],[25,10],[27,-18],[13,-37],[-51,-34]],
 [[-225,0],[-220,25],[-197,58]],
 [[-207,0],[-202,-29],[-152,-45],[-111,-46],[-78,-32],[-61,-37],[-51,-34]],
 [[-51,0],[-51,-34],[-39,-37],[-21,-36],[0,-15],[0,-7]],
 [[-51,0],[-44,22]],
 [[-152,-45],[-167,-20],[-171,0],[-178,13],[-178,20],[-174,23]],
 [[-110,0],[-104,16],[-71,22],[-44,22]],
 [[-284,124],[-242,127],[-215,94],[-185,86],[-136,74],[-94,63],[-66,60],[-36,53],[10,42],[37,33]]
]
export const jinPoints=[
 ['영종역사관',-258,98],['야외공연장',-160,33],['영종진기념비',-51,-40],['태평루',0,0]
]
export function nearPath(x,z,gap){
 for(const line of jinPaths)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if((x-a-dx*t)**2+(z-b-dz*t)**2<gap*gap)return true
 }
 return false
}
export function jinHill(x,z){
 const r=Math.hypot(x/(x<0?310:92),z/62)
 const slopeWidth=Math.min(12,Math.max(0,(Math.abs(x)-33)*1.2))
 const edge=z<=25-slopeWidth?16:12-(z-25)*.34+4*Math.max(0,(25-z)/Math.max(.01,slopeWidth))
 const bank=Math.min(16,edge,30-31*r)
 const plaza=Math.min(15,23-.36*Math.hypot(x+51,z+40))
 const bowl=Math.hypot(x+151,z-42)
 const h=Math.max(Math.min(bank,15+Math.max(0,Math.hypot(x+51,z+40)-16)*.2),plaza)
 const t=Math.min(1,Math.max(0,(bowl-30)/20))
 const angle=Math.abs(Math.atan2(42-z,-151-x)-.68)
 const back=Math.max(0,Math.min(1,(1.14-angle)/.23,(bowl-28.9)*10,(36-bowl)/7))*2.73
 return Math.max(-.36,Math.min(16,8*(1-t)+h*t+back))
}
export function jinFloor(x,z,previous){
 if(Math.abs(x)<7.4&&Math.abs(z)<4.3)return previous<18?16.08:19.2
 if(x>=-14&&x<=-7.4&&Math.abs(z)<1.5)return 16.08+Math.floor((x+14)/.33)*.156
 if(Math.hypot(x+51,z+40)<16)return 15.14
 const d=Math.hypot(x+151,z-42),a=Math.atan2(-(z-42),-(x+151))
 if(d<8)return 8.62
 if(d>=11&&d<29&&Math.abs(a-.68)<.91)return 8.12+.29*Math.min(9,Math.floor((d-11)/1.8))
 return undefined
}
export function jinBlocked(x,z,y){
 if(Math.hypot(x+51,z+40)<2.5)return true
 if(Math.abs(x+258)<14.6&&Math.abs(z-98)<10.5)return true
 if(Math.abs(x)<7.5&&Math.abs(z)<4.5){
  for(const col of [-6,-2,2,6])if(Math.abs(x-col)<.62&&Math.abs(Math.abs(z)-3.4)<.62)return true
  if(y>=18&&Math.abs(z)>3.55)return true
 }
 return false
}
