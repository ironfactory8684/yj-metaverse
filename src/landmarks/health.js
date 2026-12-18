import {panel} from './library.js'
const cream=0xd8ceba,metal=0xabb5ba,ink=0x273946,brick=0x985344

function entrance({box,group},z,name){
 box(0,1.58,z,6.4,3.16,.38,ink)
 for(const x of [-2.25,-.75,.75,2.25]){
  box(x,1.48,z+.21,1.41,2.86,.09,0x456477)
  box(x,1.12,z+.27,1.41,.11,.04,0xf4f4eb)
 }
 box(0,3.28,z+1.5,9,.26,3.7,metal)
 for(const x of [-4,4])box(x,1.6,z+3,.18,3.2,.18,metal)
 panel(group,name,0,3.57,z+3.38,8,.86,'#edece6','#19607a')
 box(0,.035,z+6,.36,.018,11.5,0xe8b93f)
}

// November 2026 opening photograph: blue curtain wall, stepped reveal,
// and a projecting ribbed bay above the main doors.
export function healthExterior(t){
 const {box,group,tree}=t
 box(-2.5,9.8,0,25,19.6,17,0x405878)
 box(16.5,3.8,-.6,13,7.6,19,0xb6ada0)
 box(14,2,9.3,8,4,2,brick)
 box(-2.5,19.79,0,25.6,.38,17.6,cream)
 box(16.5,7.79,-.6,13.4,.38,19.4,cream)
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const y=2+i*3.9
   box(-2.5,y,side*8.54,25,2.65,.14,i%2?0x30476a:0x364d70)
   box(-2.5,y+1.6,side*8.54,25,.64,.14,0x6186a6)
   for(const dy of [-1.38,.65,1.32])box(-2.5,y+dy,side*8.66,25,.064,.08,metal)
   box(-15.04,y,0,.14,2.65,17,0x30476a)
   if(i<2){
    for(let j=0;j<6;j++)box(22.4,y,-8+j*2.8,1.4,2,1.85,ink)
    for(let j=0;j<5;j++)box(11.8+j*2.4,y,side>0?(i===0&&j<3?10.36:8.95):-10.17,1.9,1.9,.15,ink)
   }
  }
  for(let i=0;i<=16;i++)box(-15+i*25/16,9.8,side*8.72,.094,19.6,.14,metal)
 }
 for(let i=-8;i<=8;i+=1.6){
  box(10.05,13.7,i,.16,11.5,1.51,0x435c7b)
  box(10.17,13.7,i,.12,11.5,.08,metal)
 }
 for(let i=-8;i<=8;i+=1.6)box(-15.16,9.8,i,.13,19.6,.09,metal)
 box(-2.5,3.95,8.94,25.7,.46,.7,cream)
 box(-8.7,7.68,8.94,13,.41,.63,cream)
 box(.35,8.75,8.94,5.64,.41,.63,cream,0,.39)
 box(5.8,9.8,8.94,6,.41,.63,cream)
 box(-15,13.68,8.94,.44,12.2,.63,cream)
 box(6.1,13.5,9.37,8.3,13.6,2.75,0x796f63)
 for(let i=0;i<27;i++)box(2.1+i*.305,13.5,10.78,.043,13.45,.08,0x514c48)
 for(let i=0;i<5;i++){
  const x=3.37+i*1.37
  box(x,12.95,10.85,.76,9.13,.18,ink)
  box(x,12.95,10.96,.51,8.94,.06,0x54728c)
  for(const y of [10,14,16])box(x,y,11,.58,.1,.06,metal)
 }
 panel(group,'◉  영종구보건소',6.1,18.8,10.97,7.65,1.2,'#736d63','#f3ffff')
 box(6.1,18.12,11,6.55,.11,.13,0x4dbdbd)
 box(-1,.001,15,31,.04,13,0xc4bdb4)
 for(let x=-15;x<14;x+=2)box(x,.024,15,.024,.004,13,0x978e81)
 for(let z=10;z<22;z+=2)box(-1,.024,z,31,.004,.024,0x978e81)
 box(0,.006,28,15,.03,13,0xc7bfb2)
 for(const side of [-1,1]){
  box(7.5*side,.11,28,.22,.22,13,cream)
  box(8.35*side,.33,28,1.42,.66,12.7,0x587049)
  for(const z of [23,32]){
   box(7.1*side,1.85,z,.11,3.7,.11,ink)
   box(7.1*side,3.69,z,.65,.13,.65,cream)
  }
 }
 entrance(t,8.9,'영종구보건소   본관')
 for(const [x,z] of [[-12,11.6],[11,16]]){
  box(x,.26,z,3.3,.52,3.3,cream)
  box(x,.62,z,3,.24,3,0x65764a)
  tree(x,.74,z,6.6)
 }
}

export function annexExterior(t){
 const {box,group}=t
 box(-6,4,-1.5,46,8,17,0xd8d3c7)
 box(-23,4,9.5,11,8,5,cream)
 box(-6,8.1,-1.5,46.5,.27,17.5,metal)
 box(-6,3.96,7.25,46,.32,.67,cream)
 for(const y of [1.95,5.95]){
  for(let x=-27;x<17;x+=2.7){
   for(const z of [x< -17.5?12:7,-10]){
    box(x,y,z,1.96,2.15,.21,ink)
    box(x,y,z+.12,1.76,1.96,.08,0x637984)
    box(x,y+.31,z+.18,1.86,.095,.06,metal)
   }
  }
  for(let z=-8;z<7;z+=3)box(17,y,z,.22,2,2,ink)
 }
 box(-1,.001,11,32,.04,8,0xbdb7ab)
 panel(group,'영종구보건소  별관',8,7.8,7.35,12,1.1,'#e7e7dc','#235277')
 entrance(t,7.25,'아이마중센터  ·  별관')
}
