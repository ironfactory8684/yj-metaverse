import {stationParking} from './station-parking.js'
import {stationTerrace} from './station-terrace.js'
import {height,wall} from './station-levels.js'
import * as T from 'three'
import {paving} from '../environment/coast-detail.js'
import {createTrees} from '../nature/trees.js'

// Follow the three connected arms of the Geumsan interchange. Stop before
// the surface junctions. The high point clears the AREX transfer corridor.
export function stationRamp(edges){
 const split=edges.find(e=>e.a.x===2067.7&&e.a.z===-2403.4)?.a
 if(!split)return
 split.level=16.8
 for(const first of split.links){
  let e=first,d=0
  while(e&&e.type==='motorway'&&!e.name&&d<330){
   d+=e.length
   const next=e.b.links.filter(l=>l!==e.reverse)
   const h=Math.max(0,16.8-Math.max(0,d-(first.wrong?112:30))*.068)
   e.stationRamp=e.reverse.stationRamp=true
   e.b.level=next.length===1?h:0
   if(!e.b.level)break
   e=next[0]
  }
 }
}

export function stationPlaza(group,box,sign,lotCar){
 const steel=0x343e44,light=0xe4e5df,amber=0xf0b32d,blue=0x123969
 const glass=new T.MeshStandardMaterial({color:0x80abba,transparent:true,opacity:.36,depthWrite:false,roughness:.22})
 const pane=new T.BoxGeometry()
 function paneAt(x,y,z,w,h,d){
  const mesh=new T.Mesh(pane,glass)
  mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh)
 }
 // Recessed curtain wall under an asymmetric projecting roof.
 for(let j=0;j<22;j++){
  const x=-20.2+j*1.92
  box(x,14.28,13.98,1.9,4.35,.18,[0x304858,0x40596a,0x395262][j%3])
  box(x-.94,14.28,14.13,.066,4.36,.13,steel)
  box(x,16,14.16,.52,.062,.08,0xfff7d1)
 }
 for(let j=0;j<5;j++)box(0,12.17+j*1.03,14.24,42,.071,.16,steel)
 for(const k of [-1,1]){
  box(k*20.98,12.05,4,1.13,9.5,22,light)
  box(k*11.15,17.31,0,22.68,.65,34,light,-k*.048)
  box(k*11.15,17.63,0,22.75,.08,34.2,steel,-k*.048)
  box(k*11.15,16.78,16.92,22.64,.19,.25,steel,-k*.048)
  box(k*11.15,16.72,15.46,21,.1,.24,0xfff4ca,-k*.048)
  for(const x of [6,14,19])box(k*x,10.08,12.95,.64,4.22,.74,light)
  for(let j=0;j<4;j++)box(k*(6+4*j),10.1,10.65,3.86,3.6,.12,0x25384a)
  for(let j=0;j<3;j++)box(k*12.5,1.47+j*.9,14.23,16.6,.074,.16,steel)
  for(const x of [4.18,5.65])box(k*x,1.95,14.52,.13,3.9,.22,steel)
  paneAt(k*4.91,1.85,14.56,1.32,3.62,.05)
  box(k*4.91,1.18,14.64,1.39,.13,.06,blue)
 }
 for(let j=0;j<10;j++){
  if(Math.abs(-17.1+j*3.69)>6)box(-17.1+j*3.69,1.01,14.4,3.64,1.74,.28,0x717b80)
 }
 box(0,12.01,14.47,43,1.02,1.23,light)
 box(0,8.19,14.52,43,.68,1.14,light)
 box(-3,10.08,14.43,11.32,1.51,1.29,light,.36)
 box(-19.81,12.32,14.47,2.36,8.58,1.31,light)
 box(-18.52,15.53,14.48,4.31,1.53,1.32,light,.68)
 sign(14,14.13,14.68,8.73,2.76,'영 종 역',false,'transparent','#193976')
 sign(14,13.07,14.7,6.1,.78,'Yeongjong',false,'transparent','#e0edff')
 sign(-11.8,10.18,14.05,6.5,1.17,'공항철도  AREX')
 // Covered transfer path. The central support-free spans cross both bus lanes.
 for(const side of [-1,1]){
  box(side*2.92,5.07,30,.24,.36,31.7,steel)
  for(const z of [16,22,31,35,45]){
   box(side*2.92,2.53,z,.22,5,.22,steel)
   box(side*2.92,.21,z,.45,.42,.45,0x828789)
  }
 }
 for(let j=0;j<21;j++)box(0,5.25,14.8+j*1.54,6.06,.16,.11,steel)
 paneAt(0,5.34,30,6,.05,31.7)
 for(const x of [-1.46,1.46])box(x,5.15,30,.095,.085,31.7,steel)
 sign(0,4.72,22.23,5.32,.68,'②  영종역   Yeongjong  ↑')
 sign(0,4.72,31.19,5.46,.69,'← 버스  BUS     택시  TAXI →',true)
 for(const z of [26.8,40]){
  for(let j=-3;j<=3;j++)box(j*.73,.096,z,.39,.015,5.82,light)
  for(const s of [-1,1]){
   box(s*4.1,.085,z,.33,.015,5.4,light)
   box(0,.104,z+s*3.28,5,.027,.46,amber)
  }
 }
 for(const z of [19.6,33.34,46.6]){
  paving(group,0,.059,z,49,6.34,0)
  box(0,.077,z,.56,.027,6.18,amber)
  box(0,.078,z,37,.028,.34,amber)
  for(let j=-9;j<=9;j++)if(Math.abs(j)>1){
   box(j*2,.47,z+2.84,.108,.86,.108,steel)
   box(j*2,.77,z+2.84,.117,.096,.117,amber)
  }
 }
 for(const s of [-1,1]){
  const x=s*12
  box(x,3.48,33.3,18,.24,3.42,steel)
  for(let j=0;j<4;j++){
   box(s*(3.35+j*5.7),1.72,34.81,.15,3.43,.16,steel)
   box(s*(5.3+j*4.44),3.33,33.6,2.08,.079,.21,0xfff7dc)
  }
  sign(x,3.05,35.02,6.52,.53,s<0?'영종역  |  버스 환승':'영종역  |  승용차 승하차')
 }
 // Window band and folded side cladding facing the interchange.
 for(const side of [-1,1]){
  for(let j=0;j<14;j++){
   const z=-12+j*1.94
   for(const y of [4.75,10.09,14.22]){
    box(side*21.61,y,z,.17,2.36,1.85,y===10.09?0x344555:0x47616b)
    box(side*21.73,y+.21,z,.11,.073,1.94,steel)
    box(side*21.74,y,z+.95,.13,2.51,.073,steel)
   }
   box(side*21.62,7.48,z,.14,2.81,1.91,0xc3c8c9)
   box(side*21.62,12.14,z,.14,1.58,1.91,0xb5bbbf)
   box(side*21.53,1.75,z,.6,3.5,1.93,0x7c8589)
  }
  for(const y of [3.53,6.02,8.91,11.34,12.91,15.47])box(side*21.72,y,.56,.28,.14,27.4,light)
  box(side*21.62,16.05,.52,.21,1.05,27.48,light)
  box(side*21.94,4.62,4.05,4,.32,19.32,steel)
  for(const z of [-5,1,7,13])box(side*23.77,2.28,z,.23,4.56,.21,steel)
 }
 // Drop-off lane, crossing islands and the red pedestrian path.
 paving(group,33.4,.045,12.9,20,12,0)
 paving(group,52,.044,39.6,23,3.25,0)
 group.children.at(-1).material.color.setHex(0xb76e57)
 for(let j=0;j<8;j++){
  const u=28+j*2.74
  box(u,.044,5.87,.1,.023,5,light)
  if(j===7||j===2)continue
  const car=lotCar([0x252831,0xe4e6ea,0x606365][j%3])
  group.add(car);car.position.set(u+1.37,.048,5.79);car.rotation.y=j%2?0:Math.PI
 }
 box(37.6,.012,5.89,19.76,.038,5.56,0x494e53)
 for(let j=0;j<8;j++)box(56+j*.77,.05,22.16-(j-3)*.24,.41,.019,6.13,light)
 for(const x of [27,32,37,42,47,52,57]){
  box(x,.53,16,.14,1.04,.14,steel)
  box(x,.84,16,.15,.14,.15,amber)
 }
 for(const [u,v,dir] of [[-10,40,1],[20,26.7,-1]]){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#f7f5e9';ctx.font='bold 210px sans-serif';ctx.textAlign='center'
  ctx.fillText('BUS',256,204,496)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const roadText=new T.Mesh(new T.PlaneGeometry(2.55,4),new T.MeshBasicMaterial({map,alphaTest:.45}))
  roadText.rotation.set(-Math.PI/2,-dir*Math.PI/2,0,'YXZ')
  roadText.position.set(u-dir*5,.079,v);group.add(roadText)
  for(const k of [-1,1])box(u,.069,v+k*2.09,15,.02,.126,light)
  box(u-dir*7.5,.069,v,.14,.02,4.22,light)
 }
 for(const x of [8,13,18,23]){
  box(x,.069,42.21,4.96,.034,.27,x%2?amber:steel)
  box(x,.069,24.08,4.96,.034,.27,x%2?amber:steel)
 }
 for(const v of [22.9,43.74]){
  for(const x of [-2,2])box(x,.42,v,.15,.81,.15,steel)
  for(let i=-4;i<=4;i++)box(i*.4,.091,v,.29,.025,.46,amber)
 }
 stationTerrace(group,box,sign)
 // Red block parking bays between the service roads.
 const trees=[]
 paving(group,0,.065,44.75,83,3.48,0)
 group.children.at(-1).material.color.setHex(0xb68970)
 for(const x of [-25,-20,7,12,17,22,27]){
  box(x,.48,wall-.78,.12,.96,.12,steel)
  box(x,.78,wall-.78,.126,.09,.126,amber)
 }
 for(const x of [29,36,43,50,57,64]){
  trees.push({x,z:43.5,y:0,h:5+Math.sin(x),seed:Math.abs(Math.sin(x*319)),kind:'street'})
 }
 for(const x of [26,32,38,44,50])trees.push({x,z:14,y:0,h:4.2,seed:Math.abs(Math.sin(x)),kind:'street'})
 createTrees()(group,trees,0)
 // Leave the centre aisle, crosswalk and service-road merge clear.
 const paint=[0xe8e7e4,0x292d34,0xd8d8d5,0x51677c,0x793333,0xeeeeea,0x2e323b]
 function row(x,z,count,side,y,empty){
  for(let i=0;i<=count;i++){
   const u=x+i*2.68
   box(u,y+.04,z,.09,.017,5.05,light)
   if(i===count)continue
   for(const k of [-1,1])box(u+1.34+k*.71,y+.11,z+side*1.86,.5,.17,.17,steel)
   if((i+Math.round(z))%5===0){empty?.(u+1.34,z);continue}
   const car=lotCar(paint[(i*3+Math.round(z))%paint.length])
   group.add(car);car.position.set(u+1.34,y+.051,z)
   car.rotation.y=side>0?Math.PI:0
  }
 }
 row(-30,49.41,10,-1,height)
 row(3.2,49.41,16,-1,height)
 row(-16.6,60.58,5,1,height)
 row(3.2,60.58,16,1,height)
 // Lower parking court below the flyover.
 group.parking=stationParking(group,box,sign,row)
 for(const x of [-22,23,47,60]){
  box(x,4.02,45.4,.14,8,.14,steel)
  box(x,8.02,44.4,.2,.12,2.13,steel)
  box(x,7.89,43.6,.38,.18,1.01,light)
 }
}
