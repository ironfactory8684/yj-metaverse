import {coastMap} from '../environment/coast-detail.js'
import {museumStone,asphaltMaterial,lawnMaterial} from './history-materials.js'
import {deckHeightAt} from './history-approach.js'
import * as T from '../../node_modules/three/build/three.module.js'

// Local +Z faces the pottery court. +X is the long uphill elevation.
function museumMark(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=300
 const p=c.getContext('2d')
 p.shadowColor='#111';p.shadowBlur=10;p.shadowOffsetY=11;p.shadowOffsetX=6
 for(const [fill,points] of [['#009ac4',[[12,147],[72,66],[252,17]]],['#00a672',[[12,150],[202,142],[99,240]]],['#de5232',[[12,147],[252,17],[226,135]]]]){
  p.beginPath();for(const [x,y] of points)p.lineTo(x,y)
  p.fillStyle=fill;p.fill()
 }
 p.fillStyle='white';p.font='bold 136px sans-serif';p.fillText('영종역사관',272,190,736)
 p.font='bold 41px sans-serif';p.fillText('Yeongjong History Museum',400,253,595)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}

export function historyExterior({box,pole,group,parkVehicle},base){
 const slab=(x,y,z,...args)=>box(x,y+base,z,...args)
 const trim=0x424648,stone=0xd4d2cd,glass=0x154951
 const pale=museumStone(false),dark=museumStone(true),mark=museumMark()
 function face(rotation,d,points,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,y])=>[x,y,0]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,y])=>[x/2.4,y/2.4]),2))
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
  const m=new T.Mesh(g,material)
  m.rotation.y=rotation;m.position.set(d*Math.sin(rotation),base,d*Math.cos(rotation))
  m.castShadow=m.receiveShadow=true;group.add(m)
 }
 function logo(x,y,z,w,r){
  const m=new T.Mesh(new T.PlaneGeometry(w,w*.293),mark)
  m.position.set(x,base+y,z);m.rotation.y=r;group.add(m)
 }
 function surface(x,y,z,w,d,material,color){
  const geo=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2)
  const uv=geo.attributes.uv,colors=[]
  for(let i=0;i<uv.count;i++){
   uv.setXY(i,uv.getX(i)*w/3,uv.getY(i)*d/3)
   colors.push(...new T.Color(color).toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(geo,material)
  mesh.position.set(x,base+y,z);mesh.receiveShadow=true;group.add(mesh)
 }
 surface(13.2,.049,6,8.3,17,asphaltMaterial(),0xffffff)
 surface(0,.073,-22.6,25,11.7,lawnMaterial(),0x70883e)
 const paving=new T.MeshStandardMaterial({map:coastMap('concrete_pavers_02'),color:0xb1a18c,roughness:.91})
 surface(0,.071,19.72,23.9,6.5,paving,0xffffff)
 // Soft contact occlusion where indirect daylight is blocked under the portico.
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const ctx=shade.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 falloff.addColorStop(0,'rgba(17,12,9,.82)')
 falloff.addColorStop(.54,'rgba(18,15,14,.53)')
 falloff.addColorStop(1,'rgba(20,16,13,0)')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false})
 for(const [x,z,w,d] of [[12.3,7.77,7.6,3.9],[0,11,26,13],[-10.6,16,3.7,3],[2.5,16,3.7,3],[10.6,16,3.7,3]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),shadow)
  m.rotation.x=-Math.PI/2;m.position.set(x,base+.083,z);group.add(m)
 }
 // Recessed lobby and shaded drop-off beneath the stone soffit.
 slab(0,-.12,3,24,.32,40,0xbcb5a3)
 slab(0,.05,13.4,22,.024,6.1,0x4a4540)
 slab(0,1.99,-2.8,18,4,26.6,0x726f67)
 slab(0,4.06,0,22.8,.24,33.6,0x363435)
 slab(0,5.28,0,22.6,2.24,33.5,0x464343)
 for(const x of [-10.6,2.5,10.6]){
  slab(x,2,16,.83,4,.83,stone)
  for(let i=1;i<6;i++)slab(x,i*.66,16,.85,.017,.85,0x847f78)
 }
 for(let i=-3;i<3;i++){
  slab(i+.5,1.82,10.56,.97,3.56,.11,0x172629)
  slab(i,1.82,10.64,.045,3.56,.06,0xafb2ad)
  slab(i+.5,2.72,10.64,1,.05,.06,0x979995)
  slab(i*1.4,3.93,13.5,.19,.03,.19,0xffe0ad,0,0,pole)
 }
 for(const x of [-.14,.14])slab(x,1.3,10.75,.054,.84,.12,stone)
 for(let j=0;j<31;j++)slab(0,.085,10.8+j*.39,.48,.02,.36,0xc5933b)
 slab(0,11.58,0,22.62,10.56,33.62,glass)
 // Slanted glass reveals and stepped lower edges of the cladding.
 for(const [r,d,w] of [[0,17.2,11.7],[Math.PI,17.2,11.7],[Math.PI/2,11.7,17.2],[-Math.PI/2,11.7,17.2]]){
  const long=w>12,left=long?5:-2.7,right=long?7.3:.25
  face(r,d-.29,[[-w,4],[w,4],[w,8.4],[-w,6.35]],dark)
  face(r,d,[[-w,6.32],[left,6.32],[right-.12,16.99],[-w,16.99]],pale)
  face(r,d,[[right,6.32],[w,long?6.32:8.4],[w,17.65],[right,17.65]],pale)
  const panel=(u,y,width,h,color,out=.03)=>slab(Math.sin(r)*(d+out)+Math.cos(r)*u,y,Math.cos(r)*(d+out)-Math.sin(r)*u,width,h,.04,color,r)
  for(let i=0;i<9;i++)panel((left+right)/2,6.45+i*1.23,right-left,.047,0xbabcb6,-.26)
  panel((left+right)/2,11.6,.045,10.4,0xbabcb6,-.26)
  for(let i=0;i<11;i++)panel(-w+1.2+i*1.07,6.8+(i*7%5)*.32,1.07,.045,0x787570)
  if(long){
   for(const u of [-3,1.5])panel(u,15.3,3.3,.38,0x1d3236)
   for(const u of [-14,-11,-4,-1])for(const t of [-.23,.23]){
    panel(u+t,7.52,.26,.27,0x34393d,.17)
    panel(u+t,7.58,.31,.15,0xdddeda,.21)
   }
  }
 }
 logo(7.1,5.23,17,5.85,0)
 logo(11.8,14.97,12.1,8.45,Math.PI/2)
 for(const side of [-1,1]){
  for(let j=0;j<5;j++)slab(side*6, .68+j*.68,10.52,5.95,.018,.03,0x464741)
  for(let i=0;i<4;i++)slab(side*(3.6+i*1.5),1.94,10.52,.02,3.84,.028,0x454646)
  slab(side*6.7,2.13,10.54,1.25,2.14,.05,0x273535)
 }
 // Side lane, accessible bay and service shutter.
 slab(13.2,-.15,6,8.3,.39,17,0x555352)
 for(const z of [6,9.5,13])slab(12.3,.06,z,6.4,.022,.09,0xe8e5d3)
 for(let i=0;i<10;i++)slab(9.6+i*.57,.06,11.2,.08,.024,3.42,stone,.19)
 parkVehicle(12.28,7.77,-Math.PI/2,0xf3f5f3,base+.06)
 slab(12.05,2,-3.4,5.8,4,3.6,stone)
 for(let i=0;i<22;i++)slab(12.25,.15+i*.14,-1.57,4.3,.134,.09,0x797e7b)
 slab(11.04,1.9,16,.06,.68,.63,0x2260a3)
 // Rear lawn with a glazed light well, paved axis and low perimeter coping.
 slab(0,-.18,-22.6,25,.49,11.7,0x738638)
 slab(0,.09,-22,2.35,.07,11,0xc4b9a4)
 slab(0,.09,-27.2,25,.08,1.48,0xc4b9a4)
 for(const x of [-12.36,12.36])slab(x,.39,-22.5,.24,.78,11.9,stone)
 for(const x of [-7.1,7.1])slab(x,.34,-28.28,10.6,.64,.28,stone)
 for(const x of [4,8])slab(x,.23,-22,2.9,.38,2.9,0x547127,0,0,pole)
 slab(-5,.33,-22,3.8,.49,2.9,0x549892)
 for(let j=0;j<4;j++)slab(-6.84+j*1.22,.6,-22,.07,.06,2.92,stone)
 for(const z of [-23.45,-22,-20.55])slab(-5,.6,z,3.8,.06,.07,stone)
 for(let i=0;i<16;i++){
  const z=-28.57-i*.26,y=deckHeightAt(z)-base
  slab(0,y-.11,z,3.45,.22,.257,0x815b40)
  for(const x of [-1.68,1.68]){
   if(i%3===0)slab(x,y+.44,z,.09,1.08,.09,trim)
   slab(x,1.3-i*.03,z,.11,.12,.29,trim,0,0,undefined,-.115)
  }
 }
 // Sloping blue PV canopy above the green roof.
 slab(0,16.9,0,23.3,.15,34.3,0x179778)
 slab(5,17.37,-10.9,10.9,.87,9.2,stone)
 slab(5,17.83,-10.9,10.4,.06,8.72,0x459d83)
 for(const x of [-9,0,9])for(const z of [.6,14.6])slab(x,17.57+.048*z,z,.15,1.4+.096*z,.15,trim)
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){
  const x=-9.9+i*1.8,z=.7+j*1.31
  slab(x,18.24+z*.097,z,1.8,.084,1.32,0xa7bcc6,0,0,undefined,-.097)
  slab(x,18.3+z*.097,z,1.72,.05,1.24,i%3?0x194580:0x214e8d,0,0,undefined,-.097)
 }
 for(let i=0;i<=12;i++){
  slab(-10.8+1.8*i,19.1,7.9,.048,.06,15.87,0x9bbcc8,0,0,undefined,-.097)
  slab(0,18.36+.127*i,.045+i*1.31,21.65,.043,.05,0x90b3c3)
 }
 for(let i=0;i<3;i++){
  const z=10+i*1.8
  slab(11,18.5,z,.052,3.6,.052,trim,0,0,pole)
  slab(11,19.84,z-.56,.03,.69,1.09,i===0?0x176c53:0xf5f4ee)
  if(i===1){
   slab(11.025,19.92,z-.56,.34,.04,.23,0xbd273b,0,1.57,pole)
   slab(11.025,19.76,z-.56,.34,.04,.2,0x204485,0,1.57,pole)
  }
 }
 for(const x of [-8,8])slab(x,18.67,-13,.07,3.42,.07,trim,0,0,pole)
}
