import * as T from 'three'
import {cityNight,streetLights} from '../environment/city-lights.js'
import {fittings} from './quay-kit.js'
import {hotteok} from './hotteok.js'
import {approach,pier,entranceBlocks,shops} from './port-layout.js'

// Shopfronts, printed panels and lamps redrawn from visitor photos.
// draw(ctx,w,h) paints at 100 px per metre.
export function art(group,x,y,z,w,h,rot,draw){
 const c=document.createElement('canvas'),k=Math.min(100,1400/w);c.width=Math.round(w*k);c.height=Math.round(h*k)
 const ctx=c.getContext('2d');ctx.scale(k/100,k/100);ctx.textAlign='center';ctx.textBaseline='middle';draw(ctx,w*100,h*100)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshBasicMaterial({map})
 mat.onBeforeCompile=s=>{
  s.uniforms.night=cityNight
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=.84+night*.5;')
 }
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat);o.position.set(x,y,z);o.rotation.y=rot;group.add(o);return o
}
const fill=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
const write=(g,text,x,y,size,c,font='900',max)=>{g.fillStyle=c;g.font=font+' '+size+'px sans-serif';g.fillText(text,x,y,max)}
const ball=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r*.86,r,0,0,7);g.fill();g.fillStyle='#ffffff70';g.beginPath();g.ellipse(x-r*.3,y-r*.35,r*.16,r*.26,.5,0,7);g.fill()}
const party=['#d8392f','#2856b8','#f39a2b','#46a05a','#8a4bb0','#5bbfc9','#ef7fb0','#f4f1e6']

export function wharfFronts(group,box){
 const {add,round,finish}=fittings(group)

 // 풍선터트리기 and 서울호떡, side by side in the 은하수로 3 arcade.
 const z=9.3,face=Math.PI
 {
  const x=131.95,w=3
  art(group,x,4.02,z-.32,w,1.25,face,(g,W,H)=>{
   fill(g,W,H,'#f4d325')
   for(let i=0;i<14;i++)ball(g,(i<7?8+i%4*13:W-8-i%4*13),18+(i%3)*42,17,party[i%8])
   write(g,'풍선',W*.29,H*.52,52,'#d2403a','900',W*.25);write(g,'터트리기',W*.64,H*.52,52,'#3436a0','900',W*.41)
  })
  add(x,4.02,z-.2,w+.06,1.32,.2,0x8c8f92)
  add(x,3.24,z-.6,w+.15,.09,1.1,0x7a5648)
  add(x,2.92,z+.1,w,.62,.1,0xa8231f)
  art(group,x,2.86,z-.02,1.9,.52,face,(g,W,H)=>{fill(g,W,H,'#f4d325');write(g,'가족과 연인과 함께',W/2,H/2,24,'#7d2468','900',W*.9)})
  for(const s of [-1,1])add(x+s*(w/2-.08),1.6,z-.05,.16,3.2,.35,0xd8d8da)
  // Balloon wall, soft toys and the darts counter.
  add(x,1.9,z+.36,w-.3,1.5,.06,0x3b2a22)
  for(let r=0;r<5;r++)for(let j=0;j<12;j++)add(x-1.21+j*.22,1.42+r*.24,z+.25,.17,.2,.14,new T.Color(party[(j*5+r*3)%8]).getHex(),0,0,round)
  const toys=[0xf5a53a,0xf3ede2,0xe8719a,0x7657a6,0x6fa05c,0x5ea3d0]
  for(let r=0;r<2;r++)for(let j=0;j<8;j++){
   const u=x-1.23+j*.35,c=toys[(j*2+r)%6],y=1.08+r*.17,q=z-.02+r*.14
   add(u,y,q,.27,.27,.22,c,0,0,round);add(u,y+.19,q,.21,.2,.2,c,0,0,round)
   for(const s of [-1,1])add(u+s*.08,y+.29,q,.07,.08,.05,c,0,0,round)
  }
  for(let j=0;j<7;j++)add(x-1.11+j*.37,2.55,z-.1,.1,.1,.1,0xfff1c9,0,0,round)
  add(x,.96,z-.28,w,.07,.62,0xc6c9cc);add(x,.5,z-.25,w,.9,.5,0xd9b620)
  art(group,x,.5,z-.52,w,.86,face,(g,W,H)=>{
   fill(g,W,H,'#f4d325');for(let i=0;i<12;i++)ball(g,(i<6?14+i%3*24:W-14-i%3*24),18+(i%4)*18,13,party[(i*3)%8])
   for(const [i,ch] of [...'풍선터트리기'].entries())write(g,ch,W*.25+i*W*.1,H*.36,38,['#d2403a','#e88a2c','#1f8a5a','#8a3f9a','#3436a0','#5b5a2e'][i])
   write(g,'절대 꽝! 없음',W/2,H*.76,19,'#3a1512')
  })
 }
 hotteok(group,art,135.6,z,4.2,[130.45,137.75,1.6])

 // 독도왕새우튀김 on the side-street corner of the 7-Eleven tower.
 {
  const x=57,z=12.4,yellow=0xf0ae25,w=5.8
  art(group,x,3.95,z-.3,w,1.35,face,(g,W,H)=>{
   fill(g,W,H,'#f2ae22');write(g,'독도',W*.17,H*.47,82,'#20232a');write(g,'왕새우튀김',W*.62,H*.47,80,'#20232a','900',W*.5)
   g.strokeStyle='#d8432f';g.lineWidth=19;g.lineCap='round';g.beginPath();g.arc(W*.325,H*.5,27,2.4,6.6);g.stroke()
   g.fillStyle='#fff';g.beginPath();g.arc(W*.345,H*.3,7,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(W*.347,H*.3,3,0,7);g.fill()
   write(g,'BEER',W*.93,H*.32,22,'#fff');write(g,'영종국제도시점',W*.88,H*.86,15,'#20232a')
  })
  add(x,3.95,z-.16,w+.06,1.42,.22,0xc98c17)
  for(let j=0;j<8;j++)add(x-2.8+j*.8,4.95,z-.55,.18,.06,.14,0xd9dadb)
  for(const [c,ww] of [[x+1.55,2.6],[x-1.4,2.9]]){add(c,3.14,z-.65,ww,.08,1,0xd6a82a);add(c,3.02,z-1.12,ww,.2,.05,0xe9c65c)}
  for(const s of [-1,-.02,1])add(x+s*(w/2-.1),1.6,z,.36,3.2,.35,0x3c4048)
  // Takeaway hatch on the left as seen from the street.
  const u=x+1.52
  add(u,.55,z-.18,2.5,1.05,.4,yellow);add(u,1.1,z-.3,2.6,.07,.6,yellow);add(u,2.5,z-.12,2.6,.12,.16,yellow)
  for(const s of [-1,0,1])add(u+s*1.25,1.6,z-.12,.1,2.2,.14,yellow)
  add(u+.2,1.22,z-.25,1.5,.16,.32,0xc9752a);for(let j=0;j<14;j++)add(u-.45+j*.1,1.33,z-.25+.07*Math.sin(j*5),.12,.08,.09,j%2?0xd98a35:0xe2a04e,0,0,round)
  for(let j=0;j<6;j++)add(u-1.2+j*.48,2.66,z-.25,.12,.12,.12,0xfff3cf,0,0,round)
  art(group,u,.56,z-.39,2.4,.9,face,(g,W,H)=>{fill(g,W,H,'#f2ae22');g.fillStyle='#fff';g.beginPath();g.arc(30,90,58,3,6.6);g.fill();g.fillStyle='#3d9bd0';g.fillRect(90,72,150,18);write(g,'새우와 맥주',140,20,17,'#25201a');write(g,'이젠 새맥시대',155,45,21,'#23307a')})
  art(group,x-1.4,2.55,z-.1,2.6,.72,face,(g,W,H)=>{fill(g,W,H,'#a5481f');for(let i=0;i<34;i++){g.fillStyle=['#d98636','#c2662a','#e7a556'][i%3];g.beginPath();g.ellipse((i*53)%W,(i*29)%H,26,10,i,0,7);g.fill()}write(g,'먹고~ 힘내새우~',W/2,H*.68,30,'#fff')})
  // Artificial turf with yellow plastic tables.
  add(x,.065,z-1.3,w,.03,1.9,0x4b7a3c)
  for(const c of [x+1.9,x-1.7]){
   const v=z-1.4
   add(c,.74,v,.95,.05,.7,yellow);for(const s of [-1,1])add(c+s*.25,.4,v,.04,.74,.04,0xf0eee8,0,s*.35)
   for(const s of [-1,1]){const q=c+s*.85;add(q,.44,v,.46,.05,.46,yellow);add(q+s*.23,.72,v,.05,.55,.44,yellow)
    for(const p of [-1,1])for(const n of [-1,1])add(q+p*.18,.22,v+n*.18,.05,.44,.05,yellow)}
  }
 }

 // A front on any wall: s runs to the viewer's right, out comes off the wall.
 const wallKit=(at,turn)=>({
  part(s,y,out,w,h,d,c,g){const [x,z]=at(s,out);add(x,y,z,w,h,d,c,turn,0,g)},
  print(s,y,out,w,h,draw){const [x,z]=at(s,out);art(group,x,y,z,w,h,turn,draw)}
 })

 // 십원빵 under the mini arcade sign, at the terrace end of 은하수로 14.
 {
  const {part,print}=wallKit((s,out)=>approach.at(entranceBlocks[1][0]-out,s),approach.yaw-Math.PI/2)
  const m=23.65,w=2.6,amber=0xf0b21e
  for(let j=0;j<18;j++)part(m-.6,.07,.35+j*.1,4,.08,.09,j%2?0x5d3a2b:0x674232)
  for(let j=0;j<16;j++)for(const y of [3.22,4.28])part(21+j*.26,y,.32,.07,.07,.07,0xfff0c4,round)
  part(m,1.35,.22,w,2.5,.06,0x1b1a1c)
  for(const s of [-1,1])part(m+s*w/2,1.4,.3,.1,2.7,.22,0xe0791c)
  print(m,2.72,.36,w,.56,(g,W,H)=>{
   fill(g,W,H,'#f4bb1f')
   for(const x of [W*.27,W*.73]){g.fillStyle='#f7ead0';g.beginPath();g.arc(x,H/2,26,0,7);g.fill();g.fillStyle='#8a4a22';g.beginPath();g.arc(x,H/2,23,0,7);g.fill();write(g,'10',x+7,H/2,27,'#fff');write(g,'1966',x-13,H*.62,7,'#fff')}
  })
  // Timber counter stacked with coin breads, and the ice cream banner.
  part(m-.1,.5,.62,1.9,.95,.5,0xa8733c);part(m-.1,1,.62,2,.07,.62,0xc08a4e)
  for(let j=0;j<20;j++)part(m-.9+j%10*.17,1.09+Math.floor(j/10)*.09,.6+.07*(j%3),.16,.09,.16,j%2?0xd99a48:0xc98436,round)
  for(let j=0;j<6;j++)part(m-1+j*.4,2.2,.3,.17,.17,.17,0xffe9b0,round)
  print(m-.1,.52,.88,1.5,.62,(g,W,H)=>{fill(g,W,H,'#2470b8');write(g,'대용량 구슬아이스크림',W/2,H*.27,14,'#fff','900',W*.92);for(let i=0;i<22;i++)ball(g,20+(i*17)%(W-40),H*.62+(i%3)*6,5,party[(i*3)%8])})
  print(m-1.62,1.55,.3,.5,1.7,(g,W,H)=>{fill(g,W,H,'#f4bb1f');write(g,'GyeongJu',W/2,14,10,'#2a1a10');for(const [i,ch] of [...'십원빵'].entries())write(g,ch,W/2,50+i*46,42,'#2a1a10')})
  part(m+1.05,1.3,.62,.05,2.3,.6,0xe39a1c)
  for(const y of [.45,.72,.86])part(m+1.75,y,y<.5?1.35:1.12,1.1,.05,y<.5?.42:.04,0xe9e8e2)
  for(const s of [-.5,.5])part(m+1.75+s,.25,1.35,.05,.45,.4,0xe9e8e2)
 }

 // 타겟헌터 and its neighbours along the side street, 은하수로29번길 48.
 {
  const [edge,,near]=shops.hotel,{part,print}=wallKit((s,out)=>[edge-out,near+s],-Math.PI/2)
  part(4.9,3.85,.28,9.4,1.4,.2,0xa2a8a8)
  print(4.9,3.85,.4,9.3,1.34,(g,W,H)=>{
   fill(g,W,H,'#a4aaaa');g.fillStyle='#8f9696';for(let x=0;x<W;x+=16)g.fillRect(x,0,3,H)
   write(g,'타겟',W*.28,H*.46,92,'#f7f7f4');write(g,'헌터',W*.74,H*.46,92,'#f7f7f4')
   for(const [r,c] of [[46,'#1f2226'],[37,'#e07a25'],[27,'#1f2226'],[16,'#f0ead8'],[6,'#c43429']]){g.fillStyle=c;g.beginPath();g.arc(W*.51,H*.44,r,0,7);g.fill()}
   write(g,'24시간 무인사격장',W*.51,H*.88,17,'#1f2226')
  })
  // Dark glass front, red panels and the open doorway with prize lockers.
  part(4.9,1.55,.2,9.4,3.1,.08,0x23262a)
  for(const s of [.3,2.9,4,6.6,9.5])part(s,1.55,.28,.09,3.1,.1,0x111315)
  part(4.9,2.42,.28,9.4,.08,.1,0x111315)
  part(8.1,2.75,.26,2.6,.55,.05,0xb23320);part(5.3,1.18,.25,2.4,2.3,.05,0x5b2018)
  for(let r=0;r<5;r++)for(let j=0;j<8;j++)part(4.45+j*.22,.42+r*.34,.3,.19,.3,.04,j%3?0xd9d5cc:0x6f86a8)
  for(const s of [1.6,8.1])print(s,1.35,.3,2,.24,(g,W,H)=>{fill(g,W,H,'#d0402c');write(g,'타겟헌터',W/2,H/2,17,'#fff')})
  // Ice cream parlour panel with its dog mascot.
  part(11.1,1.75,.22,2.8,3.5,.12,0xd9478f)
  print(11.1,1.75,.3,2.7,3.4,(g,W,H)=>{
   fill(g,W,H,'#e0559c');for(let i=0;i<70;i++){g.fillStyle=party[i%8];g.fillRect((i*47)%W,(i*83)%H,5,3)}
   g.fillStyle='#fbe27a';g.beginPath();g.ellipse(W/2,40,92,26,0,0,7);g.fill();write(g,'ICE CREAM',W/2,41,27,'#c22f74')
   const shape=(c,...e)=>{g.fillStyle=c;g.beginPath();g.ellipse(...e,0,7);g.fill()}
   shape('#f5efdf',W/2,175,52,66,0);for(const s of [-1,1])shape('#ece2cc',W/2+s*60,150,17,44,s*-.5)
   shape('#4aa3d8',W/2,96,46,24,0);g.fillRect(W/2-34,104,68,16)
   for(const s of [-1,1])shape('#1d1b1b',W/2+s*18,160,5,8,0);shape('#1d1b1b',W/2,192,20,15,0)
   for(let i=0;i<5;i++){g.fillStyle=i%2?'#4aa3d8':'#f2a33a';g.fillRect(W/2-56,242+i*18,112,18)}
   shape('#fff',W/2+82,238,25,28,0);g.fillStyle='#c98b45';g.beginPath();g.moveTo(W/2+60,256);g.lineTo(W/2+104,256);g.lineTo(W/2+82,322);g.fill()
  })
  print(13.2,1.75,.3,1.3,3.4,(g,W,H)=>{
   fill(g,W,H,'#f3c41f');g.fillStyle='#17171a';g.fillRect(0,0,W/2,150);g.fillRect(0,158,W,34)
   write(g,'김',W*.25,45,48,'#fff');write(g,'밥',W*.25,105,48,'#fff');write(g,'오',W*.75,45,48,'#17171a');write(g,'뎅',W*.75,105,48,'#17171a');write(g,'하늘김밥',W/2,175,25,'#fff')
   for(const [i,t] of ['김밥','모듬김밥','꼬마김밥','오뎅','찹쌀도넛츠'].entries())write(g,t,W/2,214+i*25,17,'#2a2016')
  })
  // Pink kiosk beneath a sloping awning.
  part(15.4,1.6,.4,2.8,3.2,.6,0xe06a86);part(15.4,1.65,.74,2.3,1.2,.05,0x5c3140)
  for(let j=0;j<=4;j++)part(14.25+j*.575,1.65,.78,.05,1.25,.05,0xe88aa0)
  for(let j=0;j<8;j++)part(15.4,3.85-j*.13,.35+j*.13,3,.14,.15,0xd94f78)
  print(15.4,2.78,1.4,2.9,.34,(g,W,H)=>{fill(g,W,H,'#f3c41f');write(g,'김밥   오뎅',W/2,H/2,25,'#17171a')})
  // Punch machine arcade, then the timber-framed corner house.
  part(19.3,1.5,.2,4.6,3,.08,0x1d1a26);part(19.3,3.1,.5,4.7,.12,.8,0xe07a2c)
  print(19.3,3.8,.4,4.7,1.15,(g,W,H)=>{fill(g,W,H,'#aeb2b8');write(g,'PUNCH',W*.22,H/2,60,'#f3c41f','900',W*.36);write(g,'KILLER',W*.79,H/2,60,'#f3c41f','900',W*.36);g.fillStyle='#c0392b';g.beginPath();g.arc(W*.51,H/2,32,0,7);g.fill();write(g,'★',W*.51,H/2,38,'#f7ead0')})
  for(const s of [18.1,20.4]){part(s,.7,.75,.7,1.4,.6,0xe8641f);part(s,1.55,.6,.6,.5,.2,0x24232b);part(s,1.2,1.06,.3,.3,.3,0xc62f2a,round)}
  part(24.2,1.6,.2,4.2,3.2,.08,0x2b2019);for(const s of [-1,0,1])part(24.2+s*2,1.6,.32,.2,3.2,.2,0xb98a56)
  part(24.2,3.35,.5,4.6,.18,.9,0xb98a56)
 }
 finish()

 // 여객·차량 매표소 board on the town side of the terminal.
 const land=approach.yaw-Math.PI/2,[ta]=entranceBlocks[0]
 {
  const [x,z]=approach.at(ta-.16,-7.3)
  box(x,2.2,z,1.16,2.86,.1,0x3a3d42,land)
  const [u,v]=approach.at(ta-.23,-7.3)
  art(group,u,2.2,v,1.08,2.78,land,(g,W,H)=>{
   fill(g,W,H,'#f4f3ef')
   write(g,'여객',W/2,36,42,'#c22f2f');write(g,'차량',W/2,82,42,'#c22f2f')
   for(const [i,ch] of [...'매표소'].entries())write(g,ch,W/2,134+i*54,54,'#1f2c78')
  })
  const [p,q]=approach.at(ta-.14,-10.9)
  art(group,p,4.9,q,6.6,.95,land,(g,W,H)=>{fill(g,W,H,'#504341');write(g,'여 객 터 미 널',W/2,H/2,70,'#f4eee4','900',W*.92)})
 }

 // CCTV arm over the approach at the side street.
 {
  const at=50.5,y=7,steel=0x9aa3a4
  const arm=(r,yy,w,h,d,c)=>{const [x,z]=approach.at(at,r);box(x,yy,z,w,h,d,c,land)}
  arm(7.2,3.7,.24,7.4,.24,steel);arm(2.7,y,9,.16,.16,0xc9a13a)
  for(const r of [-1.5,.9]){arm(r,y+.35,.34,.5,.34,0xe8eae8);arm(r,y+.12,.42,.08,.5,0x3b4043)}
  const [x,z]=approach.at(at-.12,2.4)
  art(group,x,y,z,1.9,.46,land,(g,W,H)=>{fill(g,W,H,'#e9bd3c');write(g,'방범용CCTV작동중',W/2,H/2,20,'#33260f')})
 }

 // Lamps on both sides of the approach and along the pier. Each pole carries
 // a green light bar that is dim by day.
 const pole=0x5b5f60,heads=[],bars=[]
 const lamp=(frame,d,s)=>{
  const part=(r,y,l,h,w,c)=>{const [x,z]=frame.at(d,r*s);box(x,y,z,l,h,w,c,frame.yaw)}
  part(5.96,3.5,.17,7,.17,pole);part(4.9,7,.1,.12,2.2,pole);part(3.75,6.98,.34,.12,.85,0x26292b)
  const [hx,hz]=frame.at(d,3.75*s);heads.push([hx,6.88,hz])
  const [x,z]=frame.at(d,5.96*s);bars.push([x,z,frame.yaw])
 }
 for(let d=12;d<approach.length-6;d+=18)for(const s of [-1,1])lamp(approach,d,s)
 for(let d=8;d<pier.length-8;d+=20)lamp(pier,d,1)
 streetLights(group,heads)
 const glow=new T.MeshBasicMaterial({color:0x05e03a})
 glow.onBeforeCompile=s=>{
  s.uniforms.night=cityNight
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(vec3(.42,.5,.44),diffuseColor.rgb,night);')
 }
 const strips=new T.InstancedMesh(new T.BoxGeometry(.19,1.5,.19),glow,bars.length),o=new T.Object3D()
 bars.forEach(([x,z,yaw],i)=>{o.position.set(x,4.75,z);o.rotation.y=yaw;o.updateMatrix();strips.setMatrixAt(i,o.matrix)})
 group.add(strips)
}

// Printed fish mural across the pier side of 구읍뱃터 관광어시장.
export function fishMural(g,W,H){
 fill(g,W,H,'#eef2ee')
 const sea=g.createLinearGradient(0,H*.45,0,H);sea.addColorStop(0,'#a9dcec');sea.addColorStop(1,'#1d78b4')
 g.fillStyle=sea;g.fillRect(0,H*.46,W,H)
 for(let i=0;i<9;i++){
  const x=W*(.06+i*.11),y=H*(.72+.08*Math.sin(i*2.3)),s=52,c=['#e2674b','#c9d3da','#f0b04a'][i%3]
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,s,s*.42,.1*Math.sin(i),0,7);g.fill()
  g.beginPath();g.moveTo(x+s*.8,y);g.lineTo(x+s*1.4,y-22);g.lineTo(x+s*1.4,y+22);g.fill()
  g.fillStyle='#15202a';g.beginPath();g.arc(x-s*.62,y-5,4,0,7);g.fill()
 }
 for(const [i,ch] of [...'구읍뱃터'].entries())write(g,ch,W*(.08+i*.075),H*.24,82,'#2f8a57')
 for(const [i,ch] of [...'관광어시장'].entries())write(g,ch,W*(.55+i*.085),H*.24,82,['#2f8a57','#2f8a57','#2c62a8','#2c62a8','#2c62a8'][i])
 g.fillStyle='#8fa3a8';for(let x=0;x<W;x+=120)g.fillRect(x,0,3,H)
}
