import {panel} from './library.js'

// Naver road views NtGoB0kQ1atn4iXXMLi08w and wW9RoLd4utrRUtAWYAjFIQ, March 2026.
// The courtyard opens toward Eunhasu-ro. The entry is recessed behind the library.
export function dongTwoExterior({box,group,tree,pole,parkVehicle}){
 const white=0xf2f1ed,stone=0xc9c7c1,dark=0x41454a,glass=0x385675,ink=0x22303d,steel=0x9daab1
 function window(x,y,z,w,h,count,tint=glass){
  box(x,y,z,w,h,.12,tint)
  for(let j=0;j<=count;j++)box(x-w/2+j*w/count,y,z+.1,.065,h,.1,ink)
  for(const i of [-1,1])box(x,y+i*h/2,z+.1,w,.07,.1,steel)
 }
 function rail(x,y,z,w){
  for(let j=0;j<=Math.ceil(w*6);j++)box(x-w/2+j*w/Math.ceil(w*6),y+.53,z,.026,1.06,.038,steel)
  box(x,y+1.09,z,w,.07,.09,steel)
 }
 box(0,10.1,-1.5,20.6,20.2,28.6,white)
 box(0,20.28,-1.5,20.85,.24,28.85,stone)
 box(5.8,21.3,6.7,7.95,3.3,15,white)
 window(8.1,21.14,14.25,1.1,1,1)
 for(let i=0;i<35;i++)box(-9+i*.294,21.2,15.7,.11,2.26,.8,steel)
 for(const y of [20.55,21.91])box(-4,y,15.41,10,.08,.08,ink)
 for(const y of [2,6,10,14,18])window(0,y,-15.9,16,1.95,9)
 for(const s of [-1,1]){
  box(s*10.21,13,1.4,.34,13.8,13.5,white)
  box(s*10.42,11.6,-1,.16,10.51,9.8,glass)
  for(let i=0;i<=7;i++)box(s*10.55,11.6,-5.9+i*1.4,.12,10.51,.06,ink)
  for(let j=0;j<4;j++)box(s*10.55,6.41+j*3.45,-1,.14,.07,9.88,ink)
  for(const y of [6,10,14,18])box(s*10.35,y,-11,.18,1.56,5.22,glass)
 }
 panel(group,'영종2동 행정복지센터',10.46,18.57,9.23,11.7,1.06,'#ededea','#252c38',Math.PI/2)
 // Open stair and stepped seating, under the projecting west elevation.
 for(let j=0;j<24;j++){
  const h=(j+1)*.17,z=19.82-j*.3
  box(-4.57,h/2,z,1.87,h,.31,stone)
  box(-5.67,h+.46,z,.052,.92,.052,steel)
 }
 box(-5.67,3.04,16.38,.09,.09,8.26,steel,0,0,undefined,.516)
 for(let j=0;j<8;j++)box(-7.5,.255*(j+1),19.52-j*.9,3.68,.51*(j+1),.91,stone)
 for(const x of [-9.89,-3.42,2.51,9.86])box(x,4.06,16.42,.49,8.12,.57,white)
 window(-.45,1.89,12.93,5.32,3.62,4,0x253947)
 for(const x of [-1.7,.81])box(x,1.42,13.08,2.44,.1,.06,0x80bacd)
 for(const x of [-.6,-.3])box(x,1.45,13.21,.065,.71,.09,steel)
 // Parking portal beneath the library, retaining walls and entry marker.
 box(6.49,1.54,12.88,6.87,3.08,.14,ink)
 box(6.49,1.34,12.98,6.21,2.68,.08,0x111820)
 for(const x of [3.24,9.74]){
  box(x,.39,16.81,.31,.78,7.62,stone)
  for(const y of [.43,.73])box(x,y,20.65,.34,.11,.08,0xe5ab32)
 }
 box(6.54,.025,16.83,6.21,.04,7.58,0x424850)
 box(9.76,1.63,19.13,.19,3.26,.23,ink)
 panel(group,'P',9.76,2.93,19.27,.87,.87,'#205599','#ffffff')
 panel(group,'B1   지하주차장',6.55,3.38,13.05,4.65,.49,'#244f68','#ffffff')
 box(-.4,3.99,15.82,6,.41,5.96,dark)
 panel(group,'영종2동 행정복지센터',-.4,3.98,18.83,5.81,.43,'#43474b','#ffffff')
 box(3.4,4.18,15,13.8,.36,4.56,white)
 window(3.35,6.28,17,13.52,3.82,9,0x416682)
 box(3.35,4.69,17.09,13.52,.61,.06,0x89bdbf)
 for(const y of [5.32,7.12])box(3.35,y,17.17,13.53,.066,.09,ink)
 box(10.05,6.28,15.61,.58,3.82,3.31,white)
 box(-6.94,8.57,15.01,6.79,1.15,4.63,dark)
 rail(-6.94,9.12,17.23,6.7)
 window(-6.85,10.15,12.92,6.67,2.49,4)
 // Deep black frame around two loggias, blue corner glazing and timber screen.
 for(const y of [8.71,12.49,16.29])box(6.71,y,15.1,7.24,1.46,4.42,dark)
 box(10.02,12.52,15,.55,9,4.62,dark)
 for(const y of [10.6,14.38]){
  window(6.6,y,12.95,6.72,2.63,4)
  rail(6.52,y-1.22,17.18,6.62)
 }
 window(7.95,10.6,17.32,3.47,2.43,2)
 for(let j=0;j<10;j++)box(8.41+j*.14,14.39,17.19,.066,2.49,.17,0x916f59)
 panel(group,'별빛그림도서관',7.39,8.64,17.36,5.53,.87,'#41454a','#ffffff')
 box(-.21,10.04,15.04,6.69,4.11,4.63,white)
 window(-1.13,11.23,17.42,4.82,1.14,3)
 box(-3.57,15.92,15,13.52,8.11,4.77,white)
 window(-7.1,16.59,17.44,6.39,.93,3)
 window(-.41,15.86,17.44,2.84,2.17,3)
 for(let i=0;i<9;i++)box(-3.56,12.49+i*.85,17.394,13.52,.014,.012,0xcdcdd1)
 for(let i=0;i<11;i++)box(-9.79+i*1.22,15.92,17.395,.012,8,.012,0xd6d6d6)
 panel(group,'영종2동 행정복지센터',-5.12,18.53,17.54,8.01,1.03,'#eeede9','#242833')
 for(const [y,c] of [[18.79,0xc83650],[18.38,0x296d76]])box(-9.54,y,17.52,.75,.32,.17,c,0,.14)
 // Tactile approach, curb and narrow planting strips.
 box(0,-.035,23.54,25,.1,12.9,0xc1b9ae)
 box(9.32,.027,23.7,6.36,.035,12.3,0x56595c)
 for(let j=0;j<24;j++)box(-.36,.048,13.55+j*.7,.47,.03,.67,0xdeb451)
 for(const x of [-3.6,2.38]){
  box(x,.16,23,1.57,.31,6.5,stone)
  box(x,.34,23,1.42,.14,6.38,0x81854c)
  tree(x,.4,22.78,3.64)
 }
 box(4.63,.043,23.68,2.76,.03,5.4,0x33699a)
 parkVehicle(4.63,23.68,0,0x235195)
 box(14.64,.002,1.75,8.48,.043,32.3,0xa5a29b)
 for(let j=0;j<5;j++)box(14.12,.032,12-j*4,5.68,.018,.08,white)
 for(let i=0;i<4;i++){
  box(10.39,1.8,11-i*3,.24,3.6,.43,stone)
  box(10.35,1.83,9.5-i*3,.09,3.29,2.69,0x485667)
 }
 for(let j=0;j<4;j++)parkVehicle(14.12,10-j*4,Math.PI/2,j%2?white:steel)
 for(let i=0;i<3;i++)box(-12+i,3.98,23,.085,7.96,.085,steel,0,0,pole)
 for(let j=0;j<8;j++)tree(-16-j%2*3,0,17-j*4,8+j%4)
}
