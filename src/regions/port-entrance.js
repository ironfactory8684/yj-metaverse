import {delMar} from './del-mar.js'
import {market} from './port-detail.js'
import {approach,entranceBlocks} from './port-layout.js'

// Building fronts use the same street frame as the collision and atlas rings.
export function entrance(box,sign,windowRow,mural,kit){
 const prop=(name,d,r,y,rot,o)=>{const [x,z]=approach.at(d,r);kit.place(name,x,y,z,rot,o)}
 const yaw=approach.yaw,front=yaw+Math.PI/2,street=yaw+Math.PI
 const charcoal=0x292933,stone=0xb9b1a6,steel=0x697681
 function put(d,r,y,w,h,depth,color){
  const [x,z]=approach.at(d,r)
  box(x,y,z,w,h,depth,color,yaw)
 }
 function label(d,r,y,text,w,h,bg,fg,angle=street,sub=''){
  const [x,z]=approach.at(d,r)
  sign(text,x,y,z,w,h,bg,fg,angle,sub)
 }
 function glass(d,r,y,w,h,angle=street,row=2,n=1){
  const [x,z]=approach.at(d,r)
  windowRow(x,y,z,w,h,angle,row,n)
 }
 for(const [a,b,l,r,h] of entranceBlocks){
  const d=(a+b)/2,s=(l+r)/2,w=b-a,depth=r-l
  if(r<0){
   // Horizontal metal siding, brick plinth and the pier-facing ticket window.
   put(d,s,-1.12,w+5,2.32,depth+1,0x78736a)
   put(d,s,h/2,w,h,depth,0x3c3434)
   for(let i=0;i<10;i++)put(d,s,.38+i*.55,w+.035,.531,depth+.035,[0x554743,0x504341,0x514445][i%3])
   put(d,s,.21,w+.15,.37,depth+.14,0x793c2b)
   put(d,s,h,w+.34,.18,depth+.34,charcoal)
   put(d,s,h+.12,w-.24,.1,depth-.2,0x54718a)
   for(const t of [23,27,31])for(const y of [1.6,3.73]){
    put(t,r+.055,y,1.85,1.17,.13,charcoal)
    glass(t,r+.13,y,1.67,1,yaw)
    put(t,r+.16,y,.052,1,.055,steel)
    put(t,r+.13,y-.58,1.94,.065,.29,steel)
   }
   // Plant and pipes on the shore side, away from the road.
   for(const [name,t,y] of [['door',23.5,0],['louver',26,2.4],['ac',26,.4],['ac',27.3,.4],['meter',30,0],['pipe',21.4,0],['pipe',32.6,0]])prop(name,t,l-.02,y,street)
   prop('cooler',25,s,h+.18,yaw)
   label(d,r+.15,4.99,'영 종 도   여 객 터 미 널',10,.88,'#504341','#ebdeba',yaw)
   label(b+.16,s,4.94,'여 객 터 미 널',7.55,1,'#504341','#f4eee4',front)
   label(b+.16,s,3.82,'매  표  소',3.4,.75,'#504341','#fff',front)
   for(const t of [-13.55,-11.1,-8.55]){
    put(b+.04,t,1.47,.08,2.37,2.18,0x34373a)
    glass(b+.09,t,1.72,2.08,1.35,front,2)
    put(b+.15,t,1.71,.08,1.36,.048,steel)
    put(b+.15,t,2.43,.085,.08,2.15,steel)
    label(b+.21,t,2.65,'월미도행',1.22,.34,'#24436a','#fff',front)
    for(const side of [-1,1])put(b+.14,t+side*1.1,1.46,.13,2.55,.1,steel)
    put(b+.22,t,1,.46,.1,2.25,stone)
   }
   put(b+.67,-8.9,2.91,1.44,.16,4.1,0x384866)
   put(b+1.36,-8.9,2.84,.08,.22,4.1,0x263761)
   for(let i=0;i<15;i++)put(b+.7,-10.86+i*.28,3.01,1.36,.055,.033,steel)
   for(const side of [-1,1])put(b+1.18,-8.9+side*1.96,1.46,.07,2.92,.07,steel)
   for(const [i,ch] of [...'매표소'].entries())label(b+.28,-6.97,2.4-i*.65,ch,.59,.65,'#eeeeeb','#172656',front)
   put(b+2.5,s,-1.15,5,2.38,depth+.8,0x84817b)
   for(const y of [.45,.95])put(b+2.5,l,y,5,.055,.06,steel)
   for(let j=0;j<=5;j++)put(b+j,l,.54,.07,1,.07,steel)
   continue
  }
  if(a<50){delMar(box,sign,windowRow,[a,b,l,r,h],kit);continue}
  // Dark stone up to the third floor, then teal glass between white bands.
  const base=11.3,white=0xe3e8e6,rock=0x46444a
  put(d,s,(base+4.4)/2,w,base-4.4,depth,rock)
  put(d,s,(h+base)/2,w,h-base,depth,0x2b5b6d)
  put(d,s+3.5,2.2,w,4.4,depth-7,charcoal)
  for(const edge of [a+1.05,b-1.05])put(edge,l+3.5,2.2,2.1,4.4,7,charcoal)
  market(put,label,glass)
  put(d,s,h,w+.4,.33,depth+.4,charcoal)
  put(d,s,h+.24,w-.5,.24,depth-.5,0x959894)
  put(d+3,s,h+1.46,6.4,3,5.8,stone)
  {const [x,z]=approach.at(d,s);kit.roof(x,h+.36,z,w-.6,depth-.6,yaw,0x8d8f8e,white)}
  for(const t of [a+4,a+8])prop('cooler',t,r-4,h+.4,yaw)
  for(const side of [-1,1]){
   const face=side<0?a:b,angle=side<0?yaw-Math.PI/2:front
   if(side>0)glass(face+.11,s,1.8,depth-1.6,3.25,angle,1,3)
   else{
    // Car park mouth under its sign, with warning stripes and a barrier.
    glass(a-.11,13.4,1.8,9.2,3.25,angle,1,1)
    put(a-.02,22,1.62,.1,3.2,6.6,0x0d0f12)
    for(const e of [-1,1])for(let k=0;k<8;k++)put(a-.16,22+e*3.42,.2+k*.4,.34,.4,.34,k%2?0x1b1c1f:0xe9b621)
    for(let k=0;k<14;k++)put(a-.2,18.8+k*.49,3.34,.3,.22,.49,k%2?0x1b1c1f:0xe9b621)
    put(a-.75,18.7,.55,.36,1.1,.36,0xd7862a)
    for(let k=0;k<11;k++)put(a-.75,19.1+k*.5,1.02,.07,.11,.5,k%2?0xc93a30:0xf1f1ee)
    prop('door',a-.03,27.6,0,angle,{frame:0x5b6f78});prop('louver',a-.03,29.1,2.2,angle)
   }
   put(face+side*.24,s,3.36,.58,.14,depth-1.4,charcoal)
   for(let j=1;j<depth;j+=2.55)if(side>0||j<10.5)put(face+side*.22,l+j,2,.32,4,.19,steel)
   for(let y=4.4;y<base;y+=.89)put(face+side*.03,s,y,.085,.025,depth,0x2f2e33)
  }
  for(let y=5.95;y<h-1;y+=3.55){
   glass(d,l-.1,y,w-2.6,2.91,street,2,3)
   glass(a-.11,s,y,depth-3,2.28,yaw-Math.PI/2,2,3)
   glass(b+.11,s,y,depth-3,2.28,front,2,3)
   if(y<base)continue
   // A white band sits at every floor line, with slim dark louvres above it.
   put(d,s,y-1.77,w+.7,1.3,depth+.7,white)
   for(const e of [-1.05,1.3])put(d,s,y+e,w+.95,.07,depth+.95,0x39434c)
  }
  for(let y=4.4;y<base;y+=.89)put(d,l-.046,y,w,.018,.05,0x2f2e33)
  for(const t of [a+.55,b-.55])put(t,l-.28,base/2,1.12,base,.59,rock)
  // Mural and restaurant bands facing the pier.
  const [mx,mz]=approach.at(b+.62,s)
  put(b+.34,s,4.05,.5,2.9,depth-1.6,0xd5dcd9)
  mural(mx,4.05,mz,depth-1.8,2.8,front)
  for(const r of [13.5,23.5]){put(b+.75,r,1.45,.9,2.9,2.5,0x2c2622);label(b+1.22,r,2.5,'어 시 장',2.1,.6,'#2c2622','#e8c27a',front)}
  label(b+.45,24,11.28,'진로횟집 수산',8.4,1.15,'#e6ebea','#c8322f',front)
  label(b+.45,13.8,11.28,'바다내음 식당  3F',10.6,1.15,'#e6ebea','#22499a',front)
  label(b+.45,24.4,14.83,'하늘샤브 & 편백찜',6.4,1,'#e6ebea','#2b2d33',front)
  label(b+.45,14.2,14.83,'amongst. 브런치 & 디너',7.4,1,'#e6ebea','#2b2d33',front)
  label(d,l-.46,11.28,'바다내음 식당  3F',11,1.1,'#e6ebea','#22499a')
  label(d,l-.46,14.83,'하늘샤브 & 편백찜',8,.95,'#e6ebea','#2b2d33')
  put(d,7,.035,w,.09,2,0x9c928a)
  glass(d,r+.12,1.8,w-1,3.31,yaw,1,3)
  label(d,r+.22,3.8,'구읍뱃터어시장',13,1.23,'#dddcd5','#164278',yaw)
  label(a-.42,22,3.82,'주차장입구',7,1.02,'#343943','#efeee7',yaw-Math.PI/2)
  for(let y=6;y<h-1;y+=3.55){
   glass(d,r+.13,y,w-1,2.83,yaw,2,3)
  }
 }
}
