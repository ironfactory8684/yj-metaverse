import {market} from './port-detail.js'
import {approach,entranceBlocks} from './port-layout.js'

// Building fronts use the same street frame as the collision and atlas rings.
export function entrance(box,sign,windowRow){
 const yaw=approach.yaw,front=yaw+Math.PI/2,street=yaw+Math.PI
 const charcoal=0x292933,stone=0xb9b1a6,steel=0x697681,white=0xe4e0d7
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
  const far=a>50
  if(far){
   put(d,s,(h+4.4)/2,w,h-4.4,depth,0xb5b6b5)
   put(d,s+3.5,2.2,w,4.4,depth-7,charcoal)
   for(const edge of [a+1.05,b-1.05])put(edge,l+3.5,2.2,2.1,4.4,7,charcoal)
   market(put,label,glass)
  }else put(d,s,h/2,w,h,depth,stone)
  put(d,s,h,w+.4,.33,depth+.4,charcoal)
  put(d,s,h+.24,w-.5,.24,depth-.5,0x959894)
  put(d+3,s,h+1.46,6.4,3,5.8,stone)
  if(!far)put(d,l-.07,2.24,w,4.48,.17,charcoal)
  if(!far)for(let i=0;i<4;i++){
   const t=a+w*(i+.5)/4
   glass(t,l-.2,1.77,w/4-.28,3.25,street,i%2)
   put(t,l-.18,.2,w/4,.35,.3,0x33343b)
   put(t,l-.29,3.17,w/4,.12,.66,steel)
   for(let j=-1;j<2;j++)put(t+j*1.36,l-.26,1.67,.07,3.12,.08,steel)
  }
  for(const side of [-1,1]){
   const face=side<0?a:b,angle=side<0?yaw-Math.PI/2:front
   glass(face+side*.11,s,1.8,depth-1.6,3.25,angle,1,3)
   put(face+side*.24,s,3.36,.58,.14,depth-1.4,charcoal)
   for(let j=1;j<depth;j+=2.55)put(face+side*.22,l+j,2,.32,4,.19,steel)
   for(let j=0;j<depth;j+=1.32)put(face+side*.035,l+j,h/2+2,.085,h-4,.025,steel)
   for(let y=4.4;y<h;y+=.89)put(face+side*.03,s,y,.085,.025,depth,steel)
  }
  if(!far)label(a-.23,s,3.98,'Del Mar    COFFEE',11,1.08,'#e8e5dc','#2e2a29',yaw-Math.PI/2)
  for(let y=5.95;y<h-1;y+=3.55){
   glass(d,l-.1,y,w-2.6,far?2.91:2.46,street,2,3)
   glass(a-.11,s,y,depth-3,2.28,yaw-Math.PI/2,2,3)
   glass(b+.11,s,y,depth-3,2.28,front,2,3)
   put(d,l-.22,y-1.35,w-1,.22,.48,far?charcoal:stone)
   if(far)put(d,l-.4,y+1.46,w,.37,.94,0x434251)
  }
  for(let j=0;j<=w;j+=1.25)put(a+j,l-.035,h/2+2,.024,h-4,.08,0x736e6c)
  for(let y=4.4;y<h;y+=.89)put(d,l-.046,y,w,.018,.05,0x736e6c)
  for(const t of far?[a+.55,b-.55]:[a+.55,b-.55,d])put(t,l-.28,h/2+.1,1.12,h,.59,far?0xbdbdb9:0xaca295)
  for(let j=0;j<9;j++)put(d+(j-4)*(w-3)/8,l-.19,h/2+2,.065,h-4,.13,charcoal)
  put(b-2,l-.37,far?h/2+2.5:h/2,2.15,far?h-5:h,.18,0x1b3451)
  put(d,7,.035,w,.09,2,0x9c928a)
  if(far){
   glass(d,r+.12,1.8,w-1,3.31,yaw,1,3)
   label(d,r+.22,3.8,'구읍뱃터어시장',13,1.23,'#dddcd5','#164278',yaw)
   label(a-.42,22,3.82,'주차장입구',7,1.02,'#343943','#efeee7',yaw-Math.PI/2)
   for(let y=6;y<h-1;y+=3.55){
    glass(d,r+.13,y,w-1,2.83,yaw,2,3)
    put(d,r+.3,y-1.48,w,.32,.68,charcoal)
   }
   label(d,7.05,6.49,'바다내음',9,1.3,'#343740','#eee7cf')
  }else{
   label(a+5.2,7.21,3.87,'Del Mar',8.9,1.16,'#efece0','#272631')
   put(a+5.2,7.27,3.16,8.8,.14,1.16,0xd4ac5e)
   label(d+3,7.23,3.89,'영 종 수 산',7,1.02,'#202632','#f9eed7')
   label(d-1,7.24,6.35,'탕 수 육    육 개 장    칼 국 수',19,1.39,'#253753','#ff5c53')
   label(b-2,7.18,8.5,'김치찌개',3.25,1.69,'#ffca36','#931c20',street,'생선구이')
   label(b-2,7.18,6.5,'오션뷰',3.25,1.4,'#38293e','#ff76ae')
   for(let i=0;i<4;i++){
    const t=d+.9+i*1.67
    put(t,6.97,.53,1.62,.99,1.1,0x236399)
    put(t,6.97,.81,1.58,.43,1.13,0x4d9798)
    for(const y of [.52,1.06])put(t,6.97,y,1.66,.064,1.16,white)
    put(t,6.96,1.09,1.51,.03,.97,0x327a86)
   }
  }
 }
 // Sign across the approach, with clearance for the chase camera.
 for(const side of [-1,1]){
  put(82,side*5.85,3.76,.54,7.52,.54,steel)
  put(82,side*5.85,.69,.84,1.38,.84,stone)
 }
 put(82,0,7.15,.64,1.1,13,0x663e31)
 label(81.61,0,7.15,'구 읍 뱃 터',9,1.04,'#673f32','#ffe3a2',yaw-Math.PI/2)
}
