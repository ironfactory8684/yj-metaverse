import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'

// Naver panorama tF7IEWYy7tjdIkYAAsUvaw, March 2026. The former district
// office relocation banner was temporary. Keep the permanent blue reveal.
export function dongExterior({box,group,pole,tree,parkVehicle}){
 const stone=0xd0c8bf,silver=0xe4e2de,blue=0x70a9dd,trim=0x838f99,glass=0x425867,ink=0x283844
 box(-8,2,0,34,4,13.3,stone)
 box(16,6,-1.9,16,12,16.9,stone)
 box(3,6,-8.5,13,12,3.6,stone)
 // Rounded aluminium envelope, with a recessed ribbon of windows on each floor.
 const shell=new T.Shape()
 shell.moveTo(-23,4);shell.lineTo(4,4);shell.lineTo(4,13);shell.lineTo(-23,13)
 shell.quadraticCurveTo(-25,13,-25,11);shell.lineTo(-25,6);shell.quadraticCurveTo(-25,4,-23,4)
 const skin=new T.Mesh(new T.ExtrudeGeometry(shell,{depth:15,bevelEnabled:false}),new T.MeshStandardMaterial({color:silver}))
 skin.position.z=-6.7;skin.castShadow=true;group.add(skin)
 for(const y of [4.24,12.76])box(-9.5,y,8.35,27,.45,.14,blue)
 box(-24.77,8.5,8.35,.46,5,.14,blue)
 for(const side of [-1,1])for(let j=0;j<12;j++){
  const t=(j+.5)*Math.PI/24,a=1-Math.cos(t),b=1-Math.sin(t)
  box(-25+2*a+.235*Math.cos(t),8.5+side*(4.5-2*b-.235*Math.sin(t)),8.36,.47,.28,.16,blue,0,-side*t)
 }
 for(let j=0;j<8;j++)box(-25.02,8.5,-5.7+j*1.86,.04,5,.035,trim)
 for(const z of [8.39,-6.76]){
  box(-9.5,8.52,z,26.92,7.9,.1,0x82868b)
  for(const y of [6.22,10.14]){
   box(-9.5,y,z,26.9,1.85,.16,glass)
   for(const u of [-.91,.21,.91])box(-9.5,y+u,z,27,.065,.23,ink)
   for(let j=0;j<24;j++)box(-22.5+j*1.12,y,z,.052,1.9,.21,trim)
  }
  for(let j=0;j<=12;j++)box(-23+j*2.25,8.5,z,.13,8.1,.32,silver)
 }
 for(let j=0;j<5;j++){
  const x=-22+j*4.5
  box(x,2.1,6.7,4.28,2.56,.14,glass)
  for(let i=-1;i<=1;i++)box(x+i*1.06,2.1,6.79,.07,2.56,.1,silver)
  box(x,1.81,6.8,4.32,.34,.15,stone)
  box(x-1,2,7.94,.65,4,.65,silver,0,0,pole)
  box(x+.65,.29,8,.8,.58,.8,0x95573c,0,0,pole)
  box(x+.65,.69,8,.92,.35,.92,0x527241,0,0,pole)
 }
 // Tall stair core and roofline at the south end.
 box(-27.8,7.6,-3.2,5,15.2,7,stone)
 for(let i=1;i<20;i++)box(-27.8,i*.76,.32,5,.026,.05,trim)
 box(-26,7.6,.38,.54,15.2,.15,blue)
 box(-21,14.97,-3,18,.45,7.5,stone)
 box(-21,14.97,.79,18,.33,.09,blue)
 for(let i=0;i<3;i++)box(-22+i*4,13.95,0,.42,1.9,.42,silver)
 // Ochre curved bay by the shared entrance.
 for(const [y,h,c] of [[.52,1.04,stone],[2.18,2.28,glass],[3.66,.68,stone],[5.3,2.6,0xc49250],[7.35,1.5,glass],[9.3,2.4,0xc49250],[10.64,.28,trim],[11.4,1.3,glass],[12.2,.32,silver]]){
  box(16,y,7.2,15.2,h,15.2,c,0,0,pole)
 }
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12
  for(const y of [2.18,7.35,11.4])box(16+7.57*Math.sin(a),y,7.2+7.57*Math.cos(a),.085,y<3?2.32:1.46,.1,silver,a)
 }
 box(6.2,8.5,6.83,4.4,9,.47,stone)
 for(const y of [6.22,10.14])box(6.2,y,7.1,4.34,1.84,.16,glass)
 box(0,1.86,6.84,6,3.72,.3,ink)
 for(const i of [-1.5,-.5,.5,1.5]){
  box(i*1.44,1.71,7.02,1.36,3.33,.12,glass)
  box(i*1.44,1.34,7.11,1.39,.12,.07,0x70bcd3)
 }
 for(const x of [-.18,.18])box(x,1.45,7.22,.07,.85,.13,silver)
 for(const x of [-1.44,0,1.44])box(x,1.71,7.14,.064,3.33,.07,trim)
 box(0,3.87,9,8.7,.36,4.68,silver)
 for(const x of [-3.92,3.92])box(x,1.92,10.88,.32,3.84,.32,trim,0,0,pole)
 panel(group,'영종동 행정복지센터',0,4.04,11.38,8.73,.91,'#eeede8','#145382')
 panel(group,'영종복합청사',-18.75,4.28,8.58,7.72,.58,'#78a9d5','#19334e')
 box(-8,.002,15,35,.034,16,0xb48e7c)
 for(let j=0;j<17;j++)box(-24+j*2,.023,15,.022,.005,16,0x916f61)
 box(0,.034,16,.46,.024,18,0xe3b945)
 parkVehicle(-18,11,Math.PI/2,0xf4f3ee)
 for(const x of [-22,-14]){
  box(x,.23,22,3,.46,2.5,stone)
  box(x,.49,22,2.8,.13,2.3,0x577944)
  tree(x,.53,22,5)
 }
}
