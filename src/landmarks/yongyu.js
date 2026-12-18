import * as T from '../../node_modules/three/build/three.module.js'
import {buildings} from '../regions/yongyu.js'
import {panel} from './library.js'

export function yongyuExterior({box,group,tree,parkVehicle}){
 const ivory=0xece9df,blue=0x386696,steel=0x78838a,glass=0x516979,ink=0x253b49
 const {hall,kitchen,center}=buildings
 function shell([x,z,w,d,h],color){box(x,h/2,z,w,h,d,color)}
 function roof([x,z,w,d,h],rise,color){
  const angle=Math.atan2(rise,d/2),length=Math.hypot(rise,d/2)+.48
  const shape=new T.Shape()
  shape.moveTo(-d/2,0);shape.lineTo(0,rise);shape.lineTo(d/2,0);shape.closePath()
  const geo=new T.ShapeGeometry(shape),mat=new T.MeshLambertMaterial({color,side:T.DoubleSide})
  for(const s of [-1,1]){
   const cap=new T.Mesh(geo,mat)
   cap.rotation.y=Math.PI/2;cap.position.set(x+s*w/2,h,z);group.add(cap)
   box(x,h+rise/2,z+s*d/4,w+.65,.19,length,blue,0,0,undefined,s*angle)
   for(let j=-w/2;j<=w/2;j+=1.16)box(x+j,h+rise/2+.105,z+s*d/4,.038,.045,length,0x527eaa,0,0,undefined,s*angle)
   box(x,h-.03,z+s*(d/2+.21),w+.7,.29,.16,blue)
  }
  box(x,h+rise+.09,z,w+.79,.15,.19,blue)
 }
 shell(hall,ivory);roof(hall,1.25,ivory)
 for(const s of [-1,1]){
  for(let j=1;j<30;j++){
   box(3,j*.28,s*5.31,24,.014,.018,0xc7c6be)
   box(3+12.01*s,j*.28,0,.018,.014,10.6,0xc7c6be)
  }
  for(let j=-9;j<=15;j+=3)box(j,4.12,5.34*s,.048,8.24,.036,0xbabbb7)
  for(const y of [1.96,6.11])for(const x of [-7.5,-4.5,-1.5,1.5,4.5,7.5,10.5,13.5]){
   if(y<3&&s>0&&Math.abs(x)<3)continue
   box(x,y,s*5.38,1.98,1.65,.13,steel)
   for(const side of [-1,1])box(x+side*.45,y,s*5.46,.84,1.48,.056,glass)
   box(x,y+.47,s*5.52,1.86,.06,.08,ivory)
   box(x,y-.86,s*5.5,2.13,.09,.3,ivory)
  }
  for(const z of [-5.18,5.18])box(3+s*12.07,4.12,z,.13,8.24,.12,steel)
 }
 panel(group,'영종구청  종합민원실',15.08,6.69,1,7.24,1.14,'#fafafa','#203453',Math.PI/2)
 for(const z of [1.4,3.05]){
  box(15.58,.93,z,.94,1.86,1.32,0xc2c4bd)
  for(let i=0;i<10;i++)box(16.07,.3+i*.146,z,.04,.063,1.1,steel)
 }
 box(0,1.62,5.57,5.54,3.24,.46,ink)
 for(const x of [-1.95,-.65,.65,1.95]){
  box(x,1.54,5.83,1.23,2.92,.08,0x73949f)
  box(x,1.07,5.9,1.23,.11,.06,ivory)
 }
 box(0,3.23,6.68,6.75,.27,3.2,blue)
 for(const x of [-3.13,3.13])box(x,1.61,7.92,.15,3.22,.15,steel)
 panel(group,'영종구청 용유별관',0,3.81,8.32,6.74,1.02,'#f4f3ef','#183453')
 box(0,3.76,8.16,6.72,1,.26,ivory)
 box(3,.003,10.8,26,.045,11,0xb5b2a9)
 box(0,.032,10.59,.36,.012,9.4,0xeaba49)
 for(const x of [-6,8]){
  box(x,.29,7.6,4,.58,1.4,0xa7a69b)
  box(x,.79,7.6,3.74,.61,1.19,0x506533)
 }
 // Low metal-clad village kitchen next to the gable.
 shell(kitchen,0x41464a);roof(kitchen,.77,0x41464a)
 for(let x=18.7;x<37.5;x+=.42)box(x,1.72,3.55,.054,3.4,.09,0x292f36)
 for(const x of [21,26,34]){
  box(x,1.77,3.64,1.42,1.22,.13,ivory)
  box(x,1.77,3.72,1.29,1.11,.06,glass)
 }
 box(30,1.36,3.7,1.91,2.72,.21,ink)
 box(30,2.85,4.66,5,.2,2.35,0x6f493f)
 panel(group,'용유동 마을부엌',30,3.44,4.85,6,.99,'#353a3a','#ffd36b')
 centerExterior(box,group,tree,center)
 box(39,-.059,23,46,.064,39,0x858887)
 for(let i=0;i<9;i++){
  box(21+3*i,-.011,8.2,.085,.018,5.4,ivory)
  if(i%3===1)parkVehicle(22.5+3*i,8,Math.PI/2,[0x344158,ivory,steel][(i-1)/3])
 }
 // Fenced green court along the pedestrian approach.
 box(-2,.003,34,18,.038,34,0x567c66)
 for(const s of [-1,1]){
  box(-2+s*5.5,.026,34,.07,.008,24,ivory)
  box(-2,.026,34+s*12,11,.008,.07,ivory)
  box(-2,.026,34+s*6.4,11,.008,.07,ivory)
  for(let j=0;j<=12;j++)box(-2+s*9,1.28,17+j*2.84,.075,2.56,.075,0x325844)
  for(let j=0;j<8;j++)box(-2+s*9,.22+.32*j,34,.035,.034,34,0x325844)
 }
 box(-2,.94,34,12,.054,.05,ivory)
 for(let j=0;j<7;j++)box(-2,.12+j*.12,34,12,.034,.04,ink)
 for(let i=0;i<17;i++)tree(-25+i*5,0,(i>=10?62:53)+i%3,8+i%4)
 for(let i=0;i<16;i++)tree(-21-i%4,0,-8+i*4,6+i%4)
 for(let i=0;i<12;i++)tree(-15-i%2*3,0,-6+i*5,7+i%4)
 for(let i=0;i<9;i++)tree(-10+6*i,0,-11-i%3,6+i%3)
}

// 마시란로 308-13, 네이버 거리뷰 2026.03. Dimensions estimated from window bays.
function centerExterior(box,group,tree,[cx,cz,w,d,h]){
 const b=(x,y,z,...args)=>box(cx+x,y,cz+z,...args)
 const cream=0xeee6d2,white=0xf2f3ed,brick=0x503d39,metal=0x889296,glass=0x445763
 b(0,h/2,0,w,h,d,brick)
 b(0,7.78,0,24.4,1.04,11.42,cream)
 b(0,8.33,0,24.55,.09,11.53,metal)
 b(0,5.67,-5.54,24,3.55,.12,cream)
 b(0,4,-5.65,24,.2,.2,0x497399)
 for(const s of [-1,1]){
  for(let j=1;j<60;j++){
   if(s<0&&j>31)break
   b(0,j*.122,s*5.51,24,.012,.018,0x866f64)
  }
  for(let x=-10.5;x<=10.5;x+=3)for(const y of [2,5.7]){
   if(y===2&&s>0&&Math.abs(x)<3)continue
   const a=s<0&&y>3?1.1:1.85
   b(x,y,s*5.63,2.16,a,.18,white)
   for(const i of [-1,1])b(x+i*.51,y,s*5.73,.93,a-.17,.05,glass)
   b(x,y+.29,s*5.77,2.08,.05,.06,white)
   b(x,y-a/2,s*5.71,2.29,.08,.33,metal)
   if(y===2)for(let i=-5;i<=5;i++)b(x+i*.18,y,s*5.81,.026,a,.04,white)
  }
  for(const x of [-11.88,-6,6,11.88])b(x,3.65,s*5.59,.31,7.3,.23,cream)
  for(const x of [-9,9])b(x,3.64,s*5.73,.12,7.28,.13,white)
 }
 panel(group,'용유동행정복지센터',cx+6.2,7.79,cz+5.73,9.4,.99,'#eee6d2','#222d39')
 for(const i of [-1,1])b(1+i*.16,7.78+i*.12,5.75,.33,.5,.09,i>0?0x168aaf:0x60a446,0,-.54)
 // Portico and low approach ramp.
 b(0,3.55,7.4,7.3,.64,4.22,cream)
 b(0,3.94,7.4,7.46,.14,4.33,metal)
 for(const i of [-1,1]){
  b(i*3.21,1.68,9,.57,3.36,.62,cream)
  b(i*1.24,1.71,5.73,2.46,3,.25,metal)
  b(i*1.24,1.71,5.88,2.29,2.83,.08,glass)
  b(i*1.24,1.47,5.94,2.3,.12,.06,white)
  b(i*.19,1.5,6,.06,.78,.12,metal)
  b(i*1.82,.29,9.5,.2,.42,7.8,cream,0,0,undefined,.046)
 }
 b(0,.04,9.5,3.54,.27,7.8,metal,0,0,undefined,.046)
 b(-3.12,1.59,7.1,2.45,3.16,2.8,white)
 for(let j=1;j<16;j++)b(-3.12,j*.19,8.52,2.45,.022,.04,metal)
 b(-3.12,1.89,8.59,1.81,1.24,.14,glass)
 b(-3.12,1.89,8.68,.08,1.24,.07,white)
 for(let j=0;j<8;j++)b(-11+j*.85,.49,7.4,.89,.77+j%3*.09,1.15,j%2?0x526732:0x46613b)
 for(const x of [-10,-6])tree(cx+x,0,cz+6.66,4.2)
 // Covered flight along the east wall.
 for(let j=0;j<24;j++){
  const rise=(j+1)*.16,z=4.65-j*.41
  b(13.15,rise/2,z,2.29,rise,.42,cream)
  b(14.27,rise+.54,z,.12,1.11,.42,cream)
  b(14.27,rise+1.52,z,.1,.94,.43,glass)
  if(j%3===0)b(14.34,rise+1.51,z,.09,1.27,.08,white)
 }
 for(const y of [1.08,2.02])b(14.38,y+2,0,.12,.23,10.6,white,0,0,undefined,Math.atan2(.16,.41))
 const roofMat=new T.MeshLambertMaterial({color:0x803547,side:T.DoubleSide})
 const ribMat=new T.MeshLambertMaterial({color:white,side:T.DoubleSide})
 for(let j=-1;j<=8;j++){
  const rib=j>=0,t=rib?j-4:0,r=rib?1.22:1.2
  const arch=new T.Mesh(new T.CylinderGeometry(r,r,rib?.07:10.65,20,1,true,-Math.PI/2,Math.PI),rib?ribMat:roofMat)
  arch.rotation.x=-Math.atan2(.41,.16)
  arch.position.set(cx+13.15,3.95+t*.48,cz-.1-t*1.23)
  group.add(arch)
 }
 b(13.17,1.3,5.8,2.54,2.6,2.45,0x835539)
 b(13.17,1.18,7.05,1.6,2.36,.14,glass)
 for(const i of [-1,1]){
  b(13.17+i*.7,2.89,5.8,1.75,.19,2.96,0x593429,0,-i*.51)
  b(13.17+i*.88,1.22,7.14,.13,2.45,.1,cream)
 }
 for(let j=0;j<8;j++)b(13.17,2.6+j*.09,7,2.56-j*.32,.1,.12,0x855335)
 b(0,9.45,-3.4,4.3,2.25,4,brick)
 b(0,10.64,-3.4,4.58,.15,4.24,cream)
 b(0,9.46,-5.46,1.5,1,.14,white)
 b(0,9.46,-5.55,1.32,.84,.08,glass)
 b(0,12,-3.4,.1,3,.1,metal)
 for(const i of [-1,1]){
  b(i*.37,12.76,-3.4,.72,.31,.36,metal)
  b(i*.7,12.76,-3.4,.13,.52,.56,white)
  b(-7+i*.32,11,0,.07,5.4,.07,metal)
  for(let j=0;j<6;j++)b(-7,8.8+j*.83,0,.05,1.05,.06,metal,0,i*.66)
 }
}
