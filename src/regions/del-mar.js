import {approach,cornerRadius as R,cornerArc} from './port-layout.js'

// Seven storeys on the Eunhasu-ro corner, from the March 2026 street view.
// d runs along the ferry approach and r away from it, both in metres.
export function delMar(box,sign,windowRow,[a,b,l,r,h],kit){
 const yaw=approach.yaw,road=yaw+Math.PI,west=yaw-Math.PI/2,east=yaw+Math.PI/2
 const pale=0xc6c1ba,granite=0x514c4a,charcoal=0x292933,steel=0x697681,white=0xe9e6de
 const first=4.6,storey=(h-first)/6,floor=i=>first+i*storey
 const put=(d,q,y,w,t,depth,c,turn=0)=>{
  const [x,z]=approach.at(d,q);box(x,y,z,w,t,depth,c,yaw+turn)
 }
 const label=(d,q,y,text,w,t,bg,fg,angle,sub='')=>{
  const [x,z]=approach.at(d,q),o=sign(text,x,y,z,w,t,bg,fg,angle,sub)
  if(bg==='transparent'){o.material.transparent=true;o.material.depthWrite=false}
 }
 const glass=(d,q,y,w,t,angle,row=2,n=1,from=0,to=1)=>{
  const [x,z]=approach.at(d,q);windowRow(x,y,z,w,t,angle,row,n,from,to)
 }
 // Two wings leave the corner open for the curved bay.
 put((a+R+b)/2,(l+r)/2,h/2,b-a-R,h,r-l,pale)
 put(a+R/2,(l+R+r)/2,h/2,R,h,r-l-R,pale)
 put((a+R+b)/2,(l+r)/2,h+.12,b-a-R+.3,.3,r-l+.6,charcoal)
 put(a+R/2,(l+R+r)/2,h+.12,R+.6,.3,r-l-R+.3,charcoal)
 put(b-5,r-5,h+1.5,6.4,2.9,5.8,pale)

 const n=9,chord=2*R*Math.sin(Math.PI/4/n)
 // The curved bay turns from the street front to the ferry approach.
 function arc(y,t,out,color,depth=.16){
  for(let i=0;i<n;i++){
   const f=(i+.5)/n*Math.PI/2,[d,q]=cornerArc(f,out)
   put(d,q,y,chord*(R+out+.1)/R+.02,t,depth,color,Math.PI/2-f)
  }
 }
 arc(h/2,h,-.12,pale)
 arc(h+.12,.3,.2,charcoal,.7)
 for(let i=0;i<n;i++){
  const f=(i+.5)/n*Math.PI/2
  const [d,q]=cornerArc(f,.06),[gd,gq]=cornerArc(f,.05)
  // One pane image wraps around the whole bay.
  const u=(n-1-i)/n,v=(n-i)/n
  glass(gd,gq,1.75,chord+.01,2.6,west-f,1,1,u,v)
  for(let k=0;k<6;k++)glass(d,q,floor(k)+storey*.53,chord+.01,storey*(k===5?.62:.78),west-f,2,1,u,v)
 }
 for(let i=0;i<=n;i+=3){
  const f=i/n*Math.PI/2,[d,q]=cornerArc(f,.1)
  put(d,q,h/2+1.6,.07,h-5.4,.07,steel,Math.PI/2-f)
 }
 arc(3.75,1.2,.1,white)
 arc(3.03,.12,.6,0xe0a93c,1.1)
 arc(.22,.44,.1,charcoal)

 // Street front: pale strip, blue bay, then dark granite with punched windows.
 const g0=l+R+4,span=r-g0
 put(a-.04,(g0+r)/2,(first+floor(5))/2,.1,floor(5)-first,span,granite)
 for(let k=0;k<5;k++)glass(a-.08,l+R+2.45,floor(k)+storey/2,2.6,storey-.3,west)
 for(let k=1;k<5;k++)for(let j=0;j<3;j++){
  const q=g0+span*(j+.5)/3
  put(a-.06,q,floor(k)+storey*.52,.12,2.24,2.62,0x8b8987)
  glass(a-.14,q,floor(k)+storey*.52,2.44,2.06,west)
 }
 // The top floor is a continuous strip under a pale parapet.
 glass(a-.09,(l+R+1+r)/2,floor(5)+1.02,r-l-R-1.2,1.75,west,2,2)
 for(let y=first;y<h;y+=storey/2)put(a-.03,l+R+.55,y,.08,.03,1.1,0x999590)
 label(a-.3,(l+R+r)/2+1,h+.95,'영종하늘시티',10.5,1.5,'transparent','#2b56a5',west)
 label(a-.42,l+R+3.6,floor(3)+.02,'모로모로   초밥 참치 생선회',8,.68,'#383a3d','#f3efe4',west)
 label(a-.42,l+R+3.4,floor(1)+.1,'王 언니 육칼밥',6.6,.85,'#3b3836','#f2ece2',west)
 label(a-.42,l+R+3.4,first+1.45,'육칼국수',6.8,1.75,'#1c3049','#ef4a47',west)
 label(a-.42,g0+span*.52,first+1.5,'PC   게임랜드',3.7,1.9,'#241f33','#ffca4e',west,'오락실')
 label(a-.42,r-1.6,first+1.5,'삼겹살',2.9,2.1,'#f5ead2','#c43a2c',west,'청국장')

 // Ground floor tenants on the street.
 const shops=[[l+R,l+R+4.1,'Del Mar','#eeeae1','#253a72'],[l+R+4.1,l+R+6.6,'영종하늘시티','#80512f','#ecd6a9'],
  [l+R+6.6,l+R+9.6,'대천호','#a9632f','#2c1a12'],[l+R+9.6,r,'미니오락실','#ea6a1c','#ffe27a']]
 for(const [i,[p,q,text,bg,fg]] of shops.entries()){
  const m=(p+q)/2,w=q-p
  put(a-.05,m,2.3,.14,first,w,i===1||i===2?0x80543c:charcoal)
  glass(a-.16,m,1.65,w-.35,2.75,west,i===0?1:0)
  label(a-.24,m,3.75,text,w-.12,1.05,bg,fg,west)
  put(a-.65,m,3.05,1.15,.1,w-.1,[0xe0a93c,0x5b3a28,0x26272b,0x7c3438][i])
 }

 // Ferry approach side: pale panels with a recessed balcony floor.
 const bays=6,wide=(b-a-R)/bays
 for(let k=0;k<6;k++)for(let j=0;j<bays;j++){
  const d=a+R+wide*(j+.5),y=floor(k)+storey*.52
  if(k===4){
   put(d,l-.05,y,wide,2.7,.12,0x3a3c40)
   glass(d,l-.13,y+.1,wide-.3,2.3,road)
   put(d,l-.5,floor(4)+.12,wide,.2,1,charcoal)
   put(d,l-.95,floor(4)+.72,wide,.95,.05,0x86a5a8)
   put(d,l-.95,floor(4)+1.22,wide,.07,.09,steel)
   put(d,l-.5,floor(5)+.05,wide,.24,1,charcoal)
   continue
  }
  put(d,l-.05,y,wide-.42,2.42,.12,0x8b8987)
  glass(d,l-.13,y,wide-.6,2.24,road)
 }
 for(let y=first;y<h;y+=storey/2)put((a+R+b)/2,l-.02,y,b-a-R,.025,.06,0x999590)
 for(let j=0;j<=bays;j++)put(a+R+wide*j,l-.02,(h+first)/2,.03,h-first,.06,0x999590)
 // Shop lettering sits on the panes, so read from the road it runs b to a.
 label(a+R+wide*1,l-.44,first+1.75,'육칼국수',wide*2-.5,1.9,'#1c3049','#ef4a47',road)
 label(a+R+wide*3.5,l-.44,first+1.75,'탕수육  육칼밥',wide*3-.5,1.9,'#1c3049','#ef4a47',road)
 label(a+R+wide*1,l-.44,floor(1)+.05,'王 언니 육칼밥',wide*1.7,.8,'#3b3836','#f2ece2',road)
 for(const j of [0,1])label(a+R+wide*(j+.5),l-.44,floor(1)+storey*.52,j?'분양':'임대',wide-.7,1.7,'#f1ede4',j?'#d2375d':'#2e4a92',road)
 label(b-1.4,l-.44,first+3.2,'김치찌개',2.4,1.5,'#ffca36','#931c20',road,'생선구이')

 // Cafe terrace behind a rubble wall, sundries shop, then the fish tanks.
 const c0=a+R,c1=c0+7.6,c2=c1+5.6
 const units=[[c0,c1,'Del Mar','#eeeae1','#253a72',0xe0a93c],[c1,c2,'구읍뱃터 양심상회','#22342e','#ece7d5',0x2f5a49],[c2,b,'영 종 수 산','#202632','#f9eed7',0x563f35]]
 for(const [i,[p,q,text,bg,fg,awning]] of units.entries()){
  const m=(p+q)/2,w=q-p
  put(m,l-.05,2.3,w,first,.14,charcoal)
  glass(m,l-.16,1.65,w-.35,2.75,road,i?0:1,2)
  label(m,l-.26,3.75,text,w-.15,1.1,bg,fg,road)
  put(m,l-.6,3.05,w-.1,.1,1.05,awning)
 }
 for(let j=0;j<12;j++)for(let k=0;k<2;k++)put(c0+.32+j*.63+(k?-.12:0),l-.87,.16+k*.26,.58,.24,.22,[0x686765,0x787673,0x5b5a59][(j*5+k)%3])
 for(let j=0;j<=6;j++)put(c0+.1+j*1.24,l-.87,.95,.09,.95,.09,white)
 for(const y of [.85,1.25])put((c0+c1)/2,l-.87,y,c1-c0,.04,.04,steel)
 for(let j=0;j<4;j++){
  const d=c2+1.1+j*1.75
  put(d,l-1.03,.53,1.62,.99,1.1,0x236399)
  put(d,l-1.03,.81,1.58,.43,1.13,0x4d9798)
  for(const y of [.52,1.06])put(d,l-1.03,y,1.66,.064,1.16,white)
 }

 // Service sides.
 {
  const [x,z]=approach.at((a+b)/2,r+.02);kit.service(x,z,yaw,b-a-1,h)
  const [u,v]=approach.at((a+R+b)/2,(l+r)/2);kit.roof(u,h+.27,v,b-a-R,r-l,yaw,0x5f7d68,pale)
  for(const d of [a+7,a+12]){const [m,n]=approach.at(d,r-3);kit.place('cooler',m,h+.3,n,yaw)}
  for(let k=1;k<6;k++)for(let j=k%2;j<4;j+=2){const [m,n]=approach.at(a+5+j*4.6,r+.26);kit.place('ac',m,floor(k)+.15,n,yaw)}
 }
 for(let k=0;k<6;k++){
  const y=floor(k)+storey*.52
  glass((a+b)/2,r+.06,y,b-a-3,1.9,yaw,2,3)
  glass(b+.06,(l+r)/2,y,r-l-3,1.9,east,2,2)
 }
 glass(b+.06,(l+r)/2,1.75,r-l-2,2.8,east,1,2)
}
