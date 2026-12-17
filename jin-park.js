import * as T from './node_modules/three/build/three.module.js'
import {jinPaths,jinHill,nearPath} from './jin-layout.js'

function view(x,y,z,u,h,v,label){
 const d=Math.hypot(u-x,v-z)
 return [7102+x,y,23+z,Math.atan2(v-z,u-x),.045+(h-y)/d,label]
}
export const jinViews=[null,
 view(-17,18.8,22,0,21,0,'태평루'),
 view(-49,17.2,-23,-51,20,-40,'영종진기념비'),
 view(-174,14,24,-151,9,42,'야외공연장'),
 view(-276,2.6,122,-256,4,99,'영종역사관'),
 view(-235,2.4,101,-233,2,89,'선사문화마당'),
 view(-21,18,17,13,16.8,24,'성곽 산책길'),
 view(0,20.85,2,9,9,78,'태평루 바다 전망'),
 view(-124,168,246,-143,9,16,'영종진 전경')]

export function jinPark({box,tree,pole,sign,group,rand}){
 const stone=0xb1ada3,oak=0x915838,slate=0x485258,cream=0xe3dcc8
 const rock=new T.DodecahedronGeometry(1),orb=new T.SphereGeometry(1,12,8)
 const ground=(x,z)=>Math.max(0,jinHill(x,z))
 function lamp(x,z){
  const y=ground(x,z)
  box(x,y+2.15,z,.14,4.45,.14,oak,0,0,pole)
  box(x,y+4.26,z,.78,.1,.17,slate)
  box(x+.29,y+4.04,z,.24,.36,.24,cream,0,0,pole)
 }
 function pine(x,y,z,h){
  box(x,y+h*.37,z,.28,h*.8,.26,0x684633,0,.09,pole)
  for(let j=0;j<7;j++){
   const a=j*2.4
   box(x+Math.cos(a)*h*.21,y+h*(.67+.05*j),z+Math.sin(a)*h*.22,h*.29,h*.13,h*.26,j%2?0x456438:0x365637,a,0,orb)
  }
 }
 // Each side of the trail follows the bank independently.
 const vertices=[],tri=[]
 for(const line of jinPaths.slice(1))for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,d=Math.hypot(dx,dz),n=Math.ceil(d)
  for(let j=0;j<=n;j++){
   const k=vertices.length/3
   for(const s of [-1.65,1.65]){
    const u=x+dx*j/n-s*dz/d,v=z+dz*j/n+s*dx/d
    vertices.push(u,ground(u,v)+.048,v)
   }
   if(j)tri.push(k-2,k-1,k,k,k-1,k+1)
  }
 }
 const path=new T.BufferGeometry()
 path.setAttribute('position',new T.Float32BufferAttribute(vertices,3));path.setIndex(tri);path.computeVertexNormals()
 const walk=new T.Mesh(path,new T.MeshLambertMaterial({color:0xc9aa86,side:T.DoubleSide}))
 walk.receiveShadow=true;group.add(walk)
 for(const [x,z] of [[-272,23],[-268,49],[-243,71],[-218,69],[-90,47],[-49,23],[-34,-32],[-71,-35],[-91,-40],[19,15],[-17,14]])lamp(x,z)
 for(const [x,side,label] of [[-278,1,'영종역사관 ↘'],[-174,1,'야외공연장 ↘'],[-53,-1,'영종진기념비 ↖']]){
  const y=ground(x,0)
  box(x,y+1.18,side*2.7,.17,2.55,.17,oak)
  sign(label,x-.12,y+1.96,side*2.7,4,.82,-1.57)
 }
 // Memorial plaza and split granite obelisk.
 const mx=-51,mz=-40
 box(mx,15.04,mz,32,.16,32,0xc9c7bd,0,0,pole)
 for(let i=-15;i<=15;i+=3){
  const span=2*Math.sqrt(254-i*i)
  box(mx+i,15.13,mz,.14,.018,span,0x737675)
  box(mx,15.132,mz+i,span,.018,.14,0x737675)
 }
 for(let j=0;j<2;j++)box(mx,15.22+j*.23,mz,5.6-j*1.3,.24,5.6-j*1.3,stone,0,0,pole)
 for(const x of [-1,1])for(const z of [-1,1]){
  const g=new T.BoxGeometry(.92,11,.92),p=g.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){
   const u=p.getX(i),v=p.getZ(i)
   p.setXYZ(i,u*.72-x*.14,5.5-.82*(x*u+z*v),v*.72-z*.14)
  }
  g.computeVertexNormals()
  box(mx+x*.53,21.05,mz+z*.53,1,1,1,x===z?0xbac0c3:0xa4abb1,0,0,g)
 }
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=1024
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#101820';ctx.textAlign='center';ctx.font='bold 99px serif'
 Array.from('영종진기념비').forEach((c,i)=>ctx.fillText(c,64,120+i*153))
 const writing=new T.Mesh(new T.PlaneGeometry(.61,4.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true}))
 writing.position.set(mx+.54,18.5,mz+1.027);group.add(writing)
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12,x=mx+15.6*Math.cos(a),z=mz+15.6*Math.sin(a)
  if(nearPath(x,z,3))continue
  box(x,15.56,z,.14,.92,.14,slate,0,0,pole)
  box(x,16,z,.17,.11,.17,cream,0,0,pole)
  if(j%3===0)pine(x,15,z,4.6)
 }
 // Fan-shaped outdoor theatre with three radial aisles.
 const sx=-151,sz=42
 box(sx,8.22,sz,16,.76,16,stone,0,0,pole)
 box(sx,8.61,sz,15.5,.06,15.5,0xb98857,0,0,pole)
 for(let row=0;row<10;row++){
  const r=11.9+1.8*row,y=8.12+.29*row,count=Math.ceil(r*1.82/1.1)
  for(let i=0;i<count;i++){
   const a=.68+1.82*((i+.5)/count-.5),x=sx-r*Math.cos(a),z=sz-r*Math.sin(a)
   box(x,(y+7.9)/2,z,1.86,y-7.9,1.21,0xb7b2a2,-a)
   if(Math.abs((a-.68)*r)<1||Math.abs(Math.abs(a-.68)-.53)*r<.66)continue
   box(x,y+.16,z,.6,.31,1.01,0x77766d,-a)
   for(const t of [-.18,.18])box(x+t*Math.cos(a),y+.36,z+t*Math.sin(a),.33,.105,1.04,oak,-a)
  }
 }
 for(const s of [-1,1]){
  const x=sx+3+s*4.8,z=sz+3-s*5.8
  box(x,10.6,z,.28,5.6,.28,slate,0,0,pole)
  for(let j=-1;j<=1;j++)box(x+j*.46,13.37,z,.41,.32,.44,slate,-.7)
 }
 // Museum forecourt, dolmen and comb-pattern pottery.
 box(-258,-.11,102,45,.26,38,0xbeb29b)
 box(-258,3.45,98,28,7,20,0xc9c4ae)
 box(-258,7.55,96,24,2,17,0xb6b3a6)
 box(-258,8.6,96,25,.28,18,slate)
 for(let i=-6;i<=6;i++)box(-258+i*2,3.1,108.1,1.85,5.3,.25,0x3c5964)
 box(-258,3.8,109,13,.42,4,0x625b52)
 sign('영 종 역 사 관',-258,5.85,108.45,9,1.45)
 box(-266,1.1,115,3.1,1.4,1,stone,0,0,rock)
 sign('영종역사관',-266,1.17,116,3.9,.97)
 for(let j=0;j<3;j++){
  const h=[1.5,3.4,2.1][j],r=h*.33,x=-238+j*3.5
  const pot=new T.LatheGeometry([[.16,0],[.53,.18],[.92,.58],[1,1],[.91,1],[.83,.58],[.43,.18],[0,.08]].map(([u,v])=>new T.Vector2(u*r,v*h)),32)
  box(x,0,88,1,1,1,0xb89a72,0,0,pot)
  for(let k=0;k<3;k++)for(let i=0;i<40;i++){
   const a=i*Math.PI/20,radius=r*(.927+k*.025)
   box(x+radius*Math.sin(a),h*(.64+.1*k),88+radius*Math.cos(a),.024,h*.093,.025,0x78634e,a,i%2?.42:-.42)
  }
 }
 for(const s of [-1,1])box(-222+s*1.25,.8,83,.6,1.18,1.14,0x838077,0,0,rock)
 box(-222,2.05,83,2.9,.63,1.89,stone,.35,0,rock)
 // Timber entrance, window reveals and stone cladding on the museum.
 for(let i=-7;i<=7;i++)box(-258+i*1.95,3.26,108.32,.13,6.48,.29,0x817e73)
 for(const y of [1,2.8,4.7])box(-258,y,108.33,27.8,.1,.19,0xa6a298)
 for(let i=0;i<9;i++){
  box(-272.07,.38+i*.77,98,.18,.73,19.93,i%2?0xbcb6a6:0xc5beaf)
  box(-258,7+i*.17,104.57,23.95,.07,.12,slate)
 }
 for(const s of [-1,1]){
  box(-258+s*3,1.84,109.92,.32,3.7,.32,slate)
  box(-258+s*.94,1.53,108.63,1.8,3,.14,0x294853)
  box(-258+s*.18,1.51,108.75,.055,.83,.12,cream)
 }
 for(let i=-5;i<=5;i++)box(-258+i*.89,3.56,109.23,.26,.1,3.35,oak)

 for(let i=0;i<40;i++)box(-276+i*.89,.032,119,.84,.047,.37,0xcca23c)
 for(const [u,v] of [[-277,108],[-243,118],[-242,78],[-220,70],[-217,93]]){
  for(let i=0;i<7;i++)box(u+rand()*3,ground(u,v)+rand()*.25,v+rand()*1.4,.9,.7,.75,i%2?0x748434:0x596e28,i,0,orb)
 }
 for(const [x,z] of [[-238,88],[-234.5,88],[-231,88],[-222,83]])
  box(x,-.13,z,3.35,.29,3.35,0x999680,0,0,pole)
 // Low pines and shrubs frame the monument without blocking the central view.
 for(let j=0;j<92;j++){
  const a=j*.46,r=17+rand()*4,x=mx+r*Math.cos(a),z=mz+r*Math.sin(a)
  if(!nearPath(x,z,3))box(x,ground(x,z)+.64,z,1.65,.83+rand(),1.5,j%2?0x768d38:0x506528,a,0,orb)
 }
 for(let i=0;i<18;i++){
  const x=mx-22+i*2.5,z=mz-19-rand()*4
  tree(x,ground(x,z)-.45,z,9+rand()*5)
 }
 for(let i=0;i<22;i++){
  const x=-26+rand()*54,z=-19-rand()*10
  if(!nearPath(x,z,4))tree(x,ground(x,z)-.45,z,8+rand()*7)
 }
 for(let i=-11;i<=11;i++){
  box(i*1.33,16.083,9,.028,.014,8,0x918879)
  box(i*1.33,16.083,-5,.028,.014,4,0x918879)
 }
 for(let j=0;j<9;j++)box(0,16.087,5+j,31,.018,.025,0x918879)
 for(let i=-5;i<=5;i++){
  const w=2*Math.sqrt(7.6**2-(i*1.35)**2)
  box(sx,8.646,sz+i*1.35,w,.012,.028,0x77523b)
 }
 for(let j=0;j<58;j++){
  const x=-281+rand()*192,z=33+rand()*66
  if(!nearPath(x,z,5)&&Math.hypot(x-sx,z-sz)>34&&!(x< -210&&z>70))tree(x,ground(x,z),z,4+rand()*5)
 }
 for(const [x,z] of [[-280,93],[-240,104],[-226,91],[-212,80],[-23,-13],[17,-10],[22,6],[-27,12]])pine(x,ground(x,z),z,6)
}
