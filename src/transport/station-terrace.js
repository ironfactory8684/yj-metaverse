import * as T from 'three'
import {height,wall,half,start,flight,steps,terrace} from './station-levels.js'
import {bridgeKit,signSheet} from './bridge-kit.js'

// The stair is a notch in the retaining wall, not a flight projecting into the bus lane.
export function stationTerrace(group,box,sign){
 const metal=0x443d38,trim=0xc9c6bd,stone=0xbdb5a5,yellow=0xf6bd37
 const kit=bridgeKit(),sheet=signSheet(1024,1024)
 const at=(u,v,h=0)=>[u,terrace(u,v)+h,v]
 function strip(x,end,v,z,color,lift=0){
  for(let u=x;u<end;u++){
   kit.quad(at(u,v,lift),at(u,z,lift),at(u+1,z,lift),at(u+1,v,lift),color)
  }
 }
 strip(-51,-3,wall,52,0x565758)
 strip(3,76,wall,52,0x565758)
 strip(-51,76,52,72,0x55565a)
 for(let v=72;v<96;v++)strip(-51,76,v,v+1,0x76815e)
 // Follow the mapped bend at the foot of the incline, including its curbs.
 const center=u=>u>58?54.94-(u-58)*.194:u<-43?53.9-(u+43)**2*.052:54.28+Math.max(0,u-48)*.066
 for(const [x,end] of [[-51,-32],[48,76]]){
  for(let u=x;u<end;u++){
   const p=(i,r,y)=>at(i,center(i)+r,y)
   const band=(l,r,y,c)=>kit.quad(p(u,l,y),p(u,r,y),p(u+1,r,y),p(u+1,l,y),c)
   band(-3.18,3.18,.023,0x9d4749)
   for(const side of [-1,1]){
    band(side*2.91,side*3.03,.044,0xeae7d8)
    kit.bar(p(u,side*3.29,.076),p(u+1,side*3.29,.076),.19,trim,kit.boxes)
   }
   if(u%3===0)kit.bar(p(u,-2.89,.032),p(u,2.89,.032),.018,0x753c3c,kit.boxes)
  }
 }
 for(let u=-51;u<76;u++){
  if(u>=-3&&u<3)continue
  const y=terrace(u+.5,wall)
  kit.quad([u,-.18,wall],at(u,wall),at(u+1,wall),[u+1,-.18,wall],u%3?0xc5bfb1:0xbbb7ad)
  const tilt=Math.atan(terrace(u+1,wall)-terrace(u,wall))
  box(u+.5,y,wall,1.007,.125,.39,trim,tilt)
  if(y<.38)continue
  for(let j=0;j<6;j++){
   const x=u+j/6
   box(x,terrace(x,wall)+.43,wall,.028,.81,.029,metal)
  }
  box(u,y+.46,wall,.068,.91,.068,metal)
  for(const h of [.12,.63,.85])box(u+.5,y+h,wall,1.01,.047,.057,metal,tilt)
  if(y<height-.01)continue
  const diamond=(dx,dy)=>[u+.5+dx,y+.74+dy,wall-.008]
  for(const k of [-1,1])for(const j of [-1,1])kit.bar(diamond(k*.19,0),diamond(0,j*.11),.013,metal)
  for(let i=1;i<4;i++)box(u+.5,i*.375,wall-.012,1,.014,.018,0x938f88)
  for(let j=0;j<4;j++)box(u+(j%2)*.5,j*.375+.19,wall-.013,.014,.375,.018,0x97928c)
  if(u%4===0)box(u,.76,wall-.03,.037,1.52,.046,0x78776e)
 }
 const run=flight/steps,rise=height/steps
 for(let i=0;i<steps;i++){
  const top=rise*(i+1)
  box(0,top/2,start+(i+.5)*run,half*2,top,run+.003,0xc4a57d)
  box(0,top+.006,start+(i+.09)*run,half*2,.014,.052,0xe5d6b6)
 }
 for(const k of [-1,1]){
  box(k*(half+3)/2,height/2,wall+2.75,3-half,height,5.5,stone)
  box(k*(half+.12),height/2,wall+flight/2,.24,height,flight,0xd3cbbd)
  box(k*(half+.12),height+.056,wall+flight/2,.32,.12,flight+.12,trim)
  for(const j of [0,.5,1]){
   box(k*(half-.08),.48+j*height,start+j*flight,.056,.94,.056,metal)
  }
  for(const h of [.61,.94])box(k*(half-.08),height/2+h,start+flight/2,.069,.065,Math.hypot(height,flight),0x948a79,0,-Math.atan2(height,flight))
  box(k*2.33,height+.43,wall+flight/2,.053,.042,flight,metal)
  box(k*2.33,height+.8,wall+flight/2,.053,.052,flight,metal)
  for(let j=0;j<17;j++)box(k*2.33,height+.4,wall+j*flight/16,.03,.8,.03,metal)
  box(k*2.61,height+.49,wall,.076,1,.076,metal)
  for(let j=0;j<4;j++)box(k*(.37+j*.69),height+.036,54.8,.37,.018,5.62,0xf1efe6)
  for(let i=0;i<3;i++){
   box(k*(.47+i*.86),height+.49,51.27,.12,.94,.12,0xe4dfcf)
   box(k*(.47+i*.86),height+.78,51.27,.13,.12,.13,yellow)
  }
 }
 box(0,height/2,(start+flight+52)/2,half*2,height,52-start-flight,stone)
 box(0,height+.025,start+flight+.38,4.18,.03,.56,yellow)
 box(0,.124,start-.42,4.3,.036,.54,yellow)
 box(0,height+.026,60.71,5.9,.04,6.54,stone)
 for(const k of [-1,1])box(k*2.5,height+.05,60.7,.18,.056,6.55,yellow)
 // Second retaining wall behind the parked cars, with a metal safety fence.
 for(let u=-32;u<46;u+=2){
  box(u+1,height+1.89,72,1.99,3.82,.5,u%6?0xcac4b6:0xbab6ab)
  box(u+1,height+3.84,72,2,.16,.67,trim)
  for(let j=0;j<7;j++)box(u+1,height+j*.53+.5,71.74,2,.018,.03,0xa29c91)
  box(u,height+4.49,72,.076,1.38,.07,metal)
  for(let j=1;j<10;j++)box(u+j*.2,height+4.48,72,.028,1.14,.03,metal)
  for(let j=0;j<5;j++){
   const x=u+.22+j*.34
   const stain=.22+.93*Math.abs(Math.sin(x*8))
   box(x,height+3.69-stain/2,71.735,.025+j*.015,stain,.013,0xaaa698)
  }
  for(const y of [3.97,5.05])box(u+1,height+y,72,2,.067,.06,metal)
 }
 for(const x of [-26,11,37]){
  sign(x,height+2.1,71.69,4.86,.94,'영종역  환승주차장',true)
  box(x,height+3.3,71.32,.14,6.6,.14,metal)
  box(x,height+6.6,70.3,.14,.14,2.15,metal)
  box(x,height+6.52,69.36,.58,.12,1,trim)
 }
 for(const x of [-16,20,40]){
  for(const s of [-1,1])sheet.flat([x,height+.041,s<0?53.45:55.89],s<0?Math.PI:0,1.2,2.74,'arrow',[100,230],ctx=>{
   ctx.fillStyle='#eeeae2';ctx.beginPath()
   for(const [u,v] of [[50,3],[98,94],[65,78],[65,225],[35,225],[35,78],[2,94]])ctx.lineTo(u,v)
   ctx.fill()
  })
 }
 for(let i=0;i<9;i++){
  const x=80+i*1.53,z=50.73-i*.085
  box(x,.09,z,.29,.16,.29,metal)
  kit.bar([x,.13,z],[x,.84,z],.058,0xd95221)
  for(const y of [.54,.72])kit.bar([x,y,z],[x,y+.067,z],.061,trim)
 }
 kit.finish(group,true);sheet.finish(group)
}
