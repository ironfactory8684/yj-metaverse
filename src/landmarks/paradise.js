import * as T from '../../node_modules/three/build/three.module.js'
import {cityNight} from '../environment/city-lights.js'
import {hotel,place,wings,centre,lobby,paradiso,office,pools,roof,chroma,square,grounds,parts,inside,laneDistance} from './paradise-layout.js'
const {sin,cos,PI,hypot,max,min,abs,round,exp,atan2}=Math
const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const random=n=>{const s=sin(n*91.17+4.1)*43758.5453;return s-Math.floor(s)}
const stone='#d3c8b7',dark='#23282e'

export function paradise(scene){
 const g=new T.Group(),glowing=[],boxes=[],o=new T.Object3D()
 scene.add(g)
 function box(x,y,z,w,h,d,color,a=0){
  o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(w,h,d);o.updateMatrix()
  boxes.push([o.matrix.clone(),new T.Color(color)])
 }
 // Paint colour and night lighting together. Sizes are metres, y runs upwards.
 function skin(w,h,ppm,paint,{glow=1,repeat=false,...options}={}){
  const [c,e]=[0,1].map(()=>{
   const canvas=document.createElement('canvas')
   canvas.width=min(2048,round(w*ppm));canvas.height=min(1024,round(h*ppm))
   return canvas.getContext('2d')
  })
  const sx=c.canvas.width/w,sy=c.canvas.height/h
  const rect=(pen,color,x,y,W,H)=>{pen.fillStyle=color;pen.fillRect(x*sx,(h-y-H)*sy,W*sx,H*sy)}
  rect(e,'#000',0,0,w,h)
  paint((...p)=>rect(c,...p),(...p)=>rect(e,...p),c,e,sx,sy)
  const [map,emissiveMap]=[c,e].map(pen=>{
   const t=new T.CanvasTexture(pen.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
   if(repeat)t.wrapS=T.RepeatWrapping
   return t
  })
  const mat=new T.MeshStandardMaterial({map,emissiveMap,emissive:0xffffff,emissiveIntensity:0,roughness:.75,...options})
  glowing.push([mat,glow])
  return mat
 }
 const plain=(color,options)=>new T.MeshStandardMaterial({color,roughness:.8,...options})
 // Quads are listed from the outside: bottom left, bottom right, top right, top left.
 const bags=new Map()
 function quad(mat,a,b,c,d,u0=0,u1=1,v0=0,v1=1){
  if(!bags.has(mat))bags.set(mat,{p:[],t:[]})
  const {p,t}=bags.get(mat)
  p.push(...a,...b,...c,...a,...c,...d)
  t.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)
 }
 const positive=ring=>ring.reduce((s,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u},0)>0?ring:[...ring].reverse()
 function edges(ring){
  ring=positive(ring)
  return ring.map((b,i)=>{
   const a=ring[(i+1)%ring.length],l=hypot(a[0]-b[0],a[1]-b[1])
   // Seen from outside the wall runs from a on the left to b on the right.
   return {a,b,l,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l}
  }).filter(e=>e.l>.05).map(e=>({...e,nx:-e.dz,nz:e.dx,yaw:atan2(-e.dz,e.dx)}))
 }
 const on=(e,s,out=0)=>[e.a[0]+e.dx*s+e.nx*out,e.a[1]+e.dz*s+e.nz*out]
 function flat(ring,y,mat){
  ring=positive(ring)
  const pts=ring.map(p=>new T.Vector2(...p))
  if(!bags.has(mat))bags.set(mat,{p:[],t:[]})
  const {p,t}=bags.get(mat)
  for(const tri of T.ShapeUtils.triangulateShape(pts,[]))for(const k of [...tri].reverse()){
   p.push(ring[k][0],y,ring[k][1]);t.push(ring[k][0]/8,ring[k][1]/8)
  }
 }
 function prism(ring,h,mat,{bays=4,pitch=3.6,base=0,cap=0xc9bfae,top=gravel}={}){
  for(const e of edges(ring)){
   const n=max(1,round(e.l/pitch))/bays
   quad(mat,[e.a[0],base,e.a[1]],[e.b[0],base,e.b[1]],[e.b[0],h,e.b[1]],[e.a[0],h,e.a[1]],0,n)
   const [x,z]=on(e,e.l/2,-.1)
   box(x,h+.25,z,e.l+.7,.9,.7,cap,e.yaw)
  }
  flat(ring,h,top)
 }
 function sign(text,[x,z],y,yaw,w,h,color,font='600'){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=max(64,round(1024*h/w))
  const c=canvas.getContext('2d')
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font=`${font} ${canvas.height*.8}px "Avenir Next",Futura,sans-serif`
  c.fillText(text,512,canvas.height*.54,1010)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}))
  m.position.set(x,y,z);m.rotation.y=yaw;g.add(m)
 }
 function masonry(draw,w,h,color=stone){
  draw(color,0,0,w,h)
  for(let y=0,j=0;y<h;y+=.9,j++){
   for(let x=j%2?-.9:0,i=0;x<w;x+=1.8,i++)draw(['#fff','#8a745a','#ffeed8'][(i*5+j*3)%3]+'16',x,y,1.76,.87)
   draw('#6b5f5030',0,y,w,.05)
  }
 }
 const warm=i=>['#ffc477','#ffb25c','#ffd9a0'][Math.floor(random(i)*3)]
 function window(draw,light,x,y,w,h,i,odds=.45,frame='#8d806d'){
  draw(frame,x-.14,y-.14,w+.28,h+.28);draw(dark,x,y,w,h)
  draw('#56697a',x+.08,y+h*.42,w-.16,h*.55);draw('#8ea6b655',x+.08,y+h*.7,w*.45,h*.26)
  draw('#181b1f',x+w/2-.04,y,.08,h)
  if(random(i)<odds)light(warm(i),x+.08,y+.1,w-.16,h-.2)
 }
 const turf=skin(16,16,16,d=>{
  d('#6d8749',0,0,16,16)
  for(let i=0;i<2600;i++)d(['#5b7540aa','#7d9655aa','#657f44aa'][i%3],random(i)*16,random(i+.5)*16,.1+random(i+.2)*.3,.12)
 },{glow:0,repeat:true,roughness:1})
 turf.map.wrapT=T.RepeatWrapping
 const gravel=plain(0x82858a),green=plain(0x687f4b),deck=plain(0xb9ab95)

 // Guest wings: paired storeys between stone piers under a dark crown.
 const bay=3.75
 const wing=skin(bay*4,37,26,(d,l)=>{
  masonry(d,15,37)
  for(let i=0;i<4;i++){
   const x=i*bay
   window(d,l,x+.8,1,bay-1.6,6,i,.9)
   d('#3a3f46',x+.62,9.4,bay-1.24,20.4)
   for(let f=0;f<6;f++){
    window(d,l,x+.75,9.7+f*3.4,bay-1.5,2.95,i*13+f*7,.45,'#3a3f46')
    if(f&&f%2===0)d('#b5a893',x+.62,9.3+f*3.4,bay-1.24,.26)
   }
   l('#a9764255',x,8.6,.6,20)
  }
  d('#e5dccd',0,8,15,.8);d('#e5dccd',0,30.2,15,.75)
  d('#35373c',0,31,15,6)
  for(let x=0;x<15;x+=.75)d('#5a5a5c',x,31,.09,6)
  l('#7d522c',0,31,15,.7)
 },{repeat:true})
 const middle=skin(bay*4,33,26,(d,l)=>{
  masonry(d,15,33,'#e4e0d7')
  for(let i=0;i<4;i++){
   const x=i*bay
   window(d,l,x+.8,1,bay-1.6,6,i+40,.9)
   for(let f=0;f<4;f++)window(d,l,x+1.05,9.8+f*3.3,1.65,1.75,i*11+f*5+3)
   window(d,l,x+.85,23.8,bay-1.7,6.4,i+80,.9)
   l('#c49a6a66',x+3.2,23.2,1.1,8)
  }
  d('#f5f1e9',0,22.5,15,.6);d('#f5f1e9',0,31.2,15,1.8)
 },{repeat:true})
 const low=skin(16,14,34,(d,l)=>{
  masonry(d,16,14)
  for(let i=0;i<4;i++){
   window(d,l,i*4+.8,1,2.4,8.2,i+20,.85)
   d('#a79b88',i*4+.8,5.1,2.4,.3)
  }
  d('#a3937e',0,10.6,16,.2);d('#e3dacb',0,12.9,16,1.1)
  l('#8b5f3466',0,0,16,.7)
 },{repeat:true})
 for(const p of wings){
  prism(p,37,wing,{pitch:bay,cap:0x35373b})
  for(const e of edges(p)){
   const n=round(e.l/bay)
   for(let i=0;i<=n;i++){
    const [x,z]=on(e,e.l*i/n,.16);box(x,19.4,z,1.05,21.6,.7,0xd6cab8,e.yaw)
   }
   const [x,z]=on(e,e.l/2,.2);box(x,30.6,z,e.l+.6,.7,1,0xe2d8c8,e.yaw);box(x,8.4,z,e.l+.6,.6,.8,0xe2d8c8,e.yaw)
  }
  // Rows of solar panels fill the long roofs.
  const [a,b,c,d]=p
  for(let i=1;i<14;i++)for(const s of [.3,.7]){
   const t=i/14,x=mix(mix(a[0],b[0],t),mix(d[0],c[0],t),s),z=mix(mix(a[1],b[1],t),mix(d[1],c[1],t),s)
   const long=hypot(b[0]-a[0],b[1]-a[1])>hypot(d[0]-a[0],d[1]-a[1])
   if(long)box(x,37.8,z,4.6,.18,6,0x24385c,-atan2(b[1]-a[1],b[0]-a[0]))
  }
 }
 // The north and south wings list a short side first; panel them separately.
 for(const p of wings.slice(1)){
  const [a,b,c,d]=p,yaw=-atan2(c[1]-b[1],c[0]-b[0])
  for(let i=1;i<13;i++)for(const s of [.3,.7]){
   const t=i/13,x=mix(mix(a[0],d[0],t),mix(b[0],c[0],t),s),z=mix(mix(a[1],d[1],t),mix(b[1],c[1],t),s)
   box(x,37.8,z,4.4,.18,6,0x24385c,yaw)
  }
 }
 prism(centre,33,middle,{pitch:bay,cap:0xeee9df})
 for(const [x,z,w,d] of [[-3950,5849,26,8],[-3903,5868,8,14],[-3896,5822,9,16]])box(x,34.5,z,w,3,d,0x73767a)
 for(const e of edges(centre)){
  if(e.l<12)continue
  for(let i=1,n=round(e.l/bay);i<n;i++){const [x,z]=on(e,e.l*i/n,.12);box(x,27,z,.8,7.8,.5,0xf0ece3,e.yaw)}
 }
 // Tall patterned panels mark the joints between the centre and the wings.
 for(const [x,z,yaw,colors] of [[-3970,5859.5,0,['#8d3f58','#d79aa6','#e9c6c4']],[-3893,5886.5,1.03,['#b98427','#eccd77','#7b5c2c']],[-3885.5,5795.5,1.08,['#3f7fa0','#b9dbe6','#5fa3bd']]]){
  const mat=skin(7.5,30,24,(d,l,c,e,sx,sy)=>{
   for(const pen of [c,e])for(let j=0;j<10;j++)for(let i=0;i<4;i++){
    pen.fillStyle=colors[(i*2+j)%3];pen.beginPath()
    const X=i*2.5,Y=j*3
    pen.moveTo(X*sx,Y*sy);pen.lineTo((X+1.25)*sx,(Y+3)*sy);pen.lineTo((X-1.25)*sx,(Y+3)*sy);pen.fill()
    pen.fillStyle=colors[(i+j*2+1)%3]
    pen.beginPath();pen.moveTo(X*sx,Y*sy);pen.lineTo((X+2.5)*sx,Y*sy);pen.lineTo((X+1.25)*sx,(Y+3)*sy);pen.fill()
   }
  },{glow:.7})
  box(x,17.5,z,8.4,35,2.6,0xe7e2d8,yaw)
  const m=new T.Mesh(new T.PlaneGeometry(7.5,30),mat)
  m.position.set(x+1.36*sin(yaw),19,z+1.36*cos(yaw));m.rotation.y=yaw;g.add(m)
 }
 {
  // Rooftop lettering faces the arrival court and the pool terrace.
  const north=edges(wings[0]).find(e=>e.l>70&&e.nz<0),west=edges(wings[2]).find(e=>e.l>70&&e.nx<0)
  for(const e of [north,west])sign('PARADISE CITY',on(e,e.l-17,.5),34.2,atan2(e.nx,e.nz),24,2.9,'#f6efe2')
 }

 // Lobby and the broad bronze porte-cochere across both arrival lanes.
 prism(lobby,12.8,low,{pitch:4})
 const doors=skin(30,9,34,(d,l)=>{
  d('#3b2e25',0,0,30,9);l('#ffc988',0,0,30,8.6)
  for(let i=0;i<10;i++){d('#c89b62',i*3+.12,.1,2.76,8.6);d('#ecd0a2',i*3+.3,3.4,2.4,5.1);d('#463830',i*3+1.46,.1,.08,3.2)}
  d('#5b4635',0,3.15,30,.22)
 },{glow:1.1,roughness:.3})
 const local=(u,v,y)=>{const [x,z]=place(u,v);return [x,y,z]}
 function court(u,y,v,w,h,d,color){const [x,z]=place(u,v);box(x,y,z,w,h,d,color,hotel.a)}
 quad(doors,local(-15,.22,0),local(15,.22,0),local(15,.22,9),local(-15,.22,9))
 const ceiling=skin(40,34,16,(d,l)=>{
  d('#cdbfa9',0,0,40,34)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   d('#f7ead2',i*10+1.4,j*11+1.6,7.2,8.2);d('#e7d3b3',i*10+2.4,j*11+2.6,5.2,6.2);l('#ffd9a4',i*10+2.4,j*11+2.6,5.2,6.2)
  }
 },{glow:1.2})
 quad(ceiling,local(-20,.5,7),local(20,.5,7),local(20,35,7),local(-20,35,7))
 for(const v of [.6,35.2])court(0,7.7,v,41.4,1.6,.6,0x2f2723)
 for(const u of [-20.4,20.4])court(u,7.7,17.9,.6,1.6,35.2,0x2f2723)
 {
  const bronze=plain(0x453a33,{roughness:.5,metalness:.35}),y=8.5,h=10.4
  const c=[[-20.7,.2],[20.7,.2],[20.7,35.6],[-20.7,35.6]],r=[[-9,12],[9,12],[9,24],[-9,24]]
  const at=(p,q)=>local(p[0],p[1],q)
  quad(bronze,at(c[3],y),at(c[2],y),at(r[2],h),at(r[3],h));quad(bronze,at(c[2],y),at(c[1],y),at(r[1],h),at(r[2],h))
  quad(bronze,at(c[1],y),at(c[0],y),at(r[0],h),at(r[1],h));quad(bronze,at(c[0],y),at(c[3],y),at(r[3],h),at(r[0],h))
  quad(bronze,at(r[3],h),at(r[2],h),at(r[1],h),at(r[0],h))
 }
 const lantern=skin(1,1,8,(d,l)=>{d('#fff1d5',0,0,1,1);l('#ffdca4',0,0,1,1)},{glow:1.5})
 for(const u of [-17,-9.5,9.5,17])for(const v of [4,22,33]){
  court(u,3.5,v,1.7,7,1.7,0xd2c3ac);court(u,.35,v,2,.7,2,0x4b4038)
  for(const s of [-1,1])quad(lantern,local(u-.24,v+.9*s,2.6),local(u+.24,v+.9*s,2.6),local(u+.24,v+.9*s,5),local(u-.24,v+.9*s,5))
 }

 // Fountain basin, then a stepped cascade that greets cars from the road.
 const water=plain(0x397f9c,{roughness:.12,metalness:.15,emissive:0x1450d8,emissiveIntensity:0,side:T.DoubleSide});glowing.push([water,1.2])
 const oval=(r,R,y)=>Array.from({length:48},(_,i)=>place(1+r*cos(i*PI/24),70+R*sin(i*PI/24)))
 flat(oval(9.6,16.6),.5,water)
 for(let i=0;i<48;i++){
  const a=i*PI/24,[x,z]=place(1+10*cos(a),70+17*sin(a)),t=atan2(17*cos(a),-10*sin(a))
  box(x,.35,z,hypot(17*cos(a),10*sin(a))*PI/24+.2,.7,.8,0xd8cebf,hotel.a-t)
 }
 const jets=[]
 for(let i=0;i<30;i++){const a=i*PI/15;jets.push([1+7*cos(a),70+13*sin(a),2.6])}
 for(let i=0;i<7;i++)jets.push([1,61+3*i,5.5-abs(i-3)*.6])
 {
  const spray=new T.InstancedMesh(new T.CylinderGeometry(.03,.09,1,6,1,true),new T.MeshStandardMaterial({color:0xeaf6fb,transparent:true,opacity:.7,depthWrite:false,emissive:0x5aa8ff,emissiveIntensity:0}),jets.length)
  jets.forEach(([u,v,h],i)=>{const [x,z]=place(u,v);o.position.set(x,.5+h/2,z);o.rotation.set(0,0,0);o.scale.set(1,h,1);o.updateMatrix();spray.setMatrixAt(i,o.matrix)})
  glowing.push([spray.material,1]);g.add(spray)
 }
 const falls=skin(20,1.2,40,(d,l)=>{
  d('#2f3336',0,0,20,1.2)
  for(let i=0;i<150;i++){const x=random(i)*20;d(random(i+9)>.5?'#dcebf080':'#83979e80',x,random(i+4)*.5,.05+random(i+2)*.1,.7);l('#2f6fb060',x,0,.08,1)}
 },{roughness:.25})
 for(let i=0;i<5;i++){
  const v=95+i*2,h=5.4-i*1.08
  court(1,h/2,v,20,h,2,0x45494a)
  quad(falls,local(-9,v+1.02,h-1.08),local(11,v+1.02,h-1.08),local(11,v+1.02,h),local(-9,v+1.02,h))
  for(const s of [-1,1]){court(1+s*11.3,h/2+.2,v,2.6,h+.4,2.05,0xe0d8ca);court(1+s*11.3,h+.75,v,1.7,.8,1.4,0x4d6b3a)}
 }
 sign('PARADISE HOTEL & RESORT',place(1,96.3),6.1,hotel.a,17,1.15,'#e8c987')
 for(const u of [-9,1,11]){court(u,.4,110,2,.8,2,0xd9cfbd);court(u,1.15,110,3,.7,3,0xe6decf);court(u,1.7,110,2.3,.6,2.3,0x587a41)}
 for(const s of [-1,1]){court(1+s*30,2.3,46,.18,4.6,.18,0x303236);court(1+s*30,4.6,46,.5,.5,.5,0xffeccb)}

 // Convention hall, the dining crescent and the casino with its raised pools.
 prism(parts.convention,14,low,{pitch:4})
 box(-3838,15.6,5735,48,2.6,28,0x9a9994);box(-3896,15.2,5712,16,1.8,20,0x8a8c8d,.5)
 box(-3798,9,5771,8,18,8,0xd8cebe)
 prism(parts.terrace,9,low,{pitch:4,top:green})
 for(const e of edges(parts.terrace))for(let s=4;s<e.l-3;s+=8){const [x,z]=on(e,s,-2.6);box(x,9.8,z,4.6,1.3,1.6,0x55723f,e.yaw)}
 prism(parts.casino,7,low,{pitch:4,top:deck})
 prism(office,14,low,{pitch:4,base:7,cap:0x3b3835})
 const pool=plain(0x43bfc9,{roughness:.1,emissive:0x24b8c4,emissiveIntensity:0});glowing.push([pool,.9])
 for(const p of pools){
  flat(p,7.12,pool)
  for(const e of edges(p)){const [x,z]=on(e,e.l/2,.3);box(x,7.12,z,e.l+.6,.24,.7,0xf0eadc,e.yaw)}
 }
 for(let i=0;i<7;i++){
  const x=-4029+i*8.2
  box(x,9.6,5868,6.6,.3,5,0xede3d1)
  for(const s of [-1,1])box(x+s*3,8.3,5870,.3,2.6,.3,0xcfc2ad)
  box(x,7.6,5868,4.6,.7,3,0xe8dcc5)
 }
 for(let i=0;i<16;i++){const x=-3989.5+(i%2)*4,z=5888+Math.floor(i/2)*3.6;box(x,7.4,z,2,.35,.8,0xf5f1e7);if(i%4===0)box(x+2,9.4,z,2.6,.15,2.6,0xf8f6ef)}
 // Circular roof garden beside the pools.
 const disc=(r,y,mat)=>flat(Array.from({length:40},(_,i)=>[-3938+r*cos(i*PI/20),5903+r*sin(i*PI/20)]),y,mat)
 disc(21,7.06,turf);disc(14,7.1,deck);disc(11,7.14,turf);disc(4,7.18,deck)
 for(let i=0;i<40;i++){const a=i*PI/20;if(i%10>1)box(-3938+17*cos(a),7.6,5903+17*sin(a),2.5,1.1,1.1,0x4f6d39,-a-PI/2)}
 for(let i=0;i<8;i++){const a=i*PI/4;box(-3938+3.2*cos(a),9.2,5903+3.2*sin(a),.5,4.2,.5,0xe6ddcd)}
 box(-3938,11.5,5903,7.4,.6,7.4,0xe6ddcd)

 // Plaza buildings around a covered square. Two glazed corners stay open below.
 prism(parts.plaza,13,low,{pitch:4,top:green});prism(parts.gallery,13,low,{pitch:4,top:green})
 const boutique=skin(18,20,30,(d,l,c,e,sx,sy)=>{
  masonry(d,18,20,'#cbbba6')
  for(let i=0;i<5;i++){
   const x=i*3.6+.9
   for(const [y,h] of [[6.4,3.6],[10.8,1.8],[13.5,1.8],[16.2,1.8]])window(d,l,x,y,1.8,h,i*9+y)
   for(const [pen,color] of [[c,'#1f2225'],[e,'#ffc67a']]){
    pen.fillStyle=color;pen.beginPath();pen.arc((x+.9)*sx,(20-3.2)*sy,1.15*sx,PI,0);pen.lineTo((x+2.05)*sx,20*sy);pen.lineTo((x-.25)*sx,20*sy);pen.fill()
   }
  }
  d('#e6dccb',0,5.2,18,.4);d('#8d7f6b',0,18.9,18,1.1)
 },{repeat:true})
 prism(paradiso,20,boutique,{bays:5,pitch:3.6})
 {
  // Glass bay with the clock face on the square.
  const e=edges(paradiso).find(e=>e.l>100&&e.nz>0),[x,z]=on(e,26,.5),yaw=atan2(e.nx,e.nz)
  box(x,10.3,z,9,18.6,1.2,0x25292d,yaw)
  const mat=skin(8,17.6,40,(d,l,c,pen,sx,sy)=>{
   d('#38505f',0,0,8,17.6);l('#5b4630',0,0,8,17.6)
   for(let i=0;i<=5;i++)d('#15181b',i*1.6-.04,0,.08,17.6)
   for(let i=0;i<=8;i++)d('#15181b',0,i*2.2-.04,8,.08)
   for(const q of [c,pen]){
    q.strokeStyle='#eadfc8';q.lineWidth=.12*sx;q.beginPath();q.arc(4*sx,6*sy,2.2*sx,0,PI*2);q.stroke()
    for(let i=0;i<12;i++){const a=i*PI/6;q.beginPath();q.moveTo((4+1.7*cos(a))*sx,(6+1.7*sin(a))*sy);q.lineTo((4+2.1*cos(a))*sx,(6+2.1*sin(a))*sy);q.stroke()}
    q.beginPath();q.moveTo(4*sx,4.6*sy);q.lineTo(4*sx,6*sy);q.lineTo(5*sx,6.6*sy);q.stroke()
   }
   d('#d8a964',1.2,0,5.6,3.6);l('#ffcf8d',1.2,0,5.6,3.6)
  },{glow:.9,roughness:.3})
  const [X,Z]=on(e,26,1.12),m=new T.Mesh(new T.PlaneGeometry(8,17.6),mat);m.position.set(X,9.8,Z);m.rotation.y=yaw;g.add(m)
 }
 {
  const e=edges(parts.gallery).sort((a,b)=>b.l-a.l)[0]
  sign('PARADISE CITY',on(e,e.l-19,.16),11.6,atan2(e.nx,e.nz),22,2.1,'#40392f')
 }
 const glass=skin(12,12,40,(d,l)=>{
  d('#6f98ad',0,0,12,12);d('#a9cbd855',0,7,12,5);for(let i=0;i<4;i++)l(['#c98f4b','#a8733a','#8a5c30','#6e4a2a'][i],0,i*3,12,3)
  for(const q of [d,l]){for(let i=0;i<=6;i++)q('#20262a',i*2-.06,0,.12,12);for(let i=0;i<=4;i++)q('#20262a',0,i*3-.06,12,.12)}
 },{repeat:true,roughness:.18,metalness:.25,glow:.8,side:T.DoubleSide})
 // Folded bojagi roof. Corners alternately lift and dip around an off-centre peak.
 const lift=[20,21.5,24,20.6,24,27.5,21,25.5,20,26,20.4],peak=[-3719,33,5846]
 const cloth=skin(110,110,9,(d,l)=>{
  d('#d5d5d0',0,0,110,110)
  for(let j=0;j<37;j++)for(let i=0;i<22;i++){
   const n=i*37+j*13,w=3+random(n)*3
   d(['#eceae3','#c8c9c5','#dedcd3','#bfc3c3','#e6dfcd'][Math.floor(random(n+1)*5)],i*5+random(n)*1.4,j*3,w,2.9)
   if(random(n+7)>.93)d('#59666c',i*5+1,j*3+.6,1.2,1.2)
  }
 },{glow:0,roughness:.5,metalness:.2})
 const soffit=plain(0x8b8077,{side:T.DoubleSide,emissive:0x805030,emissiveIntensity:0});glowing.push([soffit,.18])
 {
  const ring=positive(roof),heights=positive(roof)===roof?lift:[...lift].reverse(),p=[],t=[],q=[]
  const uv=(x,z)=>[(x+3780)/140,(z-5790)/140]
  const inner=ring.map(([x,z],i)=>[mix(peak[0],x,.84),heights[i]-1.6,mix(peak[2],z,.84)])
  ring.forEach(([x,z],i)=>{
   const j=(i+1)%ring.length,[X,Z]=ring[j],a=[x,heights[i],z],b=[X,heights[j],Z]
   p.push(...peak,...b,...a);t.push(...uv(peak[0],peak[2]),...uv(X,Z),...uv(x,z))
   // Deep folded eave, then clear glazing down to the stone blocks.
   q.push(...a,...b,...inner[j],...a,...inner[j],...inner[i],...inner[i],...inner[j],peak[0],27,peak[2])
   const l=hypot(X-x,Z-z)*.84,[c,d]=[inner[i],inner[j]]
   quad(glass,[d[0],13,d[2]],[c[0],13,c[2]],c,d,0,round(l/2)/6)
  })
  for(const [data,mat,uvs] of [[p,cloth,t],[q,soffit]]){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
   if(uvs)geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
   geo.computeVertexNormals()
   const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m)
  }
  for(const [x,z] of [[-3719,5846],[-3745,5842],[-3697,5862],[-3702,5826]])box(x,13,z,1.1,26,1.1,0xe3ddd2)
 }
 for(const [a,b] of [[[-3694,5794.6],[-3716.6,5794.4]],[[-3683.9,5903.5],[-3669.8,5905]]]){
  const l=hypot(a[0]-b[0],a[1]-b[1]),yaw=-atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  quad(glass,[a[0],5.4,a[1]],[b[0],5.4,b[1]],[b[0],19.5,b[1]],[a[0],19.5,a[1]],0,l/12)
  box(x,5,z,l,1.7,1.3,0x26221f,yaw)
  for(let i=0;i<=6;i++)box(mix(a[0],b[0],i/6),2.2,mix(a[1],b[1],i/6),.25,4.4,.35,0xb18e5a,yaw)
 }
 sign('PARADISE CITY  PLAZA',[-3705,5793.7],5,PI,13,1.1,'#f5e3bd')

 // Glazed footbridge from the station over the ring road.
 const route=[[-3642.9,5861.2],[-3628,5852.2],[-3615.8,5846.1],[-3583.3,5837.6]]
 for(let i=1;i<route.length;i++){
  const [a,b]=[route[i-1],route[i]],l=hypot(b[0]-a[0],b[1]-a[1]),yaw=-atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  box(x,6,z,l+1,.7,5.4,0xe9e9e6,yaw);box(x,10,z,l+1,.6,5.8,0xe9e9e6,yaw)
  const nx=sin(yaw)*2.5,nz=cos(yaw)*2.5
  for(const s of [-1,1])quad(glass,[a[0]+s*nx,6.3,a[1]+s*nz],[b[0]+s*nx,6.3,b[1]+s*nz],[b[0]+s*nx,9.8,b[1]+s*nz],[a[0]+s*nx,9.8,a[1]+s*nz],0,l/12)
  if(i>1)box(a[0],2.8,a[1],1.3,5.6,1.3,0xdadad6)
 }

 // The Imprint: windowless GFRC skins, embossed with the neighbouring facades
 // and pulled up like cloth at each entrance.
 function panels(d,w,h,color,line='#8f959b'){
  d(color,0,0,w,h)
  for(let x=0,i=0;x<w;x+=2,i++)for(let y=0,j=0;y<h;y+=2,j++)if(random(i*31+j)>.6)d('#00000009',x,y,2,2)
  for(let x=0;x<w;x+=2)d(line,x,0,.045,h)
  for(let y=0;y<h;y+=2)d(line,0,y,w,.045)
 }
 function emboss(d,x,y,w,h){
  d('#ffffffb0',x-.35,y-.35,w+.7,h+.7);d('#59616a80',x-.35,y-.35,w+.7,.24);d('#59616a80',x+w+.12,y-.35,.23,h+.7)
  d('#3f474f66',x,y,w,h);d('#ffffff55',x+.25,y+.25,w-.5,h-.5);d('#59616a80',x+w*.55,y,.08,h)
 }
 function courses(d,x0,w,h){
  for(let y=0,j=0;y<h;y+=.85,j++){
   d('#6f777f70',x0,y,w,.07)
   for(let x=x0+(j%2)*1.1;x<x0+w;x+=2.2)d('#6f777f70',x,y,.07,.85)
  }
 }
 const uplight=(l,w,h,color)=>{for(let i=0;i<16;i++)l(color+round(190*(1-i/16)**1.5+18).toString(16).padStart(2,'0'),0,i*h/16,w,h/16+.02)}
 // Resample a polyline and give each point a smoothed outward normal.
 function curve(points,step=.7){
  const s=[0];for(let i=1;i<points.length;i++)s.push(s[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
  const l=s.at(-1),n=Math.ceil(l/step)
  const at=d=>{let i=1;while(i<s.length-1&&s[i]<d)i++;const t=(d-s[i-1])/(s[i]-s[i-1]);return [mix(points[i-1][0],points[i][0],t),mix(points[i-1][1],points[i][1],t)]}
  return Array.from({length:n+1},(_,i)=>{
   const d=l*i/n,[a,b]=[at(max(0,d-1.5)),at(min(l,d+1.5))],m=hypot(b[0]-a[0],b[1]-a[1])
   return {d,f:i/n,l,p:at(d),n:[-(b[1]-a[1])/m,(b[0]-a[0])/m]}
  })
 }
 function drape(path,height,opening,mat,tall,normal){
  const pos=[],uv=[],index=[],rows=44
  path.forEach((q,i)=>{
   const {rise,pull}=opening?.(q.d,q.l)??{rise:0,pull:0},h=height(q.f),n=normal?.(q)??q.n
   for(let j=0;j<=rows;j++){
    // Pack rows near the hem, where the folds are.
    const y=mix(rise,h,(j/rows)**1.5),e=y-rise
    const out=pull*(1.5*exp(-e/3.5)+.5*sin(e*2.3+.8)*exp(-e/5))
    pos.push(q.p[0]+n[0]*out,y,q.p[1]+n[1]*out);uv.push(q.f,y/tall)
    if(i&&j){const k=i*(rows+1)+j,m=k-rows-1;index.push(m-1,k-1,k,m-1,k,m)}
   }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m)
 }
 const white=plain(0xdfe2e4)
 function lid(a,b,ha,hb){
  for(let i=1;i<=40;i++){
   const at=(path,f,h)=>{const q=path[round(f*(path.length-1))];return [q.p[0],h(f),q.p[1]]}
   const [s,t]=[(i-1)/40,i/40],[p,q,r,u]=[at(a,s,ha),at(a,t,ha),at(b,t,hb),at(b,s,hb)]
   quad(white,p,q,r,u)
  }
 }
 {
  const {n,e,s,w}=chroma,l=74
  const height=f=>25-5*smooth(0,.55,f)+2.3*exp(-(((f-.63)/.13)**2)) // f runs from the north corner
  const arch=(at,width)=>d=>{
   const t=d-at,k=t<0?max(0,1+t/(width*.68)):max(0,1-t/(width*.32)),r=k*k*(3-2*k)
   return {rise:5.6*r,pull:1.5*exp(-((t/(width*.62))**2))}
  }
  const gold='#f2b226'
  const goldSkin=skin(l,26,22,(d,light,c,pen)=>{
   panels(d,l,26,gold,'#8d6410')
   for(let i=0;i<52;i++){d('#dfe2e4',0,i*.5,17+3*i/52,.52);d('#8f959b88',0,i*.5,17+3*i/52,.03)}
   light('#6e4806',0,0,l,26)
   const {width:W,height:H}=pen.canvas,spot=pen.createRadialGradient(W*.56,H*.6,0,W*.56,H*.6,H*1.15)
   spot.addColorStop(0,'#eaa722');spot.addColorStop(1,'#eaa72200');pen.fillStyle=spot;pen.fillRect(0,0,W,H)
   uplight(light,18,26,'#e8dcc8')
  },{glow:.75,metalness:.12,roughness:.36})
  const pale=skin(72.4,26,22,(d,light)=>{panels(d,72.4,26,'#dfe2e4');uplight(light,72.4,26,'#ffe9cf')},{glow:.8,roughness:.6})
  const end=skin(31.8,26,44,(d,light)=>{
   panels(d,31.8,26,'#d9dcdf');courses(d,0,31.8,26)
   for(let i=0;i<4;i++){
    const x=16.7+i*3.9
    emboss(d,x,21.4,2.3,1.6);emboss(d,x,14.2,2.3,5);emboss(d,x,6,2.3,6.6)
   }
   for(let i=0;i<104;i++){const x=20.5-5.8*i/104;d(gold+'e8',0,i*.25,x,.26)}
   d('#6e4c0a',7,16,8.5,.18);d('#6e4c0a',7,1,.18,15)
   for(let x=0;x<14;x+=2.4)d('#6e4c0aa0',x,16,.1,9)
   for(const y of [19,22.5])d('#6e4c0aa0',0,y,14.5,.1)
   for(let i=0;i<7;i++)d('#4d3506',4.6,23+i*.22,9,.12)
   for(let i=0;i<14;i++)d('#4d3506',1,1+i*.42,4,.22)
   for(const x of [9,13]){d('#8c620d',x,1,2.4,7);d('#4d350680',x+.3,1,.1,7)}
   light('#8a5c08',0,0,15,26)
  },{glow:.7,metalness:.15,roughness:.5})
  const east=curve([s,e]),west=curve([n,w])
  drape(east,f=>height(1-f),arch(36,24),goldSkin,26)
  drape(west,height,arch(42,22),pale,26)
  drape(curve([e,n]),()=>25,null,end,26)
  drape(curve([w,s]),()=>height(1),null,pale,26)
  lid([...east].reverse(),west,height,height)
  const cave=(q,colors)=>{
   const mat=skin(22,8,24,(d,light,c,pen)=>{for(const k of [c,pen]){const r=k.createLinearGradient(0,0,k.canvas.width,k.canvas.height);colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v));k.fillStyle=r;k.fillRect(0,0,k.canvas.width,k.canvas.height)}},{glow:1.3,side:T.BackSide,roughness:.2,metalness:.4})
   const m=new T.Mesh(new T.BoxGeometry(22,6.8,5),mat);m.rotation.y=atan2(q.n[0],q.n[1]);m.position.set(q.p[0]-q.n[0]*2.6,3.4,q.p[1]-q.n[1]*2.6);g.add(m)
  }
  cave(east[round(33/.7)],['#1d1d20','#e6e6e6','#23262b','#c9a34a'])
  cave(west[round(40/.7)],['#ffb521','#ffd764','#f08a1d'])
  const near=(path,d,out)=>{const q=path.reduce((a,b)=>abs(a.d-d)<abs(b.d-d)?a:b);return [[q.p[0]+q.n[0]*out,q.p[1]+q.n[1]*out],atan2(q.n[0],q.n[1])]}
  let [p,yaw]=near(east,60,.45);sign('CHROMA',p,19.2,yaw,12,2.4,'#6b4a0c','300')
  ;[p,yaw]=near(west,12,.45);sign('CHROMA',p,5.6,yaw,9,1.8,'#41464b','300')
  // The gold spills over the terrace in front of the entrance.
  const spill=[],[ex,ez]=[.88,.476]
  for(let i=0;i<=20;i++){const t=i/20,q=east[round(mix(18,68,t)/.7)],r=1+15*sin(PI*t)**.6;spill.push([q.p[0]+ex*r,q.p[1]+ez*r])}
  flat([...spill,...[68,18].map(d=>east[round(d/.7)].p)],-.03,plain(0xcf9620,{roughness:.6}))
 }
 {
  const ring=parts.wonderbox,k=ring.findIndex(p=>p[0]===-3753.7)
  const outer=curve(ring.slice(0,k+1)),north=curve([ring[k],ring[k+1]]),inner=curve(ring.slice(k+1)),tail=curve([ring.at(-1),ring[0]])
  const high=f=>12+15*smooth(.2,1,f),low=f=>12+12.5*(1-smooth(0,.85,f))
  const corner=(()=>{const [a,b]=[outer.at(-1).n,north[0].n],l=hypot(a[0]+b[0],a[1]+b[1]);return [(a[0]+b[0])/l,(a[1]+b[1])/l]})()
  const toward=(n,d)=>{const t=1-smooth(0,14,d),x=mix(n[0],corner[0],t),z=mix(n[1],corner[1],t),l=hypot(x,z);return [x/l,z/l]}
  const hem=(d,width)=>{const t=max(0,1-d/width);return {rise:11*t**1.25,pull:smooth(0,1,1-d/(width*1.35))*1.25}}
  const tall=27
  const wall=l=>skin(l,tall,18,(d,light)=>{
   panels(d,l,tall,'#dcdfe2')
   for(let x=1;x<l;x+=5){d('#7b838b55',x,.6,.09,8);emboss(d,x+1.2,17.5,2.2,2.4)}
   for(const y of [9.2,10,14.8]){d('#5f676f88',0,y,l,.16);d('#ffffff88',0,y+.16,l,.2)}
   for(let x=0;x<l;x+=1.3)for(let y=10.6;y<14.6;y+=1.3)d('#7b838b44',x+(round(y/1.3)%2)*.65,y,.7,.1)
   uplight(light,l,tall,'#ffe6c4')
  },{glow:.85,roughness:.6})
  const face=skin(north[0].l,tall,44,(d,light,c,e,sx,sy)=>{
   const l=north[0].l
   d('#dcdfe2',0,0,l,tall);courses(d,0,l,tall)
   for(let i=0;i<8;i++){emboss(d,i*3.8+.8,20.6,2,3);emboss(d,i*3.8+.8,14,2,5)}
   c.strokeStyle='#666e76';c.lineWidth=.3*sx;c.fillStyle='#ccd0d4'
   c.beginPath();c.arc((l-2.6)*sx,(tall-7)*sy,1.8*sx,PI,0);c.lineTo((l-.8)*sx,tall*sy);c.lineTo((l-4.4)*sx,tall*sy);c.closePath();c.fill();c.stroke()
   uplight(light,l,tall,'#ffe6c4')
  },{glow:.85,roughness:.6})
  drape(outer,high,(d,l)=>hem(l-d,27),wall(outer[0].l),tall,q=>toward(q.n,q.l-q.d))
  drape(north,f=>mix(27,24.5,f),d=>hem(d,14),face,tall,q=>toward(q.n,q.d))
  const inside=wall(inner[0].l)
  drape(inner,low,null,inside,tall);drape(tail,()=>12,null,inside,tall)
  lid(outer,[...inner].reverse(),high,f=>low(1-f))
  // Mirrored glazing closes the lifted corner, behind the hem.
  const mirror=skin(10,10,40,(d,light,c,e)=>{
   d('#8fc4b6',0,0,10,10)
   for(let i=0;i<10;i++)for(let j=0;j<10;j++){d(['#a8d8cb','#5d9a8e','#c4e6de','#76b2a6'][Math.floor(random(i*17+j)*4)],i+.03,j+.03,.94,.94);light(`hsl(${i*32+j*9},95%,58%)`,i,j,1,1)}
  },{glow:1.1,roughness:.12,metalness:.35,side:T.DoubleSide})
  const a=outer.reduce((p,q)=>abs(q.l-q.d-26)<abs(p.l-p.d-26)?q:p).p,b=north.reduce((p,q)=>abs(q.d-14)<abs(p.d-14)?q:p),c=ring[k]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([a[0],0,a[1],b.p[0]+b.n[0]*.7,0,b.p[1]+b.n[1]*.7,c[0]+corner[0]*1.3,11.6,c[1]+corner[1]*1.3],3))
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.62,1],2));geo.computeVertexNormals()
  g.add(new T.Mesh(geo,mirror))
 }

 // Cimer spa: channel glass below white coursed stone, with a slender tower.
 const spa=skin(14,10,40,(d,l)=>{
  d('#dfe1df',0,0,14,10);d('#6fa798',0,.5,14,5.4);l('#3fa9b8',0,.5,14,5.4)
  for(let x=0;x<14;x+=.35)d('#3f7568',x,.5,.05,5.4)
  for(let y=1.4;y<5.9;y+=.9)d('#4b827566',0,y,14,.05)
  for(let y=6;y<10;y+=.5)d('#9a9f9f66',0,y,14,.04)
 },{repeat:true,roughness:.45})
 prism(parts.cimer,10,spa,{cap:0xe9ebea,top:deck})
 const fin=[[-3774.9,5994.5],[-3770.8,5986.5],[-3775.8,5983.8],[-3780.4,5992.3]]
 const block=skin(8,20,36,(d,l)=>{
  d('#e6e7e5',0,0,8,20)
  for(let y=0,j=0;y<20;y+=.5,j++){d('#a7abab99',0,y,8,.04);for(let x=(j%2)*.5;x<8;x+=1)d('#a7abab99',x,y,.04,.5)}
  uplight(l,8,20,'#e6f1ff')
 },{glow:.6})
 prism(fin,20,block,{bays:1,pitch:8,cap:0xeceeec,top:white})
 {
  const e=edges(fin).reduce((a,b)=>b.nz<a.nz?b:a),[x,z]=on(e,e.l/2,.1);box(x,1.9,z,3.2,3.8,.3,0x1d2123,e.yaw)
  const f=edges(parts.cimer).filter(e=>e.nz<0).sort((a,b)=>b.l-a.l)[0]
  sign('cimer',on(f,8,.7),1.9,atan2(f.nx,f.nz),8.5,3,'#fafafa','800')
 }
 box(-3803,12.2,6022,34,4.4,20,0xe3e5e3,-.49);box(-3800,14.5,6021,30,.3,15,0x77adb5,-.49)
 const grey=skin(16,14,34,(d,l)=>{
  d('#646b73',0,0,16,14);for(let x=0;x<16;x+=2)d('#474d54',x,0,.07,14);for(let y=0;y<14;y+=2.8)d('#474d54',0,y,16,.07)
  l('#3a4a66',0,0,16,1.2)
 },{repeat:true})
 prism(parts.studio,14,grey,{cap:0xd9dadb,top:white})
 prism(parts.parking,7,low,{pitch:4})

 // Lawns, paving and planting. Existing road surfaces remain on top.
 const paving=skin(8,8,48,(d)=>{
  d('#aaa8a3',0,0,8,8)
  for(let i=0;i<8;i++)for(let j=0;j<16;j++)d(['#b8b5af','#a19f9b','#aeaca7','#96959280'][Math.floor(random(i*19+j*7)*4)],i+.02,j*.5+.02,.96,.46)
 },{glow:0})
 paving.map.wrapS=paving.map.wrapT=T.RepeatWrapping
 flat(grounds,-.17,turf)
 flat(square,-.09,paving);flat(roof,-.08,paving)
 flat([[-26,-2],[26,-2],[26,42],[-26,42]].map(p=>place(...p)),-.09,paving)
 flat([[-3716,5796],[-3693,5796],[-3664,5742],[-3682,5734]],-.1,paving)
 const solids=[...Object.values(parts),...wings,centre,lobby,paradiso,roof,square,Object.values(chroma)]
 const trees=[]
 for(let x=-4066,i=0;x<-3520;x+=9.5)for(let z=5640;z<6100;z+=9.5,i++){
  const u=x+7*random(i),v=z+7*random(i+5000),[a,b]=[u-hotel.x,v-hotel.z]
  const p=a*cos(hotel.a)-b*sin(hotel.a),q=a*sin(hotel.a)+b*cos(hotel.a)
  if(!inside(u,v,grounds)||solids.some(r=>inside(u,v,r)||[[-3,0],[3,0],[0,-3],[0,3]].some(([m,n])=>inside(u+m,v+n,r)))||laneDistance(u,v)<3.4)continue
  if(abs(p)<16&&q>-6&&q<92||abs(p)<28&&q<46&&q>-6||abs(p-1)<17&&q>92&&q<135)continue
  // Keep the event lawns by the plaza and Chroma open, as built.
  if(u>-3735&&v>5925||inside(u,v,[[-3718,5796],[-3690,5796],[-3660,5742],[-3684,5732]])||u>-3762&&u<-3660&&v<5796&&random(i)<.86)continue
  if(random(i+900)<.78)trees.push([u,v,i])
 }
 for(const u of [-14,-10,12,16])for(const v of [90,94])trees.push([...place(u,v),round(u+v)])
 {
  const crown=new T.IcosahedronGeometry(1,1),foliage=new T.InstancedMesh(crown,new T.MeshStandardMaterial({flatShading:true,roughness:.95}),trees.length*4)
  trees.forEach(([x,z,i],k)=>{
   const pine=i%3>0,h=(pine?5.4:3.6)+2.2*random(i)
   box(x,h/2,z,.28,h,.28,pine?0x8a5a40:0x5f4b3c)
   for(let j=0;j<4;j++){
    const a=j*2.2+i,r=pine?1.5:.9
    o.position.set(x+r*cos(a)*(j>0),h+(pine?j*.45:j*.75),z+r*sin(a)*(j>0));o.rotation.set(0,a,0)
    if(pine)o.scale.set(1.9-j*.16,.72,1.8-j*.14);else o.scale.setScalar(1.75-j*.2)
    o.updateMatrix();foliage.setMatrixAt(k*4+j,o.matrix)
    foliage.setColorAt(k*4+j,new T.Color((pine?[0x2f4a2c,0x3a5734,0x456339,0x4d6b3d]:[0x4b6a35,0x587a3e,0x668646,0x72904e])[j]))
   }
  })
  foliage.castShadow=true;foliage.receiveShadow=true;g.add(foliage)
 }

 for(const [mat,{p,t}] of bags){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(t,2))
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m)
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.8}),boxes.length)
 boxes.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 batch.castShadow=batch.receiveShadow=true;g.add(batch)
 g.userData.tick=()=>{for(const [mat,k] of glowing)mat.emissiveIntensity=k*cityNight.value}
 return g
}
