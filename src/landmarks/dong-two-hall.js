import {civicRoom} from './civic-room.js'

// 영종2동 주민자치센터소개 (2026-05-26), 영종구 교육포털 강좌 813, 839, 654, 796.
// https://www.incheontimes.co.kr/news/view.php?bIdx=22784
// Room positions, equipment and furniture are illustrative.
const titles=['지하주차장 · 24면','민원실 · 복지상담','별빛그림도서관 · 예비군 동대','주민자치센터 사무실 · 방음실','컴퓨터실 · 어학실 · 프로그램실','대강당']
const white=0xf5f3eb,ink=0x263846,steel=0x85939a,oak=0xc89968,blue=0x28557d,teal=0x247570
export function dongTwoHall(n){
 const accent=['#335c61','#235985','#285f66','#69538a','#216b68','#6d4934'][n]
 const {scene,blocks,seats,labels,part,sign,wall,chair,desk,pc,round,finish}=civicRoom(accent)
 const half=n?11:16,back=n?-10.5:-13.5,depth=9.5-back,mid=(9.5+back)/2
 part(0,-.06,mid,half*2,.12,depth,n===0?0x838889:n===2||n===5?0xe1be93:0xe7e4de)
 part(0,3.73,mid,half*2,.26,depth,white)
 for(const s of [-1,1])wall(s*half,mid,.18,depth)
 for(const z of [back,9.5])wall(0,z,half*2,.18)
 for(let x=2-half;x<half;x+=4)for(let z=back+2;z<9;z+=3.8){
  part(x,3.52,z,2.33,.09,.62,steel)
  part(x,3.45,z,2.24,.05,.55,0xffffff)
 }
 if(n){
  for(let x=-10;x<11;x+=2)part(x,.003,mid,.014,.005,depth,0xbeb8ad)
  for(let z=-10;z<10;z+=2)part(0,.003,z,22,.005,.014,0xbeb8ad)
  for(const x of [-8.7,-5.4,5.4,8.7]){
   part(x,1.89,9.32,3.19,2.41,.12,0x90b5c9)
   for(const dx of [-1,0,1])part(x+dx,1.9,9.21,.074,2.4,.1,steel)
   for(let j=0;j<4;j++)part(x,3.08-j*.09,9.17,3.24,.055,.15,white)
  }
 }
 const liftX=n===1?8.84:0,liftZ=n===1?-.2:9.21,dir=n===1?1:-1
 part(liftX,1.39,liftZ,2.74,2.78,.22,ink,true)
 for(const s of [-1,1])part(liftX+s*.58,1.32,liftZ+dir*.13,1.12,2.64,.14,steel)
 sign((n?n+'F':'B1')+'  승강기',liftX,2.91,liftZ+dir*.2,2.64,.43,accent,dir===1?0:Math.PI)
 labels.push(['승강기',liftX,liftZ+dir*.5])
 function hanging(text,x,z,w,bg=accent){
  for(const i of [-1,1])part(x+i*w*.39,3.13,z,.029,.94,.029,steel)
  part(x,2.43,z,w,.61,.075,ink)
  sign(text,x,2.43,z+.05,w-.03,.58,bg)
 }
 function rooms(edges,names){
  for(let i=0;i<names.length;i++){
   const a=edges[i],b=edges[i+1],x=(a+b)/2,w=(b-a)/2-1.18
   if(i)wall(a,-3.5,.16,14)
   for(const s of [-1,1]){
    const u=x+s*(1.18+w/2)
    wall(u,3.5,w,.16)
    part(u,1.6,3.5,w-.26,1.17,.21,0xacc5cb)
    part(x+s*1.18,1.37,3.5,.11,2.74,.26,oak)
   }
   part(x,3.12,3.5,2.36,.96,.17,oak)
   sign(names[i],x,2.94,3.64,3.73,.54)
   labels.push([names[i],x,1.35])
  }
 }
 function board(x,name,w){
  part(x,1.79,-10.24,w,2.26,.17,ink)
  sign(name,x,1.88,-10.12,w-.15,.84)
 }
 if(n===0){
  for(const s of [-1,1]){
   const z=s===1?6.75:-10.76
   for(let i=0;i<=12;i++)part(-15+i*2.5,.017,z,.08,.028,5,white)
   for(let i=0;i<12;i++){
    const x=-13.75+i*2.5
    part(x,.096,z+s*1.75,1.66,.18,.21,ink,true)
    if(i===5||i===6||i%3===0)continue
    const color=[white,blue,0x576570,0x935052][i%4]
    part(x,.53,z,1.84,.86,4.24,color,true)
    part(x,1.19,z,1.67,.54,2.54,ink)
    part(x,1.49,z,1.7,.11,2.58,color)
    for(const j of [-1,1]){
     part(x+j*.64,.66,z-s*2.14,.39,.19,.06,white)
     for(const k of [-1,1])part(x+j*.89,.31,z+k*1.39,.17,.56,.63,ink)
    }
   }
   for(const x of [-12.5,-5,5,12.5]){
    part(x,1.8,z-s*2.26,.5,3.6,.5,steel,true)
    for(const y of [.46,.9])part(x,y,z-s*2.26,.55,.22,.55,0xf5bf47)
   }
   labels.push(['주차구역',8,z])
  }
  hanging('B1   지하주차장    ·    24면',0,.8,6)
  for(let j=-3;j<=3;j++)part(j*4,.018,-2,2,.027,.16,white)
 }else if(n===1){
  for(const s of [-1,1])part(s*.91,1.44,9.28,1.79,2.88,.14,0x53788b)
  sign('출구    EXIT',0,3,9.17,3.53,.46,'#156855',Math.PI)
  for(const [i,text] of ['주민등록','전입신고','인감 · 제증명','복지상담'].entries()){
   const x=-7.8+i*4.05
   part(x,.44,-2.45,4.02,.88,1,oak,true)
   part(x,.94,-2.45,4.05,.12,1.15,white)
   part(x,.26,-1.94,4,.17,.04,i===3?teal:blue)
   pc(x-.76,-2.45,1);chair(x,-1.23)
   hanging((i+1)+'   '+text,x,-2.45,3.72,i===3?'#176956':accent)
   desk(x,-7.2,3.4);pc(x,-7.2)
   labels.push([text,x,-3.3])
  }
  for(const x of [2.29,6.34])part(x,1,-2.23,.12,2,4.45,0xa5c3c7,true)
  for(const z of [2.36,4.61])for(const s of [-1,1])for(let j=0;j<4;j++)chair(s*(2+j*.82),z,-Math.PI/2,s>0?teal:blue)
  part(0,.73,2.13,.87,1.46,.65,ink,true)
  sign('번호표',0,1.19,2.47,.78,.43)
  desk(-8.09,3.49,3.83,1.24)
  for(let i=-2;i<=2;i++)part(-8.09+i*.67,.82,3.49,.42,.04,.55,white)
  hanging('민원서식 작성대',-8.09,3.49,3.64)
  part(8.56,1,4.5,1.65,2,.94,white,true)
  part(8.56,1.22,5,1.26,.86,.09,ink)
  part(8.56,1.22,5.06,1.12,.72,.04,0x689dc1)
  sign('무인민원발급기',8.56,1.83,5.01,1.57,.33)
  labels.push(['발급기',8.56,4.5],['작성대',-8,3.5],['대기석',0,4.5])
 }else if(n===2){
  rooms([-11,4.5,11],['별빛그림도서관','예비군 동대'])
  hanging('◀ 별빛그림도서관    예비군 동대 ▶',0,4.25,4.81)
  board(-3.2,'별빛그림도서관',6.6)
  const colors=[0xc36148,0x349896,0xe3af48,0x536597,0x91a644]
  for(const x of [-7.5,-2.89,1.7])for(const z of [-8.37,-5.27]){
   part(x,.78,z,3.53,1.56,.51,oak,true)
   for(let i=0;i<3;i++)for(let j=0;j<16;j++){
    part(x-1.57+j*.21,.29+i*.49,z+.23,.184,.34+.036*(j%3),.23,colors[(j+i)%5])
   }
  }
  for(const x of [-7.36,1.03]){
   desk(x,-.92,1.95,1.95,round)
   for(let j=0;j<4;j++){
    const a=j*Math.PI/2
    chair(x+Math.cos(a)*1.43,-.92+Math.sin(a)*1.43,a+Math.PI,j%2?teal:0xd49438)
   }
  }
  for(const z of [-6.9,-2.3]){desk(7.75,z,3.54);pc(7.75,z);chair(7.75,z+.83)}
 }else if(n===3){
  rooms([-11,-2,11],['주민자치센터 사무실','방음실'])
  hanging('◀ 주민자치센터 사무실     방음실 ▶',0,4.25,4.81)
  for(const z of [-7,-2])for(const x of [-8.55,-4.63]){
   desk(x,z,2.87);pc(x,z);chair(x,z+.81)
  }
  for(let j=0;j<12;j++)part(-1.25+j,1.81,-10.32,.88,3.31,.14,j%2?0x867a8c:0xa39aaa)
  board(4.5,'방음실',5.15)
  for(const x of [-.81,9.76])part(x,1,-9.16,1.06,2,1,ink,true)
  for(const z of [-6,-3,0])for(const x of [1.4,4.5,7.6]){
   desk(x,z,2.24);chair(x,z+.82)
  }
 }else if(n===4){
  rooms([-11,-3.6,3.6,11],['컴퓨터실','어학실','프로그램실'])
  for(const x of [-7.3,0,7.3]){
   board(x,x<0?'컴퓨터실':x?'프로그램실':'어학실',4.9)
   for(const z of [-7.8,-4.9,-2,.9])for(const i of [-1,0,1]){
    const u=x+1.75*i
    desk(u,z,1.45);chair(u,z+.78)
    if(x<0)pc(u,z)
    else if(x===0){
     part(u,.86,z,.49,.1,.33,ink)
     for(const s of [-1,1])part(u+s*.24,.97,z,.09,.18,.16,teal)
    }else part(u,.821,z,.51,.04,.41,white)
   }
  }
 }else{
  part(0,.22,-8.25,19.4,.44,4.42,oak,true)
  for(let i=-25;i<=25;i++)part(i*.39,1.81,-10.3,.34,3.55,.15,0x925c3e)
  board(0,'영종2동 행정복지센터   ·   대강당',10.63)
  for(const x of [-8.7,8.7])part(x,1.46,-9.18,1.01,2.04,.87,ink)
  part(-5,.99,-7.27,1.32,1.12,.93,oak)
  part(-5,1.8,-7.27,.05,.51,.05,ink)
  for(const s of [-1,1])for(let j=0;j<7;j++)for(let k=0;k<8;k++)
   chair(s*(1.62+k*.98),-4.3+j*1.65,-Math.PI/2,0x793d45)
  labels.push(['무대',0,-8],['대강당',0,1])
 }
 finish()
 function free(f,x,z){
  return Math.abs(x)<half&&z>back&&z<9.5&&!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w+.23&&Math.abs(z-v)<d+.23)
 }
 const scale=132/half
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#1d3448';c.fillRect(0,0,300,300)
  c.translate(150,150-mid*scale);c.scale(scale,scale);c.fillStyle='#faf3e6';c.fillRect(-half,back,half*2,depth)
  c.fillStyle='#9eafb7'
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,w*2,d*2)
  c.font='bold .92px sans-serif';c.textAlign='center'
  for(const [label,x,z] of labels){
   const w=Math.min(n===1?3.9:6.3,label.length*.95+.58)
   c.fillStyle=accent;c.fillRect(x-w/2,z-.71,w,1.42)
   c.fillStyle='white';c.fillText(label,x,z+.34,w-.21)
  }
  c.translate(h.x,h.z);c.rotate(yaw);c.beginPath();c.moveTo(.88,0);c.lineTo(-.52,.55);c.lineTo(-.52,-.55);c.fillStyle='#ff522c';c.fill();c.restore()
 }
 return {scene,free,mini,seats,title:titles[n],exitX:150,exitY:274,nearest(){},video(){}}
}
