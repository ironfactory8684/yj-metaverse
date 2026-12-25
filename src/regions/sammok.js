import {floatingParts,gangway} from '../ocean/floating.js'
// Naver street view, March 2026 at the gate, November 2017 on the slipway.
// Keep the road centreline clear all the way to the end of the mapped pier.
export const sammokViews=[null,
 [-4174,2,-1039,2.22,.137,'삼목항 매표소'],
 [-4186,1.9,-1039,-1.83,.04,'신도 · 장봉도 선착장'],
 [-4196,2.5,-1110,-1.57,.08,'차도선'],
 [-4088,78,-966,-2.35,-.49,'삼목항 전경']]
export function sammok(put,sign,shops,round,cone,ferry,cube){
 const white=0xfaf7ec,blue=0x164779,glass=0x284457,orange=0xed6328,yellow=0xf5bd38
 const steel=0x888e90,dark=0x292d32,sky=0x70b5dc
 const a=.69,c=Math.cos(a),s=Math.sin(a)
 // u runs down the front wall, v points out towards the road.
 const X=(u,v)=>-4186+c*u+s*v,Z=(u,v)=>-1023+s*u-c*v
 function wall(u,y,v,w,h,d,color,angle=0,g,roll){
  put(X(u,v),y,Z(u,v),w,h,d,color,a+angle,g,roll)
 }
 function label(u,y,v,w,h,text,ink,bg='transparent'){
  sign(X(u,v),y,Z(u,v),w,h,Math.PI-a,text,bg,ink)
 }
 shops.push({x:X(0,-5),z:Z(0,-5),w:10.25,d:5.25,c,s:-s})
 wall(0,4,-5,20,8,10,0xd8dbe1)
 wall(0,8,-5,20.4,.23,10.4,0x856442)
 for(let i=0;i<37;i++){
  wall(0,.2+i*.21,.015,20,.038,.055,0x979da8)
  for(const u of [-10,10])wall(u,.2+i*.21,-5,.055,.038,10,0x979da8)
 }
 for(const u of [-10,-5,0,5,10])wall(u,4,.065,.09,7.9,.13,white)
 for(const u of [-8,-4,0,4,8]){
  wall(u,4.91,.09,2.18,1.62,.19,white)
  for(const side of [-1,1])wall(u+.51*side,4.91,.2,.94,1.39,.07,side===1?glass:0x526577)
  wall(u,4.1,.2,2.27,.09,.32,steel)
 }
 for(const u of [-10,10])for(const v of [-3,-7]){
  wall(u,4.9,v,.16,1.6,2.4,white)
  for(const j of [-.56,.56])wall(u*1.01,4.9,v+j,.07,1.4,1,glass)
 }
 const title='신도·장봉도 매표소'
 for(const [i,ch] of [...title].entries()){
  const u=7.42-i*1.65
  label(u+.04,6.91,.16,1.58,1.52,ch,'#383644')
  label(u,6.98,.23,1.58,1.52,ch,'#202855')
 }
 label(-6,5.99,.18,4.4,.56,'세 종 해 운 (주)','#86392f')
 wall(5,3.68,.22,8,.68,.38,0x17181c)
 wall(5,1.76,.12,8.6,2.23,.22,white)
 for(let i=0;i<6;i++){
  const u=1.5+i*1.4
  wall(u,1.99,.25,1.32,1.56,.08,glass)
  wall(u,.92,.25,1.32,.39,.08,dark)
  if(i%2)wall(u,1.76,.31,.55,.77,.04,0xcadbe3)
 }
 wall(-3,1.47,.15,5,2.94,.24,white)
 for(let i=0;i<4;i++){
  const u=-4.8+1.2*i
  wall(u,1.36,.3,1.1,2.55,.08,glass)
  wall(u,1.08,.37,1.1,.16,.07,white)
  wall(u,1.32,.43,.05,.65,.08,steel)
 }
 wall(-3,3.18,.86,6,.19,2,white)
 label(-3,2.87,.34,4.5,.52,'출 입 구','#25397a','#ece9df')
 label(-7,2,.18,2.3,.63,'운항 안내','#ffffff','#215287')
 wall(-7,1.22,.13,2.3,1,.09,white)
 for(let i=0;i<5;i++)wall(-7,.88+.16*i,.2,2,.03,.04,steel)
 // Covered pedestrian queue and striped pipe rail.
 for(let i=0;i<7;i++){
  const u=-11.5-i*3
  wall(u,2.68,-1.6,3.04,.14,3.6,i<4?0x41464c:0x865c4e)
  for(const v of [-3,0])wall(u+1.45,1.34,v,.12,2.68,.12,yellow)
  wall(u,.47,-2.55,2.9,.22,.55,0x805938)
 }
 for(let i=0;i<39;i++){
  const u=8-i
  if(u<0&&u> -6)continue
  wall(u,.98,1.35,1,.1,.1,i%2?dark:yellow)
  if(i%2===0)wall(u,.48,1.35,.11,.96,.11,dark)
 }
 for(let i=0;i<5;i++){
  wall(10+i*1.6,.35,1,.23,.71,.23,orange,0,cone)
  wall(10+i*1.6,.34,1,.26,.12,.26,white)
 }
 // Gate, floodlights and blue fence along the east edge.
 for(const [x,z] of [[-4204,-1056],[-4181,-1039],[-4203,-1103]]){
  put(x,5,z,.22,10,.22,steel)
  put(x,10,z,4,.13,.18,steel)
  for(let j=-2;j<=2;j++){
   put(x+j*.83,10.38,z,.64,.56,.5,dark)
   put(x+j*.83,10.38,z+.26,.54,.46,.04,white)
  }
 }
 for(let i=0;i<34;i++){
  put(-4180+i,1,-1044,.06,2,.06,sky)
  put(-4180+i,1.8,-1044,1,.09,.1,sky)
  put(-4180+i,.35,-1044,1,.08,.1,white)
  put(-4180+i,.42,-1042,1.35,1,1.4,0x656340,0,round)
 }
 for(let i=0;i<25;i++)wall(-8,1.13,1.6+i*.18,.07,2.26,.06,sky)
 for(const h of [.22,2])wall(-8,h,3.8,.1,.12,4.6,sky)
 for(const x of [-4166,-4156]){
  put(x,2.8,-1033,6,.18,4,0x4a4039)
  for(const dx of [-2.7,2.7])for(const dz of [-1.6,1.6])put(x+dx,1.4,-1033+dz,.15,2.8,.15,dark)
  put(x,.52,-1033,4,.18,.7,0x975e37)
  put(x,.88,-1033.35,4,.65,.13,0x975e37)
 }
 // Paved forecourt and marked parking bays south of the approach.
 wall(-9,-.13,1,42,.23,10,0xaaa79e)
 put(-4134,-.14,-1032,90,.26,24,0xa9a69c)
 put(-4134,-.145,-1005,92,.27,20,0x908f88)
 put(-4129,-.15,-947,94,.28,98,0x858585)
 for(let row=0;row<5;row++){
  const z=-976+row*16
  for(let col=0;col<=22;col++){
   const x=-4164+col*3
   put(x,.014,z,.09,.025,5.6,white)
   put(x,.014,z+2.8,3,.025,.1,white)
   if(col===22||(col*7+row*13)%11>4)continue
   const color=[white,0x40444a,0x95999f,blue,white][(col+row)%5]
   put(x+1.5,.62,z,1.88,.86,4.48,color)
   put(x+1.5,1.19,z,1.75,.62,2.88,glass)
   put(x+1.5,1.53,z,1.74,.12,2.7,color)
   for(const side of [-1,1])for(const end of [-1,1])
    put(x+1.5+side*.87,.31,z+end*1.43,.26,.62,.67,dark)
  }
 }
 // Concrete slipway and tide line
 for(let i=0;i<16;i++){
  put(-4196,-.48,-1062.5-i*4.85,16.1,1.08,4.82,[0xbcb7aa,0xb2afa6,0xbbb6ae][i%3])
 }
 put(-4196,.08,-1099,.14,.035,77,yellow)
 for(const x of [-4201,-4191])put(x,.074,-1099,.06,.02,77,steel)
 for(let i=0;i<68;i++){
  const x=-4206-i*1.65,z=-1060-11*Math.sin(i*.053)
  put(x,-1.48,z-7,2,1.3,20+6*Math.cos(i*.24),0x978067)
  put(x,-.46,z-1-i%4+2*Math.sin(i*1.9),1.6+i%4*.19,.74+i%3*.39,1.52+i%5*.22,[0x797064,0x57514a,0x605e58][i%3],i,round)
 }
 for(let i=0;i<38;i++){
  put(-4700+i*30,-9,-1780+32*Math.sin(i),170,41+24*Math.cos(i*.38)+7*Math.sin(i*2),125,0x506450,0,round)
 }
 const ship=floatingParts(ferry,cube)
 const boat=(x,y,z,...args)=>ship.put(x-4210,y,z-1138,...args)
 // Open vehicle deck, loading ramp and raised wheelhouse
 boat(14,-1.2,-32,20,3,56,blue)
 boat(14,.32,-32,19,.12,56,0x48877d)
 gangway(ferry,-4196,.04,-1136,-4196,.3,-1142,16,0x627178)
 for(let x=7;x<=21;x+=3.5)boat(x,.4,-31,.13,.05,52,yellow)
 for(const x of [5,23]){
  boat(x,1.6,-32,2,2.8,56,white)
  boat(x,3,-32,2,.25,56,orange)
  boat(x,4,-36,2,4,17,white)
  for(let z=-56;z<-6;z+=4)boat(x,3.6,z,.1,1.2,.1,white)
  boat(x,4.2,-32,.1,.1,54,white)
  boat(x,7,-42,2,5,3,orange)
  boat(x,9.5,-42,2,.6,3,glass)
 }
 boat(14,7,-35,19,3,14,white)
 boat(14,9.6,-32,15,2.5,7,white)
 for(let i=-3;i<=3;i++)boat(14+i*2,9.8,-28.45,1.8,1.4,.15,glass)
 boat(14,11,-32,16,.4,8,blue)
 boat(14,13,-32,.25,4,.25,white)
 boat(14,14,-32,4,.25,.25,white)
 ship.group.add(sign(-4196,7.56,-1165.9,10,1.12,0,'세 종 해 운','transparent','#182b54'))
 for(let i=-6;i<=6;i++){
  const t=i*.18
  boat(14+9*Math.sin(t),6+8*Math.cos(t),-8,1.78,.45,.5,white,0,undefined,-t)
 }
 for(const x of [6,22])boat(x,6,-8,.52,8,.52,white)
 for(let i=-3;i<=3;i++)boat(14+i*2,6,-27.92,.55,.55,.06,glass,0,round)
 ship.finish()
}
