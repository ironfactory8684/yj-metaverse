import {shops} from './port-layout.js'

// 에어스카이호텔 on its mapped plot, in the port's street frame. Colours, bays and
// the split between the two wings follow a photo; the facing side is estimated.
export function skyHotel(box,sign,kit){
 const [a,b,n,s]=shops.skyHotel,back=n+1.5,front=s-3,v=(back+front)/2,deep=front-back
 const split=a+23,strip=split+5,floor=3.3,base=8.4
 const white=0xd9dcdc,grey=0x8b9196,dark=0x24272b
 const wing=(x0,x1,y0,floors,bays,side)=>{
  const w=x1-x0,bay=w/bays,z=side>0?front+.5:back-.5,rot=side>0?0:Math.PI
  for(let i=0;i<floors;i++)for(let j=0;j<bays;j++)kit.place('balcony',x0+(j+.5)*bay,y0+(i+.5)*floor,z-side*.46,rot,{w:bay-.2,h:floor-.2,index:3,seed:i*7+j*3,frame:0xb9c0c0})
  for(let i=0;i<=floors;i++)box((x0+x1)/2,y0+i*floor,z,w,.2,1,white)
  for(let i=0;i<=bays;i++)box(x0+i*w/bays,y0+floors*floor/2,z,.18,floors*floor,1,white)
 }
 const high=17,low=15,top=base+high*floor,roof=base+low*floor
 box((a+split)/2,(top+base)/2,v,split-a,top-base,deep,grey)
 box((split+strip)/2,(roof+base)/2,v,strip-split,roof-base,deep+.6,0xbf5f38)
 box((strip+b)/2,(roof+base)/2,v,b-strip,roof-base,deep,grey)
 for(const side of [-1,1]){
  wing(a,split,base,high,6,side);wing(strip,b,base,low,15,side)
  const z=side>0?front+.32:back-.32,turn=side>0?0:Math.PI
  for(let i=0;i<low;i++)for(const u of [-1,1])kit.place('slim',(split+strip)/2+u*1.1,base+(i+.5)*floor,side>0?front+.31:back-.31,turn,{w:1.1,h:1.7,index:3,seed:i*3+u+1})
  // Dark crown with the name, and two glazed storeys over the long wing.
  box((a+split)/2,top+1.9,side>0?front+.35:back-.35,split-a+.4,3.8,.9,dark)
  sign('AIR SKY HOTEL',(a+split)/2,top+1.9,side>0?front+.9:back-.9,19,2.6,'#24272b','#eceeee',turn)
  box((split+b)/2,roof+3,side>0?front-.4:back+.4,b-split,6,.4,0x1f4f7c)
  for(let u=split+1.6;u<b;u+=1.9)box(u,roof+3,side>0?front-.17:back+.17,.07,6,.06,0x6f9cc0)
  for(const y of [1.5,3,4.5])box((split+b)/2,roof+y,side>0?front-.17:back+.17,b-split,.07,.06,0x6f9cc0)
 }
 box((a+split)/2,top+1.6,v,split-a,3.2,deep,dark);box((split+b)/2,roof+2.9,v,b-split,5.8,deep-1,0x244f75)
 for(const [u,turn] of [[a-.02,-Math.PI/2],[b+.02,Math.PI/2]])for(let i=0;i<low;i++)kit.place('curtain',u,base+(i+.5)*floor,v,turn,{w:3,h:1.6,index:3,seed:i})
 // Podium fills the plot, with a lower lobby canopy under the long wing.
 const c=(n+s)/2,mid=a+38
 box((a+mid)/2,4.3,c,mid-a,8.6,s-n,dark);box((mid+b)/2,3.9,c,b-mid,7.8,s-n-2.4,0x3b4044)
 for(const [z,d] of [[s+.05,1],[n-.05,-1]]){
  const turn=d>0?0:Math.PI
  kit.bays((a+mid)/2,2.1,z,mid-a-2,3.8,turn,2);kit.bays((a+mid)/2,6.1,z,mid-a-2,2.6,turn,2)
  box((a+mid)/2,4.25,z+d*.5,mid-a,.22,1.2,0x84898c)
  for(const s of [-1,1])kit.bays((mid+b)/2+s*((b-mid)/4+1.35),2.55,z-d*1.15,(b-mid)/2-3.7,4.6,turn,2);kit.place('shopfront',(mid+b)/2,2.55,z-d*1.15,turn,{w:6.4,h:4.6});box((mid+b)/2,5.5,z-d*.4,b-mid,.7,1.6,dark)
  for(let u=mid+2;u<b;u+=5)box(u,2.6,z-d*.4,.6,5.2,.6,0x84898c)
  sign('AIR SKY HOTEL',(mid+b)/2,5.5,z+d*.46,8,.6,'#24272b','#f3f4f2',turn)
 }
}
