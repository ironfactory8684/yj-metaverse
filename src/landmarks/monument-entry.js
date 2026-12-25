// Local metres, looking south from Eunhasu-ro 29beon-gil.
// Two flights share a level crossing with the folded boardwalk.
const foot=.12,mid=7.6,top=15.14,count=40
const stairs=[-53,-43]
const decks=[
 [[-40,-75,foot],[-5,-65,mid]],
 [[-5,-65,mid],[-83,-65,mid]],
 [[-83,-65,mid],[-56,-55,top]]
]
export const entryPaths=[
 ...stairs.map(x=>[[x,-75],[x,-55]]),
 [[-43,-75],[-40,-75],[-5,-65],[-83,-65],[-56,-55],[-53,-55]]
]
const flights=[[-75,-66,foot,mid],[-64,-55,mid,top]]
export function entryHeight(x,z){
 if(x< -85||x> -3||z< -76.5||z> -53.5)return
 if(z<=-74.99&&x>=-56&&x<=-38)return foot
 if(z>=-55&&x>=-58&&x<=-41)return top
 if(stairs.some(a=>Math.abs(x-a)<=1.63)){
  for(const [start,end,low,high] of flights){
   if(z>=start&&z<=end)return low+Math.ceil((z-start)*count/(end-start))*(high-low)/count
  }
  return z< -75?foot:z> -55?top:mid
 }
 if(Math.abs(x+5)<1.2&&Math.abs(z+65)<1.2||Math.abs(x+83)<1.2&&Math.abs(z+65)<1.2)return mid
 let nearest=1.22,height
 for(const [[a,b,y],[u,v,h]] of decks){
  const dx=u-a,dz=v-b,t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  const d=Math.hypot(x-a-t*dx,z-b-t*dz)
  if(d<nearest){nearest=d;height=y+(h-y)*t}
 }
 return height
}
export function monumentEntry({box}){
 const grains=[0x825039,0x87543d,0x70422f,0x784732,0x905a41],rail=0x633623
 function span([a,b,y],[u,v,h],width,steps=false){
  const dx=u-a,dz=v-b,d=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx),pitch=Math.atan2(h-y,d)
  function part(t,offset,lift,len,height,w,color,slope=0){
   box(a+dx*t-dz*offset/d,y+(h-y)*t+lift,b+dz*t+dx*offset/d,len,height,w,color,angle,slope)
  }
  const n=steps?count:Math.ceil(d/.19)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n
   if(!steps&&y===mid&&h===mid&&stairs.some(x=>Math.abs(a+t*dx-x)<1.6))continue
   part(t,0,steps?(h-y)/n/2-.1:-.059,(steps?d:Math.hypot(d,h-y))/n-.006,steps?.2:.115,width,grains[i%5],steps?0:pitch)
   if(steps)part(t-.41/n,0,(h-y)/n/2+.004,.026,.009,width-.22,0xc4b392)
  }
  for(const side of [-1,1]){
   const off=side*(width/2-.07),m=Math.ceil(d/1.45)
   part(.5,off,-.23,Math.hypot(d,h-y),.32,.14,rail,pitch)
   for(let i=0;i<m;i++){
    const t=(i+.5)/m,x=a+t*dx
    if(!steps&&y===mid&&h===mid&&(stairs.some(q=>Math.abs(q-x)<2.15)||side>0&&x> -14||side<0&&x< -76))continue
    if(!steps&&y!==h&&i>=m-2&&h===mid)continue
    if(!steps&&y===mid&&h!==mid&&i<2)continue
    const len=Math.hypot(d,h-y)/m
    part(i/m,off,.46,.112,1.26,.112,rail)
    for(const lift of [.16,1.03])part(t,off,lift,len+.02,.082,.106,rail,pitch)
    for(let j=1;j<8;j++)part((i+j/8)/m,off,.59,.039,.89,.039,0x80482e)
    if(!steps&&i%2===0)part(i/m,off,-1.72,.14,3.4,.14,rail)
   }
  }
 }
 for(const x of stairs){
  for(const [a,b,y,h] of flights)span([x,a,y],[x,b,h],3.2,true)
  box(x,mid-.08,-65,3.2,.16,2,grains[2])
 }
 for(const [a,b] of decks)span(a,b,2.2)
 for(const x of [-83,-5])box(x,mid-.13,-65,2.45,.24,2.45,rail)
 // The entrance meets the south curb of Eunhasu-ro 29beon-gil.
 for(let j=0;j<47;j++){
  const x=-70+j,z=-79+(x< -59?(x+59)*.12:-(x+59)*.08)
  const angle=x< -59?-.119:.08
  box(x,.016,z+5.11,1.02,.164,2.26,0xb98873,angle)
  box(x,.064,z+4.1,1.02,.125,.24,0xc5bfb1,angle)
  box(x,.104,z+4.86,1,.022,.28,0xe2b553,angle)
 }
 for(let i=0;i<9;i++)box(-48+i*.068,.078,-83.2+i*.83,4.1,.016,.42,0xece8dd,.08)
 box(-47.5,.064,-75.05,18,.12,1.32,0xc6a58c)
 box(-49,top-.11,-54.4,17,.2,1.24,grains[1])
}
