// Shared junctions for the two side walks and the folded timber ramp.
const a=[-59,-25],b=[-46,-16],c=[-62,-9],d=[-49,0],e=[-64,8],f=[-50,16]
export const plazaDeck=[
 [[-59,-28],a,c,e,[-65,18]],
 [[-44,-26],b,d,f],
 [a,b,c,d,e,f]
]
const spans=plazaDeck.flatMap(line=>line.slice(1).map(([u,v],i)=>{
 const [x,z]=line[i],length=Math.hypot(u-x,v-z)
 return {x,z,length,cos:(u-x)/length,sin:(v-z)/length}
}))
function distance(s,x,z){
 const t=Math.max(0,Math.min(s.length,(x-s.x)*s.cos+(z-s.z)*s.sin))
 return Math.hypot(x-s.x-t*s.cos,z-s.z-t*s.sin)
}
// Positive z runs toward the sea. Both lower landings meet the coastal walk.
export const level=z=>15.14-4*Math.max(0,Math.min(1,(z+25)/41))
export function deckFloor(x,z){
 if(x>=-66.2&&x<=-42.8&&z>=-29.2&&z<=19.2&&spans.some(s=>distance(s,x,z)<1.17))return level(z)
}
export function gardenDeck(box){
 const wood=[0x855339,0x76503c,0x80503a,0x936247],rail=0x653823
 for(const s of spans){
  const {x,z,length,cos,sin}=s,yaw=-Math.atan2(sin,cos)
  function part(t,w,h,len,height,width,color,slope=0){
   const u=x+t*cos-w*sin,v=z+t*sin+w*cos
   box(u,level(v)+h,v,len,height,width,color,yaw,slope)
  }
  const n=Math.ceil(length/.16),pitch=Math.atan2(level(z+length*sin)-level(z),length)
  for(let i=0;i<n;i++){
   const t=(i+.5)*length/n
   part(t,0,-.056,length/n-.005,.11,2.24,wood[(i*7+Math.floor(i/3))%4],pitch)
  }
  for(const side of [-1,1]){
   const off=side*1.06
   part(length/2,off,-.16,length,.22,.14,rail,pitch)
   // Cut the handrail wherever another walk joins the same landing.
   const open=t=>{
    const u=x+t*cos-off*sin,v=z+t*sin+off*cos
    return v< -24.7||v>14.4||spans.some(q=>q!==s&&distance(q,u,v)<1.28)||
     Math.hypot(u-c[0],v-c[1])<1.94||Math.hypot(u-d[0],v-d[1])<1.94
   }
   const count=Math.ceil(length/.16),step=length/count
   for(let i=0;i<count;i++){
    const t=(i+.5)*step
    if(open(t))continue
    const post=i%9===0||i===0||i===count-1||open(t-step)||open(t+step)
    for(const h of [.17,1.04])part(t,off,h,step+.008,.084,.115,rail,pitch)
    if(post){
     part(t,off,.41,.125,1.51,.125,rail)
     part(t,off,1.17,.157,.044,.157,0x452c20)
    }else part(t,off,.61,.043,.88,.046,0x74442b)
   }
  }
 }
}
