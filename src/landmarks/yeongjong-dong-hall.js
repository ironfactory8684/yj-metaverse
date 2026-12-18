import {civicRoom} from './civic-room.js'

// 영종구 영종동 주민자치센터 주요시설정보 (rooms and equipment)
// https://www.yeongjong.go.kr/dong/community_center/greetings.do
// Room order and circulation are illustrative, not a surveyed plan.
const floors=[
 null,
 ['통합민원 · 복지민원'],
 ['주민자치실 A','주민자치실 B','다목적실','컴퓨터실'],
 ['대강당','헬스장','탈의 · 샤워실','어학실']
]
const white=0xf6f5ed,oak=0xc49363,steel=0x8896a1,ink=0x253449,navy=0x29587d,teal=0x287972
export function yeongjongDongHall(n){
 const accent=['','#185d80','#226a62','#425480'][n]
 const {scene,blocks,seats,labels,part,sign,wall,chair,desk,pc,round,finish}=civicRoom(accent)
 function board(x,label){
  part(x,1.83,-9.2,5.4,1.99,.16,ink)
  sign(label,x,1.83,-9.1,5.25,1.03)
 }
 function classroom(x,computers){
  board(x,computers?'컴퓨터실':'어학실')
  desk(x,-7.5,1.7);chair(x,-6.78)
  if(computers)pc(x,-7.5)
  for(const dx of [-2.7,-.9,.9,2.7])for(const z of [-4.9,-1.9,1.1]){
   desk(x+dx,z,1.39);chair(x+dx,z+.74)
   if(computers)pc(x+dx,z)
   else{
    part(x+dx,.84,z,.53,.09,.37,0x405165)
    for(const i of [-1,1])part(x+dx+i*.24,.96,z,.11,.21,.18,ink)
   }
  }
 }
 part(-4,-.06,0,46,.12,19,n===3?0xd8b892:0xeae7df)
 part(-4,3.7,0,46,.2,19,white)
 for(const x of [-27,19])wall(x,0,.2,19)
 for(const z of [-9.5,9.5]){
  wall(-4,z,46,.2)
  for(let x=-25;x<19;x+=3){
   if(z>0&&Math.abs(x)<3)continue
   const v=z>0?9.36:-9.36
   part(x,1.88,v,2.53,1.77,.07,0x95b4c6)
   part(x,1.88,v,.07,1.8,.12,steel)
   for(let k=0;k<5;k++)part(x,2.79-k*.084,v,2.61,.06,.17,white)
  }
 }
 for(let x=-26;x<19;x+=2)part(x,.003,0,.014,.005,19,0xbcb7ab)
 for(let z=-9;z<10;z+=2)part(-4,.003,z,46,.005,.014,0xbcb7ab)
 for(let x=-25;x<19;x+=4)for(let z=-7;z<=8;z+=3.5){
  part(x,3.52,z,2,.12,.61,steel)
  part(x,3.45,z,1.94,.04,.55,0xffffff)
 }
 if(n===1){
  for(const x of [-.86,.86])part(x,1.45,9.27,1.68,2.9,.14,0x557c94)
  sign('출구   EXIT',0,3.03,9.13,3.44,.43,'#156751',Math.PI)
  for(const [x,label,bg] of [[-6,'통합민원',navy],[8,'복지민원',teal]]){
   labels.push([label,x,-3])
   part(x,.44,-2,11.82,.88,1,oak,true)
   part(x,.93,-2,12,.1,1.14,white)
   part(x,.27,-1.48,11.82,.23,.05,bg)
   for(let j=0;j<4;j++){
    const u=x-4.5+3*j
    pc(u-.73,-2,.99);chair(u,-.8,-Math.PI/2,bg)
    part(u+1.44,1.35,-2,.06,.74,.95,0xa6bdc7)
    part(u,3.1,-2,.04,.96,.04,steel)
    sign((j+1+(x>0?4:0))+'  '+label,u,2.44,-2,2.89,.59,x>0?'#187369':accent)
    desk(u,-6.5,2.6);pc(u,-6.5)
   }
   for(const z of [2.4,4.5])for(let i=0;i<6;i++)chair(x+(i-2.5)*.79,z,-Math.PI/2,bg)
   labels.push(['대기석',x,3.4])
  }
  part(0,.66,2.1,.85,1.32,.64,white,true)
  part(0,1.26,2.1,.95,.7,.67,ink)
  sign('번호표',0,1.28,2.45,.82,.4)
  part(0,.8,2.43,.48,.08,.05,ink)
  part(0,.76,2.5,.17,.08,.16,white)
  labels.push(['번호표',0,1.6])
  for(const x of [-16,-22]){
   desk(x,2.6,4,1.06)
   for(let i=-2;i<=2;i++)part(x+i*.72,.82,2.6,.42,.04,.62,white)
   sign('민원서식 작성대',x,2.41,2.6,3.55,.48)
  }
  labels.push(['작성대',-19,2.6])
  for(const x of [-24,-19]){
   wall(x-2.45,-5,.16,8.85);desk(x,-4.6,2.6);chair(x,-3.7)
   sign('상담실',x,2.59,-.58,3.14,.51)
  }
  labels.push(['상담실',-21,-5])
  part(16,1.02,0,1.58,2.04,1,white,true)
  part(16,1.25,.52,1.22,.91,.09,ink)
  part(16,1.25,.58,1,.68,.06,0x629ab9)
  sign('무인민원발급기',16,1.89,.51,1.56,.31)
  labels.push(['발급기',16,0])
 }else{
  const ends=n===2?[-27,-16,-6,5,19]:[-27,-10,4,10,19]
  for(let i=0;i<4;i++){
   const a=ends[i],b=ends[i+1],x=n===3&&i===1?0:(a+b)/2,label=floors[n][i]
   if(i)wall(a,-2.25,.16,14.5)
   for(const s of [-1,1]){
    const w=(s<0?x-a:b-x)-1.26
    wall(x+s*(1.26+w/2),5,w,.16)
    part(x+s*(1.26+w/2),1.64,5,w-.24,1.14,.2,0xabc4cb)
    part(x+s*1.25,1.44,5,.11,2.88,.26,oak)
   }
   part(x,3.15,5,2.6,.9,.21,oak)
   sign(label,x,3,5.14,2.91,.53)
   labels.push([label,(a+b)/2,-2])
  }
  part(0,2.42,5.18,4.28,.41,.08,ink)
  sign(n===2?'◀ 주민자치실     컴퓨터실 ▶':'◀ 대강당    샤워실 · 어학실 ▶',0,2.42,5.24,4.26,.4)
  if(n===2){
   for(const x of [-24,-19]){
    desk(x,-6,2.8);chair(x,-5.2)
    part(x,1.1,-8.8,2.08,2.2,.75,oak,true)
   }
   desk(-21.5,0,3,1)
   for(let i=0;i<7;i++)chair(-21.5+Math.cos(i*.9)*3,Math.sin(i*.9)*2,i*.9+Math.PI,teal)
   for(const x of [-13.35,-8.65])for(const z of [-5.5,1]){
    desk(x,z,1.68,1.68,round)
    for(let j=0;j<4;j++){
     const a=j*Math.PI/2
     chair(x+1.24*Math.cos(a),z+1.24*Math.sin(a),a+Math.PI,teal)
    }
   }
   for(let i=0;i<3;i++){
    const x=-14+i*3
    part(x,1,-8.98,2.5,2,.68,oak,true)
    for(let j=0;j<4;j++)part(x,.35+j*.45,-8.61,2.32,.31,.09,j%2?teal:navy)
   }
   board(-.5,'다목적실');desk(-.5,-7,2)
   for(let j=0;j<4;j++){
    desk(-.5,-4.8+j*2.18,5.8)
    for(let k=0;k<(j===3?3:4);k++)chair(-2.6+k*1.4,-4+j*2.18)
   }
   classroom(12,true)
  }else{
   board(-18.5,'영종동  대강당')
   part(-18.5,.16,-8,16,.32,2.6,oak,true)
   for(const x of [-25,-12])part(x,1.14,-8,.83,1.62,.82,ink,true)
   part(-22,.92,-7.7,1.18,1.2,.78,oak,true)
   part(-22,1.77,-7.7,.05,.52,.05,ink)
   for(let j=0;j<10;j++)for(let k=0;k<5;k++){
    const x=-24.5+k*3,z=-6+j*1.04
    desk(x,z,1.77,.42)
    for(const s of [-1,1])chair(x+s*.43,z+.55)
   }
   for(let i=0;i<24;i++){
    const x=-8.5+i%6*2.18,z=-7+Math.floor(i/6)*3.03
    part(x,.16,z,1.12,.32,1.81,ink,true)
    part(x,.34,z,.91,.06,1.57,steel)
    for(const s of [-1,1])part(x+s*.48,.83,z-.67,.07,1.16,.09,ink)
    part(x,1.39,z-.67,1.13,.1,.12,ink)
    if(i<12)part(x,1.53,z-.67,.59,.35,.12,teal)
    else part(x,.69,z,.41,.59,.41,navy)
   }
   wall(7,-2.73,.14,13.54)
   for(const x of [5.5,8.5]){
    sign(x<7?'남':'여',x,2.48,3.89,1,.47)
    for(let j=0;j<3;j++){
     const z=-8+j*2.55
     part(x-.99,1.18,z,.08,2.33,.08,steel)
     part(x-.82,2.35,z,.48,.1,.41,steel)
     part(x,1,z+1,1.8,2,.09,0xa4c2ce,true)
    }
    part(x-.84,1,1,.55,2,3,oak,true)
   }
   classroom(14.5,false)
  }
 }
 finish()
 function free(f,x,z){
  return x> -27&&x<19&&Math.abs(z)<9.5&&!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w+.23&&Math.abs(z-v)<d+.23)
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#1e364e';c.fillRect(0,0,300,300)
  c.translate(174,150);c.scale(6,6);c.fillStyle='#faf4e9';c.fillRect(-27,-9.5,46,19)
  c.fillStyle='#a1b2ba'
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,w*2,d*2)
  c.font='bold 1.64px sans-serif';c.textAlign='center'
  for(const [label,x,z] of labels){
   c.fillStyle=accent;c.fillRect(x-3.62,z-1.2,7.24,2.4)
   c.fillStyle='white';c.fillText(label,x,z+.58,6.98)
  }
  c.translate(h.x,h.z);c.rotate(yaw);c.beginPath();c.moveTo(1.8,0);c.lineTo(-1.1,1.12);c.lineTo(-1.1,-1.12);c.fillStyle='#ff522c';c.fill();c.restore()
 }
 return {scene,free,mini,seats,title:floors[n].join(' · '),exitX:174,exitY:213,nearest(){},video(){}}
}
