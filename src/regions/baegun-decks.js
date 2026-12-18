import * as T from '../../node_modules/three/build/three.module.js'

// Dark timber balustrades, inset skyline panels and white pedestal binoculars.
export function buildDecks({group,box,part,round,orb,random}){
 const grain=document.createElement('canvas')
 grain.width=1024;grain.height=128
 const ctx=grain.getContext('2d')
 ctx.fillStyle='#aa805e';ctx.fillRect(0,0,1024,128)
 for(let i=0;i<3800;i++){
  ctx.fillStyle=i%2?'#50271023':'#fff3dd20'
  ctx.fillRect(random()*1024,random()*128,1+random()*115,.3+random()*1.6)
 }
 for(let j=0;j<8;j++){
  ctx.fillStyle='#331f17';ctx.fillRect(0,16*j,1024,1)
  ctx.fillStyle='#f5ceb181';ctx.fillRect(0,16*j+1,1024,1)
  for(let i=0;i<8;i++){
   ctx.fillStyle='#413a31';ctx.fillRect(i*128+8,16*j+5,1.7,1.7)
  }
 }
 const wood=0x634537,metal=0x302f31
 function rail(x,y,z,length,angle=0){
  const n=Math.ceil(length/.25)
  for(let i=0;i<=n;i++){
   const t=length*(i/n-.5),w=i%6===0||i===n?.125:.056
   box(wood,x+t*Math.cos(angle),y+.52,z-t*Math.sin(angle),w,1.06,w)
  }
  for(const h of [.09,1.07])box(wood,x,y+h,z,length+.12,.096,.16,angle)
 }
 function panel(x,y,z,title){
  const c=document.createElement('canvas');c.width=1024;c.height=320
  const p=c.getContext('2d')
  p.fillStyle='#362723';p.fillRect(0,0,1024,320)
  p.fillStyle='#fff2bb';p.font='bold 46px sans-serif';p.fillText(title,45,58)
  const sky=p.createLinearGradient(0,78,0,258)
  sky.addColorStop(0,'#86b2cd');sky.addColorStop(.58,'#eee5d0');sky.addColorStop(1,'#6696ab')
  p.fillStyle=sky;p.fillRect(26,78,972,180)
  for(let j=0;j<3;j++){
   p.fillStyle=['#95a0ac','#667f83','#445c51'][j]
   for(let i=26;i<998;i++){
    const h=78-23*j+Math.sin(i*.014+j)*15+Math.cos(i*.05)*6+random()*4
    p.fillRect(i,258-h,1,h)
   }
  }
  p.fillStyle='#eee6c9';p.font='26px sans-serif'
  p.fillText('인천대교                         영종도                         인천국제공항',55,298)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const face=new T.Mesh(new T.PlaneGeometry(2.44,.76),new T.MeshBasicMaterial({map}))
  face.rotation.set(-.64,Math.PI,0,'YXZ');face.position.set(x,y+1.12,z)
  group.add(face)
  for(const s of [-1,1])box(wood,x+s*.85,y+.52,z,.14,1.04,.15)
 }
 for(const [x,y,front,back,w,title] of [[1400,255.9,-374.3,-384,22,'백운산 (255m)  정상 전망 안내'],[1280,209.04,-325.6,-333,10,'백운산 전망대  ·  영종도 조망 안내']]){
  const map=new T.CanvasTexture(grain);map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/6,(front-back)/1.36);map.anisotropy=8
  const floor=new T.Mesh(new T.PlaneGeometry(w,front-back),new T.MeshStandardMaterial({map,roughness:.87}))
  floor.rotation.x=-Math.PI/2;floor.position.set(x,y,(back+front)/2);floor.receiveShadow=true;group.add(floor)
  box(wood,x,y-.51,(front+back)/2,w,1,front-back)
  rail(x,y,front,w)
  for(const s of [-1,1]){
   rail(x+s*w/2,y,(front+back)/2,front-back,Math.PI/2)
   const u=x+s*2.3,v=front-.92
   for(const [h,r,d] of [[.05,.45,.1],[.16,.23,.19],[.73,.116,1.16],[1.28,.18,.15]])part(round,0xe2e2dc,u,y+h,v,r,d,r)
   box(metal,u,y+1.42,v,.26,.17,.34)
   for(const b of [-1,1]){
    part(orb,0x171c20,u+.071*b,y+1.43,v+.08,.134,.16,.43)
    box(0x354b57,u+.071*b,y+1.43,v+.29,.093,.096,.027)
   }
   const seat=x+s*(w/2-.65)
   for(let i=0;i<4;i++)box(wood,seat+i*.131-.2,y+.45,back+2,.12,.09,2.5)
   for(const dz of [1,3])box(wood,seat,y+.2,back+dz,.47,.42,.13)
   if(x===1400)rail(x+s*6.35,y,back,9.3)
  }
  panel(x,y,front-.67,title)
 }
 for(let i=0;i<6;i++){
  box(wood,1400,255.075+i*.15,-385.925+i*.35,3.3,.15,.347)
  box(0xa88160,1400,255.14+i*.15,-386.09+i*.35,3.3,.025,.056)
 }
 for(const s of [-1,1]){
  for(let j=0;j<16;j++)for(let k=0;k<2;k++)box(k?0x998d75:0x837961,1400+s*1.84,255.1+k*.21,-396+j*.61,.36,.206,.594)
  for(let j=0;j<6;j++)box(wood,1400+s*1.62,255.55+j*.15,-385.925+j*.35,.1,1.07,.1)
 }
 part(round,0x596168,1405,259,-380,.135,6.2,.135)
 box(metal,1405,261.85,-380,1.4,.08,.09)
 for(const s of [-1,1])box(0xa3a8a9,1405+s*.58,261.98,-380,.24,.23,.48)
}
