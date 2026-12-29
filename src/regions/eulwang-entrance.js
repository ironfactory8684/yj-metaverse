import {beachFront,shorelineRows} from './eulwang-shore.js'
import {beachStreet} from './eulwang-street.js'
import {woodedSlope,glazing,marketSign,cladding} from './eulwang-detail.js'
import {bridgeKit,signSheet} from '../transport/bridge-kit.js'
import {paving} from '../environment/coast-detail.js'

const {sin,cos,PI,atan2,hypot}=Math
const white=0xf2f1e9,steel=0x828c92,dark=0x283238,blue=0x267dc2,glass=0x37576c,amber=0xf6b832
const junction=[-11001.4,4925.8],entry=atan2(9.9,-28.7)
export const entranceViews={
 north:[-11249,4648,-2.01,'을왕리 · 북쪽 해산물 거리',.04],
 seafood:[-11244,4771,-1.19,'을왕리 · 해변 횟집 거리',.06],
 deck:[-11254,4757,-1.79,'을왕리 · 바다 앞 주차장',.025],
 sand:[-11293,4807,2.24,'을왕리 · 백사장과 바다',-.06],
 gate:[-11006.8,4921.3,entry-.49,'을왕리 · 해수욕장 입구',.255],
 street:[-11065,4915,3.52,'을왕리 · 을왕로 상점가',.04],
 grove:[-11107,4899,3.48,'을왕리 · 송림 주차장',.055],
 coast:[-11162,4865,-2.43,'을왕리 · 바다 앞 거리',.035],
 hotel:[-11003.8,4934,entry+.61,'을왕리 · 마트 앞에서 본 동문',.36],
 stop:[-10996,4941,-.02,'을왕리 · 버스 정류장',.035]
}
export function eulwangEntrance(group,shops,pine,park,avatar){
 woodedSlope(group)
 const kit=bridgeKit(),{bar,block,rounds}=kit,sheet=signSheet(2048,4096)
 // Local u follows the street, r points to the right of approaching traffic.
 function frame(x,z,a){
  const p=(u,y,r)=>[x+u*cos(a)-r*sin(a),y,z+u*sin(a)+r*cos(a)]
  const box=(u,y,r,l,h,w,col,turn=0)=>block(p(u,y,r),[l,h,w],a+turn,col)
  const solid=(u,r,l,w)=>{
   const [x,,z]=p(u,0,r)
   shops.push({x,z,c:cos(a),s:-sin(a),w:l/2+.17,d:w/2+.17})
  }
  const text=(u,y,r,w,h,label,bg,ink='white',turn=0)=>{
   sheet.board(p(u,y,r),a+turn,w,h,label+bg+ink,[label.length<4?192:384,74],(ctx,W,H)=>{
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
    ctx.fillStyle=ink;ctx.font='900 53px sans-serif';ctx.fillText(label,W/2,H/2+1,W*.94)
   })
  }
  return {p,box,solid,text,a}
 }
 const gate=frame(...junction,entry),main=frame(...junction,1.03)
 const {p,box,solid,text}=gate
 // Tiled mast with a circular crest and two separate wave fins.
 solid(15,-7.35,1.2,1.1)
 solid(15,7.35,1.25,1.65)
 for(let i=0;i<11;i++){
  box(15,.39+i*.78,-7.35,.86,.765,.83,white)
  box(15,.78+i*.78,-7.35,.87,.015,.84,steel)
 }
 box(15,8.68,-7.35,1.05,.24,1.05,white)
 bar(p(14.88,9.32,-7.35),p(15.12,9.32,-7.35),.51,steel,rounds)
 sheet.board(p(14.86,9.32,-7.35),entry,1,1,'crest',[128,128],c=>{
  c.fillStyle='#174784';c.beginPath();c.arc(64,64,59,0,7);c.fill()
  c.fillStyle='white';c.font='bold 32px sans-serif';c.fillText('중구',64,64)
 })
 for(const k of [-1,1]){
  const wave=t=>p(14.5,t*(k<0?7.3:4.6),-7.35+k*(.63+.24*sin(t*6)))
  for(let i=0;i<28;i++)bar(wave(i/28),wave((i+1)/28),.28-.15*i/28,k<0?blue:0x55cbd4,kit.boxes)
 }
 // The silver truss continues past the lettering above the blue quarter arch.
 const crown=(r,h,u=14.51)=>p(u,9.15-.043*(r+.9)**2+h,r)
 const sail=(t,h,u=14.32)=>p(u,(8.25+h)*cos(t),.86+(6.49+h)*sin(t))
 function panel(at,start,end,n,color,key,draw){
  const edges=[]
  for(let i=0;i<=n;i++){
   const t=start+(end-start)*i/n
   edges.push([at(t,-.74,14.25),at(t,.74,14.25)])
   if(!i)continue
   const a=t-(end-start)/n
   for(const u of [14.3,15.43])kit.quad(at(a,-.74,u),at(t,-.74,u),at(t,.74,u),at(a,.74,u),color)
   for(const h of [-.74,.74])kit.quad(at(a,h,14.3),at(t,h,14.3),at(t,h,15.43),at(a,h,15.43),color)
  }
  sheet.ribbon(edges,key,[1600,224],draw)
 }
 panel(crown,-7.82,1.06,40,0xa2b4c2,'silver arch',(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#8095aa');g.addColorStop(.5,'#d5e0e5');g.addColorStop(1,'#8397a9')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#40586a'
  for(let j=0;j<14;j++)for(let i=0;i<100;i++){
   c.beginPath();c.arc(16*i+j%2*8,8+j*16,3,0,7);c.fill()
  }
  c.font='900 163px sans-serif';c.lineWidth=9;c.strokeStyle='#243443';c.fillStyle='#f4eee2'
  Array.from('을왕리해수욕장').forEach((v,i)=>{
   const x=346+i*188
   c.strokeText(v,x+5,119);c.fillText(v,x,111)
  })
 })
 for(let i=0;i<48;i++){
  const a=-7.82+i*.25,b=a+.25
  for(const h of a>1?[.78]:[-.78,.78])for(const u of [14.23,15.47])bar(crown(a,h,u),crown(b,h,u),.052,steel)
  if(i%3===0){
   bar(crown(a,.78,14.23),crown(a,.78,15.47),.043,steel)
   if(a<1)bar(crown(a,-.8),crown(a,-.99),.085,dark)
   else bar(crown(a,.78),crown(a+.44,.08),.05,steel)
  }
 }
 panel(sail,0,PI/2,56,0x61d2da,'blue arch',(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#2282a3');g.addColorStop(1,'#52bcd4')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.font='bold 84px sans-serif';c.fillStyle='#245474';c.fillText('Welcome to Eurwangni Beach East Gate',724,151,1370)
  c.fillStyle='white';c.fillText('Welcome to Eurwangni Beach East Gate',721,147,1370)
 })
 for(const h of [.22,.43,.64])for(let i=0;i<48;i++)bar(sail(i*PI/96,h,14.22),sail((i+1)*PI/96,h,14.22),.021,0xbfd1d4)
 text(15.5,9,-2.6,5.8,.93,'안녕히 가십시오','#245982','white',PI)
 // The larger road carries through traffic. Keep the crossings clear of the pylons.
 for(const s of [-1,1]){
  const d=s*12
  main.box(d,.027,0,4.4,.028,9.8,0x464950)
  main.box(d+1.64,.052,0,1.07,.019,9.8,0xa84c4a)
  for(let j=-5;j<=5;j++)main.box(d-.48,.065,j*.83,3,.013,.42,white)
  for(const k of [-1,1]){
   const r=k*6.35
   main.box(s*30,.032,r,45,.08,3.74,0x949392)
   main.box(s*30,.084,r-k*.98,45,.036,.41,0xe9b143)
   main.box(d,.1,r,3.2,.04,1.09,amber)
  }
  const post=main.p(d,0,s*6.17)
  bar(post,main.p(d,6.43,s*6.17),.19,steel)
  bar(main.p(d,5.94,s*6.17),main.p(d,5.94,-s*2.75),.161,steel)
  for(const r of [-1.96,1.98]){
   main.box(d,5.61,r,.33,.51,1.56,dark)
   for(let j=0;j<3;j++)bar(main.p(d+s*.17,5.61,r+(j-1)*.47),main.p(d+s*.22,5.61,r+(j-1)*.47),.29,j===2?0x41da84:0x172024,rounds)
  }
  main.text(d+s*.11,6.51,0,3.96,.86,'을왕리해수욕장입구','#1b548f','white',s>0?PI:0)
 }
 for(let j=-5;j<=5;j++)box(9,.06,j*.79,3.4,.02,.38,white)
 box(11.4,.047,0,.25,.018,7.86,white)
 // Shop origin lies at the centre of the glass frontage, facing inland.
 function shop(x,z,a,w,floors,name,bg,ink,style='food',depth=10){
  const {box:B,text:S,p:P,solid}=frame(x,z,a),h=4.4+(floors-1)*3.25
  solid(depth/2,0,depth,w)
  B(depth/2,h/2,0,depth,h,w,style==='brick'?0x915840:style==='cafe'?0x32363b:0xd8d5ca)
  for(const side of [-1,1]){
   cladding(sheet,P(depth/2,h/2,side*(w/2+.014)),a-side*PI/2,depth,h,style==='brick')
   B(depth*.92,h/2,side*(w/2+.08),.12,h,.12,steel)
   if(style==='brick')for(let i=1;i<floors;i++)for(let k=0;k<3;k++){
    const y=2.36+i*3.25,r=side*(w/2+.09),u=2+3*k
    B(u,y,r,1.83,1.79,.12,white)
    B(u,y,r+side*.08,1.64,1.62,.08,glass)
    B(u,y,r+side*.13,.07,1.63,.06,silver)
    B(u,y-.92,r,2,.11,.44,steel)
   }
  }
  B(depth/2,h+.13,0,depth+.33,.26,w+.25,dark)
  for(let i=0;i<floors;i++){
   const y=i?2.39+i*3.25:1.5
   glazing(sheet,P(-.138,y,0),a,w-.42,2.53,i>0,style)
   B(-.07,y,0,.12,2.56,w-.41,i?0x49647a:0x273d49)
   for(let k=0,n=Math.ceil(w/1.65);k<=n;k++)B(-.19,y,(w-.48)*(k/n-.5),.12,2.63,.092,style==='cafe'?dark:silver)
   B(-.16,y+.79,0,.12,.07,w-.4,steel)
   if(i>0)B(-.15,y+1.44,0,.48,.22,w+.24,white)
  }
  S(-.31,3.57,0,w-.12,1.37,name,bg,ink)
  B(-.16,3.58,0,.27,1.44,w,dark)
  B(-.8,2.81,0,1.61,.13,w+.15,bg)
  for(let j=-w/2+.52;j<w/2;j+=1.03){
   B(-1.59,2.69,j,.12,.25,1.02,style==='food'&&Math.round(j+w/2)%2?white:bg)
   B(-1.48,2.52,j,.1,.16,.16,0xffe29c)
  }
  for(const k of [-1,1]){
   B(-.25,1.35,k*.94,.13,2.68,.09,white)
   B(-.33,1.14,k*.21,.09,.52,.06,steel)
  }
  if(style==='food'){
   for(const k of [-1,1]){
    const r=k*w*.31
    B(-.63,.45,r,1,.83,w*.29,dark)
    B(-.63,1.07,r,.94,.47,w*.28,0x44b4c1)
    B(-.63,1.35,r,1.05,.086,w*.3,white)
    for(let j=-1;j<=1;j++)B(-1.12,1.06,r+j*.46,.04,.1,.31,j%2?0x286977:0xe2924e)
   }
  }else if(style==='mart'||style==='arcade'){
   for(let i=0;i<3;i++){
    const r=w/2-1-i*.94
    B(-.68,.96,r,.85,1.91,.88,style==='mart'?white:amber)
    B(-1.125,1.26,r,.04,.98,.72,glass)
    B(-1.14,.5,r,.05,.25,.52,dark)
    for(let j=0;j<3;j++)B(-1.16,.9+j*.31,r,.03,.055,.69,white)
   }
  }else if(style==='cafe'){
   for(const k of [-1,1]){
    B(-1.31,.83,k*w*.33,1.36,.12,2,0x744827)
    for(const u of [-1.8,-.86])B(u,.43,k*w*.33,.13,.8,1.73,dark)
   }
  }
  return {B,S,P,h,a}
 }
 const silver=0xc5cdce
 const hotel=shop(-11019.2,4911.7,entry,17,4,'을왕네컷     PHOTO STUDIO','#273447','#fff','cafe',16)
 hotel.S(-.36,13.64,0,15.7,.92,'DRAGON PALACE','#263345','#f9d891')
 for(const r of [-7.6,1.6,7.6])hotel.B(-.33,8.77,r,.38,9.4,.39,white)
 for(let j=0;j<4;j++){
  const y=1.55+j*3.25
  glazing(sheet,hotel.P(8,y,-8.62),entry+PI/2,15.56,2.51,j>0)
  hotel.B(8,y,-8.55,15.6,2.53,.12,glass)
  hotel.B(8,y+1.58,-8.6,16,.63,.2,j?0xcac5bb:dark)
  for(let k=0;k<=12;k++)hotel.B(.24+k*1.29,y,-8.65,k%4?.066:.33,2.65,.17,k%4?dark:white)
 }
 hotel.S(7.9,13.65,-8.83,11,.87,'DRAGON PALACE','#252932','#eddab0',PI/2)
 for(let k=0;k<4;k++){
  hotel.B(1.4+k*4,1.45,-8.82,1.41,1.87,.13,dark)
  hotel.S(1.4+k*4,1.45,-8.91,1.31,.64,['COFFEE','을왕네컷','PHOTO','STUDIO'][k],'#232936','#fff',PI/2)
 }
 for(const r of [-4,4])hotel.B(-.29,8.6,r,.6,10,.47,dark)
 const mart=shop(-11018.6,4943.5,1.27,15,1,' ','#fff6e3','#b3242c','mart')
 for(const [i,label] of ['낚시용품  짱마트','와! 먹거리다','을왕   대리'].entries()){
  const x=1.72+i*3.32
  marketSign(sheet,mart.P(x,3.57,-7.54),mart.a+PI/2,3.29,label,i)
  mart.B(x,2.77,-8.1,3.28,.18,1.3,i===2?dark:0xc53926)
  mart.B(x,1.35,-7.65,3.25,2.57,.27,glass)
  mart.B(x,.46,-8.05,3.1,.9,.59,i===1?0xc23926:steel)
  for(let k=0;k<3;k++){
   mart.B(x+k-1,.46,-8.36,.88,.62,.04,white)
   mart.B(x+k-1,1.54,-7.86,.038,2.28,.06,steel)
   for(let m=0;m<5;m++)mart.B(x+k-1.36+m*.18,1.1,-8,.14,.38,.16,[amber,white,0xb63524,0x17925e][(m+k)%4])
  }
 }
 for(const [i,label] of ['을왕   대리','와! 먹거리다','짱마트','낚시용품 · 장난감'].entries()){
  const r=-5.61+i*3.74
  marketSign(sheet,mart.P(-.35,3.57,r),mart.a,3.69,label,i)
  mart.B(-1,2.68,r,1.97,.16,3.7,[dark,0xa52b26,0x983932,0x227597][i])
  mart.B(-1.9,1.32,r-1.84,.07,2.64,.07,steel)
  if(i===2)continue
  mart.B(-1.36,.44,r,.69,.86,3.14,i===1?0xb22623:dark)
  for(let k=0;k<5;k++){
   mart.B(-1.72,.48,r-1.2+k*.6,.05,.57,.54,k%2?white:0xffdd87)
   for(let m=0;m<3;m++)mart.B(-1.46,1.04,r-1.4+k*.6+m*.18,.2,.38,.15,[amber,white,0xb63524,0x17925e][(m+k)%4])
  }
 }
 mart.B(.3,3.65,-8.42,.93,4.35,.36,dark)
 ;[...'마트낚시용품'].forEach((v,i)=>mart.S(.3,5.45-i*.72,-8.62,.87,.73,v,'#edec89',i<2?'#b82924':'#172549',PI/2))
 mart.B(-.18,3.65,-8.42,.26,4.35,.94,dark)
 ;[...'마트낚시용품'].forEach((v,i)=>mart.S(-.34,5.45-i*.72,-8.42,.87,.73,v,'#edec89',i<2?'#b82924':'#172549'))
 for(let j=0;j<2;j++){
  const [x,,z]=mart.P(2.2+j*5.2,0,-10.16)
  park(group,x,z,1.27,j?0x202732:0x303338)
 }
 const cafe=shop(-10979,4914,-1.81,13,2,'café   유로     수제버거','#faf1df','#61272a','cafe')
 cafe.B(-.79,2.77,0,1.9,.39,13.29,0x196048)
 shop(-10978,4930,.0,12,2,'GS25    편의점','#223653','#8edbfd','mart')
 // Two facing rows bend with Eulwang-ro. Leave the branch to 13beon-gil open.
 const rows=[
  [[-11030.1,4935.7],[-11054.2,4919.5],[null,'해물칼국수'],['낚시 · 레저','왕산민박']],
  [[-11054.2,4919.5],[-11133.5,4888.5],['조개구이','커피와 바다','을왕슈퍼','포토 스튜디오','행운의 줄낚시','이디야커피'],['해물라면','펜션','바다마트','솜사탕','노래방','모텔']],
  [[-11133.5,4888.5],[-11187.8,4844.1],['오늘 조개구이','바다 횟집','두리노래방','GS25','해물칼국수'],[]],
  [[-11187.8,4844.1],[-11222.2,4813.3],['칼국수 · 왕새우','활어회','카페'],[]],
  ...shorelineRows
 ]
 const colors=['#184974','#902f26','#204c43','#293e52','#d44b23']
 const streetSigns=signSheet(2048,2048)
 const street=beachStreet(group,kit,streetSigns,park,avatar)
 for(const [index,[[x,z],[X,Z],right,left]] of rows.entries()){
  const a=atan2(Z-z,X-x),len=hypot(X-x,Z-z),road=frame(x,z,a)
  street.surface(road,len,index)
  for(const s of [-1,1]){
   const names=s>0?right:left
   if(!names.length)continue
   const pitch=len/names.length
   for(const [i,name] of names.entries()){
    if(!name)continue // Leave room for the hotel corner.
    const style=/커피|카페/.test(name)?'cafe':/GS|마트|슈퍼/.test(name)?'mart':/줄낚시|솜사탕/.test(name)?'arcade':/모텔|민박|펜션/.test(name)?'brick':'food'
    const bg=name==='해피마트'?'#bf1929':name==='해물칼국수'?'#be3226':name==='한양 조개구이'?'#9a2419':style==='cafe'?'#202e39':style==='arcade'?'#ffcd32':style==='mart'?'#174463':colors[(i+(s>0?1:3))%5]
    const setback=street.frontage(road,i,pitch,s,name,style,index)
    const [u,,v]=road.p((i+.5)*pitch,0,s*setback)
    const inn=style==='brick'
    const {S,h}=shop(u,v,a+s*PI/2,pitch-1.3,inn||index>=4&&style==='cafe'?3:index>=4&&style==='mart'?1:style==='arcade'?1:1+i%2,name,bg,style==='arcade'?'#822b26':'#fff',style)
    if(inn)S(-.17,h+1,0,5.3,1.85,'모 텔','#791a1b')

   }
  }
 }
 beachFront(group,frame,park,kit,streetSigns,street)
 const lot=frame(-11133.5,4888.5,atan2(-44.4,-54.3))
 const [cx,,cz]=lot.p(44,0,-9)
 paving(group,cx,.024,cz,44,10,-lot.a,true)
 for(let i=0;i<=14;i++){
  const d=23+3*i
  lot.box(d,.043,-9, .095,.018,5.6,white)
  if(i<14&&i%4!==2){
   const [x,,z]=lot.p(d+1.5,0,-9)
   park(group,x,z,lot.a+PI/2,[white,dark,steel,0x6d2520,0x273951][i%5])
  }
  if(i%3===0){
   const [x,,z]=lot.p(d,0,-5)
   bar([x,.06,z],[x,.8,z],.26,0xff6317,rounds)
   lot.box(d,.55,-5,.24,.12,.24,white)
  }
 }
 for(let i=0;i<18;i++){
  const [x,,z]=lot.p(24+i*2.6,0,-16-i%3*3)
  pine(x,z,6+sin(i)*1.4)
 }
 lot.box(22,1.6,-6,.1,3.2,.1,steel)
 lot.text(21.9,3,-6,2.4,1,'P  주차장','#1257a1')
 const poles=[[-10992,4936],[-11029,4941],[-11055,4925],[-11095,4910],[-11126,4897],[-11159,4875],[-11193,4847],[-11227,4815]]
 for(const [i,[x,z]] of poles.entries()){
  bar([x,0,z],[x,11,z],.29,0x989792,rounds)
  block([x,10.6,z],[.13,.14,3],0,steel)
  if(i%2===0)for(const k of [-1,1])bar([x,8,z+k*.52],[x,9,z+k*.52],.69,steel,rounds)
  if(!i)continue
  const [X,Z]=poles[i-1]
  for(const r of [-1,0,1,1.3]){
   const wire=t=>[X+(x-X)*t,(r>1?7.5:10.7)-3*t*(1-t),Z+(z-Z)*t+r]
   for(let j=0;j<6;j++)bar(wire(j/6),wire((j+1)/6),.039,dark)
  }
 }
 const chapel=frame(-10978,4883,-1.9)
 chapel.solid(0,0,12,10)
 chapel.box(0,5,0,12,10,10,0x884336)
 chapel.box(-4,8,3,4,16,4,0x904732)
 for(let i=-3;i<=3;i++)chapel.box(-6.04,6,i,.11,6-i*i*.3,.6,glass)
 chapel.box(-4,17,3,.16,3,.16,white)
 chapel.box(-4,17.5,3,.16,.16,1.8,white)
 kit.finish(group,true)
 sheet.finish(group)
 streetSigns.finish(group)
 return street.animate
}
