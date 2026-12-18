import {civicRoom} from './civic-room.js'

// 영종구 영종1동 주민자치센터소개, 층별 배치 (2026-05-26)
// https://www.yeongjong.go.kr/dong/main.do?dong_sn=2 → 주민자치센터소개
// Floor uses are published. Partitions and furnishings are reconstructed.
const titles=[
 '주민자치센터 사무실 · 나눔부뚜막 · 어학실 · 프로그램실',
 '주차장 · 장애인 전용 화장실 · 승강기',
 '행정민원팀',
 '동장실 · 주민자치회 사무실 · 보건복지팀',
 '다목적실 · 컴퓨터실',
 '대강당 · 소회의실'
]
const oak=0xbd9166,steel=0x8b999f,white=0xf6f5ed,navy=0x235476,teal=0x2a8077,ink=0x243846
export function dongOneHall(n){
 const accent=['#276d69','#225175','#1e5885','#236e65','#3c5a7c','#754c3b'][n]
 const {scene,blocks,seats,labels,part,sign,wall,chair,desk,pc,finish}=civicRoom(accent)
 const lobby=n===1,back=lobby?2.5:-6,width=lobby?12:19
 const mid=(back+9.5)/2,depth=9.5-back
 part(0,-.06,mid,width,.12,depth,n>=4?0xe3c4a0:0xe7e6df)
 part(0,3.66,mid,width,.12,depth,white)
 for(const s of [-1,1])wall(s*width/2,mid,.2,depth)
 for(const z of [back,9.5])wall(0,z,width,.2)
 for(let x=1-width/2;x<width/2;x+=2)part(x,.002,mid,.016,.004,depth,0xbab7b2)
 for(let z=back+1;z<9.5;z+=2)part(0,.002,z,width,.004,.016,0xbab7b2)
 for(let x=2-width/2;x<width/2;x+=4)for(let z=back+2;z<9.5;z+=3.3){
  part(x,3.54,z,1.91,.1,.64,steel)
  part(x,3.47,z,1.85,.05,.59,0xffffff)
 }
 if(n>1)for(const x of [-7,-4,4,7]){
  part(x,1.83,9.34,2.83,2.21,.11,0x95b5cb)
  for(const dx of [-1,0,1])part(x+dx,1.83,9.24,.065,2.21,.11,steel)
  for(let j=0;j<5;j++)part(x,2.96-j*.1,9.2,2.86,.067,.14,white)
 }
 function lift(x,z){
  part(x,1.38,z,2.58,2.76,.21,ink,true)
  for(const s of [-1,1])part(x+s*.56,1.31,z+.13,1.08,2.62,.13,steel)
  sign((n?n+'F':'B1')+'   승강기',x,2.97,z+.17,2.6,.43)
  part(x+1.47,1.27,z+.1,.2,.49,.12,ink)
  labels.push(['승강기',x,z+.4])
 }
 function segment(a,b,z){
  const w=b-a
  wall((a+b)/2,z,w,.15)
  if(w>.7)part((a+b)/2,1.62,z,w-.37,1.06,.18,0xb4ced0)
 }
 function rooms(edges,z,names){
  for(let j=0;j<names.length;j++){
   const a=edges[j],b=edges[j+1],x=(a+b)/2
   if(j)wall(a,(back+z)/2,.15,z-back)
   segment(a,x-1,z);segment(x+1,b,z)
   part(x,3.07,z,2.03,1.06,.17,oak)
   sign(names[j],x,2.85,z+.12,Math.min(3.8,b-a-.2),.54)
   labels.push([names[j],x,z-1.13])
  }
 }
 function counter(x,z,text,color){
  part(x,.45,z,3.6,.9,.97,oak,true)
  part(x,.95,z,3.7,.1,1.06,white)
  part(x,.22,z+.49,3.58,.16,.04,color)
  pc(x-.74,z,1);chair(x,z+1.21,-Math.PI/2,color)
  for(const i of [-1,1])part(x+i,3.12,z,.03,.94,.03,steel)
  sign(text,x,2.38,z,3.39,.58)
  labels.push([text,x,z])
 }
 function classRow(x,z,count,computer=false){
  for(let j=0;j<count;j++){
   const u=x+(j-(count-1)/2)*1.55
   desk(u,z,1.43);chair(u,z+.75)
   if(computer)pc(u,z)
   else part(u,.815,z,.44,.035,.31,white)
  }
 }
 function board(x,label,w=5){
  part(x,1.79,-5.78,w,2.33,.21,ink)
  sign(label,x,1.85,-5.65,w-.16,.84)
 }
 if(lobby){
  lift(0,2.79)
  for(const s of [-1,1])part(s*.85,1.41,9.25,1.65,2.82,.16,0x456375)
  sign('주차장 · 출구',0,3,9.14,3.42,.51,'#126457',Math.PI)
  wall(-4.35,3.9,3.3,2.8)
  part(-4.35,1.24,5.37,1.81,2.48,.12,steel)
  sign('장애인 전용 화장실',-4.35,2.73,5.41,3.17,.48)
  labels.push(['장애인 화장실',-4.31,4])
  part(3.86,1.68,2.78,3.79,3.11,.23,ink)
  for(let i=0;i<6;i++){
   const k=5-i
   sign((k?k+'F':'B1')+'  '+['어학실 · 나눔부뚜막','주차장 · 화장실','행정민원팀','보건복지팀 · 동장실','다목적실 · 컴퓨터실','대강당 · 소회의실'][k],3.86,2.9-i*.49,2.91,3.56,.43,k===2?'#197663':accent)
  }
  labels.push(['층별안내',4,3.3])
  for(let j=0;j<7;j++)part(0,.013,4.26+j*.69,.47,.02,.64,0xe8b945)
  sign('민원실  2층  ↑ F',0,2.16,3.03,2.06,.38,'#187659')
 }else{
  lift(0,9.08)
  // The lift faces the hall from the entrance wall on upper floors.
  for(const i of [-1,1])part(i*.56,1.31,8.93,1.08,2.62,.13,steel)
  sign(n?n+'F   승강기':'B1   승강기',0,2.95,8.91,2.6,.43,accent,Math.PI)
  if(n===0){
   rooms([-9.5,-3.1,3.1,9.5],.64,['주민자치센터 사무실','나눔부뚜막','어학실'])
   desk(-6.3,-2.5,4);pc(-6.3,-2.5);chair(-6.3,-1.68)
   part(0,.47,-5.35,5.88,.94,1,oak,true)
   part(0,.98,-5.35,5.91,.08,1.07,white)
   part(-1.5,1.04,-5.35,1.22,.05,.73,steel)
   part(-1.5,1.28,-5.63,.07,.48,.07,steel)
   part(-1.5,1.5,-5.45,.07,.07,.42,steel)
   for(const x of [.7,1.65])part(x,1.05,-5.35,.77,.04,.7,ink)
   desk(0,-2.1,3.7,1.42)
   board(6.3,'어학실',4.35)
   for(const z of [-4.61,-2.35])classRow(6.3,z,3)
   wall(-3.2,3.37,.15,5.46)
   segment(-9.5,-7.35,6.1);segment(-5.25,-3.2,6.1)
   sign('프로그램실',-6.3,2.75,6.21,3,.51)
   labels.push(['프로그램실',-6.3,3.5])
   classRow(-6.3,2.4,3)
   for(let i=0;i<4;i++)chair(4+i*.9,5)
  }
  if(n===2){
   for(let j=0;j<4;j++){
    const x=-6+4*j
    counter(x,-1.21,['주민등록','전입신고','인감 · 제증명','통합민원'][j],navy)
    desk(x,-4.53,3.36);pc(x,-4.53)
   }
   for(const z of [2.35,4.38])for(const s of [-1,1])for(let j=0;j<4;j++)chair(s*(2.1+j*.79),z)
   part(0,.73,2,.8,1.46,.63,ink,true)
   sign('번호표',0,1.18,2.33,.72,.36)
   desk(-7,4.66,3.6,1)
   for(const x of [-8,-7,-6])part(x,.82,4.66,.4,.05,.59,white)
   labels.push(['작성대',-7,4.66],['대기석',3.3,3.35])
   part(7,1,4,1.42,2,.9,white,true)
   part(7,1.25,4.47,1,.83,.12,ink)
   sign('무인민원발급기',7,1.84,4.48,1.45,.3)
   labels.push(['발급기',7.3,4])
  }
  if(n===3){
   rooms([-9.5,-3,3,9.5],-.3,['동장실','주민자치회 사무실','보건복지팀'])
   for(const x of [-6.25,0,6.25]){
    desk(x,-3.6,3.4);pc(x,-3.6);chair(x,-2.72)
    part(x+2.41,1.12,-4.8,.88,2.24,1.47,oak,true)
   }
   counter(-3.74,3,'복지상담',teal);counter(3.74,3,'보건상담',teal)
   for(const x of [-6,-1.5,1.5,6])part(x,1.03,3.56,.13,2.06,3.36,0x98bdbb,true)
  }
  if(n>=4){
   const z=n===4?4.35:5.05
   part(0,2.16,z,4,.64,.08,ink)
   sign(n===4?'◀  다목적실     컴퓨터실  ▶':'◀  대강당     소회의실  ▶',0,2.16,z+.05,3.94,.58)
  }
  if(n===4){
   rooms([-9.5,0,9.5],4.2,['다목적실','컴퓨터실'])
   board(-4.75,'다목적실');board(4.75,'컴퓨터실')
   for(const z of [-3.8,-1.25,1.3]){
    classRow(4.75,z,4,true)
    desk(-4.75,z,5.6)
    for(let j=0;j<4;j++)chair(-6.85+j*1.4,z+.78)
   }
  }
  if(n===5){
   rooms([-9.5,3.3,9.5],4.9,['대강당','소회의실'])
   board(-3.1,'영종1동  대강당',7)
   part(-3.1,.18,-4.61,12,.36,2.54,oak,true)
   part(-7,.98,-4.11,1.23,1.24,.72,oak,true)
   part(-7,1.83,-4.11,.06,.46,.06,ink)
   for(const x of [-8.4,2.2])part(x,1.2,-5.2,.69,1.68,.65,ink)
   for(let j=0;j<5;j++)for(const s of [-1,1])for(let i=0;i<5;i++)chair(-3.1+s*(1.1+i*.84),-2.18+j*1.32)
   board(6.4,'소회의실',4)
   desk(6.4,-.71,2.21,5.47)
   for(const s of [-1,1])for(let j=0;j<4;j++)chair(6.4+s*1.72,-2.83+1.36*j,s===1?Math.PI:0)
  }
 }
 finish()
 function free(f,x,z){
  return Math.abs(x)<width/2&&z>back&&z<9.5&&!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w+.23&&Math.abs(z-v)<d+.23)
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#1e364e';c.fillRect(0,0,300,300)
  c.translate(150,150-mid*14);c.scale(14,14);c.fillStyle='#faf4e9';c.fillRect(-width/2,back,width,depth)
  c.fillStyle='#a1b2ba'
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,w*2,d*2)
  c.font='bold .76px sans-serif';c.textAlign='center'
  for(const [label,x,z] of labels){
   const w=Math.min(label.length*.8+.46,lobby?3.35:n===2?3.87:5.73)
   c.fillStyle=accent;c.fillRect(x-w/2,z-.6,w,1.2)
   c.fillStyle='white';c.fillText(label,x,z+.28,w-.19)
  }
  c.translate(h.x,h.z);c.rotate(yaw);c.beginPath();c.moveTo(.79,0);c.lineTo(-.48,.52);c.lineTo(-.48,-.52);c.fillStyle='#ff522c';c.fill();c.restore()
 }
 return {scene,free,mini,seats,title:titles[n],exitX:150,exitY:201,nearest(){},video(){}}
}
