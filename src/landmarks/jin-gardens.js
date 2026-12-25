import {jinCoast,nearPath} from './jin-layout.js'

export function jinGardens({box,sign,pole,tree,rand,ground,orb,rock}){
 const wood=0x875834,cut=0xd6ad76,steel=0x3e4c4e
 function beam(a,b,r,color){
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
  box(x+dx/2,y+dy/2,z+dz/2,Math.hypot(dx,dy,dz)+.02,r,r,color,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
 }
 function post(x,z,h,r=.18){
  const y=ground(x,z)
  box(x,y+h/2-.08,z,r,h+.16,r,wood,0,0,pole)
  box(x,y+h,z,r*.9,.026,r*.9,cut,0,0,pole)
  return [x,y+h-.1,z]
 }
 function board(x,z,text,angle=0){
  const y=ground(x,z)
  post(x,z,1.85)
  box(x,y+1.64,z,3.28,.88,.14,wood,angle)
  sign(text,x+.09*Math.sin(angle),y+1.64,z+.09*Math.cos(angle),3.14,.78,angle)
 }
 // Stepping logs and a sagging guide rope in the forest clearing.
 box(-288,5.16,-55,25,.22,18,0xbba37c,0,0,pole)
 let last
 for(let i=0;i<19;i++){
  const x=-297+i,z=-55+Math.sin(i*.42)*1.8
  post(x,z,.31+.16*Math.sin(i*.85),.75)
  if(i%3===0){
   const end=post(x,z-1,1.2)
   if(last){
    const mid=end.map((v,j)=>(v+last[j])/2-(j===1?.19:0))
    beam(last,mid,.065,cut);beam(mid,end,.065,cut)
   }
   last=end
  }
 }
 for(const x of [-295,-291,-287,-283]){
  const a=[x,7.9,-62],b=[x+4,7.9,-62]
  post(x,-62,2.8,.27)
  if(x===-283)post(x+4,-62,2.8,.27)
  beam(a,b,.24,wood)
  for(let j=1;j<8;j++)beam([x+j*.5,5.5,-62],[x+j*.5,7.9,-62],.044,cut)
 }
 for(let i=0;i<5;i++)beam([-295,5.55+i*.48,-62],[-279,5.55+i*.48,-62],.045,cut)
 board(-282,-45,'영종진 숲체험장',.55)
 for(let i=0;i<405;i++){
  const x=-316+rand()*111,z=-96+rand()*89
  if(z> -32&&x< -281)continue
  if(nearPath(x,z,3.6)||Math.hypot(x+288,z+55)<14||x> -223&&z> -42)continue
  const h=6+rand()*8,y=ground(x,z)
  box(x,y+h*.28,z,.26,h*.62,.26,0x58422e,0,.045,pole)
  tree(x,y+1.4,z,h)
 }
 for(let i=0;i<300;i++){
  const x=-220+rand()*128,z=-92+rand()*64
  if(!nearPath(x,z,3.6))tree(x,ground(x,z)-.4,z,7+rand()*8)
 }
 // Leave the lawn open between the upper walk and the clipped garden.
 for(let i=0;i<390;i++){
  const x=-138+rand()*71,z=-24+rand()*39
  if(nearPath(x,z,2.3))continue
  const y=ground(x,z)
  for(let j=0;j<3;j++)box(x+.15*j,y+.14,z,.105,.25+rand()*.34,.1,[0xbbac72,0x959455,0xbdb781][j],i,.32-j*.29)
 }
 for(const [a,b,r] of [[-111,-39,3],[-99,-32,3],[-87,-40,4],[-76,-39,3],[-35,4,4],[-29,9,3],[-23,-2,3],[-33,-19,4],[-21,-19,3],[-121,15,4],[-83,28,5]]){
  for(let j=0;j<36;j++){
   const x=a+r*Math.cos(j*2.4)*Math.sqrt(j/36),z=b+r*Math.sin(j*2.4)*Math.sqrt(j/36)
   if(nearPath(x,z,2.45)||Math.hypot(x+51,z+40)<17)continue
   const y=ground(x,z)
   box(x,y+.36,z,.75,.4+rand()*.36,.7,j%3?0x496930:0x658336,j,0,orb)
   if(a> -40&&j%2)box(x,y+.82,z,.5,.25,.43,j%3?0xab4461:0xe37a88,j,0,orb)
  }
 }
 // Triangular azalea beds around the north plaza entrance.
 for(let i=0;i<830;i++){
  const x=-91+rand()*82,z=-82+rand()*105
  if(z< -55?z< -73+Math.abs(x+53)*.17:z< -24||x< -64||x> -41)continue
  if(nearPath(x,z,2.35)||Math.hypot(x+51,z+40)<16.6)continue
  const y=ground(x,z)
  box(x,y+.28,z,1.04,.58,1.04,0x465f2f,i,0,orb)
  for(let k=0;k<3;k++)box(x+rand()-.5,y+.61,z+rand()-.5,.32,.22,.32,[0xa52b52,0xdb537e,0xf294ab][k],i,0,orb)
 }
 // Clipped shrubs inside the triangular gaps between ramp runs.
 for(let i=0;i<410;i++){
  const x=-63+rand()*17,z=-23+rand()*37
  if(x< -60-z*.15||x> -48-z*.15||nearPath(x,z,1.87))continue
  const y=ground(x,z)
  box(x,y+.47,z,.83,.67,.8,[0x56602e,0x616839,0x636632,0x47572c][i%4],i,0,orb)
 }
 // Public washroom beside the eastern bend.
 const base=ground(17,-45)
 box(17,base-0.48,-45,10,1.12,6.6,0xb4aea2)
 box(17,base+1.53,-45,8.8,3,5,0xdcd6c5)
 for(let j=0;j<2;j++){
  box(17,base+3.15,-45+(j-.5)*2.85,9.6,.18,3,steel,0,0,undefined,j?.16:-.16)
  const x=14.6+4.8*j
  box(x,base+1.19,-42.46,1.54,2.28,.13,0x374449)
  sign(j?'여자':'남자',x,base+2.64,-42.34,1.28,.52)
 }
 for(let i=0;i<10;i++)box(16+i*.22,base+1.31,-42.4,.14,2.5,.18,wood)
 for(let i=0;i<13;i++)box(12.45+i*.76,base+3.32,-45,.05,.035,5.6,steel)
 box(17,base+2.97,-42.23,9.35,.15,.97,steel)
 board(22.4,-41,'화장실  ↖')
 for(const [x,z] of [[-73,-54],[-71,-36],[-30,-43],[-32,-28],[-205,33],[-222,12]]){
  const y=ground(x,z)
  for(const s of [-1,1])box(x+s*.88,y+.23,z,.15,.49,.58,steel)
  for(let j=0;j<4;j++)box(x,y+.52,z+j*.17-.25,2.46,.09,.15,wood)
  for(let j=0;j<3;j++)box(x,y+.61+j*.14,z-.32,2.46,.12,.08,wood)
 }
 // Coastal revetment, with breaks for the beach access paths.
 for(let i=1;i<jinCoast.length;i++){
  const [x,z]=jinCoast[i-1],[u,v]=jinCoast[i],d=Math.hypot(u-x,v-z)
  for(let j=0;j<d;j++){
   const a=x+(u-x)*j/d-(v-z)*2.65/d,b=z+(v-z)*j/d+(u-x)*2.65/d
   if(nearPath(a,b,2.12))continue
   box(a,ground(a,b)-.24,b,.69,.53,.63,j%2?0x848078:0x696863,j,.2,rock)
  }
 }
 board(-311,142,'영종진 해안산책로',-1.17)
 board(-120,74,'영종진해변  →',-1.6)
 board(85,13,'←  태평루',Math.PI)
}


// Wooded upper edge, open triangular beds and a low coastal fringe.
export function theatreGarden({ground,tree,box,rock,orb,rand}){
 for(const [cx,cz,rx,rz,n] of [
  [-228,36,13,19,34],[-214,22,10,9,15],[-237,54,6,10,9],
  [-213,71,17,6,20],[-193,67,8,4,8]
 ]){
  for(let i=0;i<n;i++){
   const a=i*2.4,r=Math.sqrt(rand()),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a)
   if(nearPath(x,z,3.7))continue
   tree(x,ground(x,z)-.25,z,5+rand()*6)
  }
 }
 for(const [cx,cz,radius] of [[-217,58,5],[-201,54,4],[-200,45,3],[-201,33,2],[-209,41,2],[-231,62,3],[-215,34,5],[-211,68,6],[-233,52,5]]){
  for(let i=0;i<45;i++){
   const a=i*2.4,r=radius*Math.sqrt(rand()),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
   if(nearPath(x,z,2.24))continue
   const y=ground(x,z),size=.34+rand()*.49
   if(i%9===0){
    box(x,y+.15,z,size,.45+rand()*.36,size*.76,0x999381,a,.22,rock)
    continue
   }
   box(x,y+.19,z,size,.24+rand()*.29,size*.9,[0x526a35,0x738540,0x405c31,0x87994b][i%4],a,0,orb)
   if(i%6===1)for(let j=0;j<5;j++)
    box(x+.48*(rand()-.5),y+.52+rand()*.1,z+.45*(rand()-.5),.19,.14,.17,j%2?0xcf6270:0xe9948e,a,0,orb)
  }
 }
}
