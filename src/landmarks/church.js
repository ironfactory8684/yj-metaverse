import * as T from '../../node_modules/three/build/three.module.js'
const angle=.835, cx=5016.9,cz=241.45
function view(x,z,h,label){
 return [cx+x*Math.cos(angle)+z*Math.sin(angle),h,cz-x*Math.sin(angle)+z*Math.cos(angle),Math.atan2(15-z,-x)-angle,.045+(14-h)/Math.hypot(x,z-15),label]
}
export const churchViews=[null,view(2,50,5.2,'영종중앙교회 정면'),view(-34,49,3,'예배당'),view(-57,5,3,'하늘달빛로')]
export function church(scene,car){
 const g=new T.Group(),blocks=[],stone=0xd3d1cc,trim=0xacb2b5,steel=0x364451,glass=0x245478
 g.position.set(cx,0,cz);g.rotation.y=angle;scene.add(g)
 function box(x,y,z,w,h,d,color,a=0){
  const o=new T.Object3D()
  o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);o.updateMatrix()
  blocks.push([o.matrix,new T.Color(color)])
 }
 function mesh(geo,mat,x,y,z,a=0){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);m.rotation.y=a;g.add(m);return m
 }
 function panel(x,y,z,w,h,a,paint){
  const c=document.createElement('canvas');c.width=Math.ceil(w*55);c.height=Math.ceil(h*55)
  paint(c.getContext('2d'),c.width,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,alphaTest:.15}),x,y,z,a)
 }
 function sign(x,y,z,w,a=0,color='#102f50'){
  panel(x,y,z,w,w/6,a,(ctx,W,H)=>{
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+H*.95+'px sans-serif'
   ctx.shadowColor='#222';ctx.shadowOffsetY=4;ctx.shadowBlur=4;ctx.fillStyle=color
   ctx.fillText('영종중앙교회',W/2,H/2,W)
  })
 }
 function stonework(ctx,w,h){
  ctx.fillStyle='#d6d5d2';ctx.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=44)for(let x=0;x<w;x+=82){
   ctx.fillStyle='rgba(76,65,55,'+(.035+.027*Math.sin(x*23+y*17))+')';ctx.fillRect(x,y,82,44)
   ctx.strokeStyle='#aaa59c';ctx.strokeRect(x,y,82,44)
  }
 }
 // Rear hall and west elevation
 box(0,10.8,-6,42,22,33,stone)
 panel(-21.02,10.8,-6,33,22,-Math.PI/2,stonework)
 sign(-21.12,18,-6,13,-Math.PI/2,'#253343')
 for(const z of [-19,-17,5,7])box(-21.08,11,z,.18,19,1.3,glass)
 for(let z=-14;z<5;z+=2.5)box(-21.1,3,z,.2,3.5,1.8,glass)
 for(let y=3;y<21;y+=4.5)for(let i=-18;i<=18;i+=3){
  box(i,y,-22.55,2.4,2,.15,glass);if(i<12)box(21.06,y,i,.15,2,2.3,glass)
 }
 function wall(x,z,w,b,t,n){
  box(x,(b+t)/2,z,w,t-b,.35,glass)
  for(let i=0;i<n;i++){
   const u=x-w/2+w*i/n
   box(u,(b+t)/2,z+.25,.085,t-b,.18,trim)
   for(let y=b;y<t-.1;y+=2){
    const h=Math.min(2,t-y)
    box(u+w/n/2,y+h/2,z+.18,w/n-.08,h-.065,.05,[0x234563,0x325e80,0x426887,0x213b58][(i+Math.floor(y/2))%4])
   }
  }
 }
 wall(0,13,42,0,22,28)
 box(14,12,15,14,24,6,stone)
 wall(14,18,14,0,4,10);wall(14,18,14,6,17,13);wall(14,18,14,19.5,21.6,8)
 for(const y of [5,18.25,22.8])panel(14,y,18.02,14,y===5?2:2.4,0,stonework)
 sign(14,22.8,18.12,9.8)
 box(3,16,15,5,32,5,glass)
 wall(3,17.6,5,0,32,3)
 for(let y=2;y<32;y+=2)box(3,y,17.92,5,.06,.08,steel)
 mesh(new T.CircleGeometry(.86,32),new T.MeshBasicMaterial({color:0x101620}),3,27.4,18)
 for(const [w,h,y] of [[.38,7,33],[3.5,.4,34.7],[1.6,.15,29.65],[1,.15,29.2],[.55,.15,28.8]])box(3,y,18.23,w,h,.42,0xe1dfdb)
 mesh(new T.RingGeometry(.86,1.03,40),new T.MeshStandardMaterial({color:0xb3aba2}),3,27.4,18.04)
 for(const s of [-1,1]){
  for(let j=0;j<4;j++)box(3+s*2.54,16,13.22+j*1.23,.09,32,1.16,0x365575)
  for(let y=2;y<32;y+=2)box(3+s*2.6,y,15,.08,.065,5,steel)
 }
 // Curved sanctuary, ribbon windows and projecting eaves
 function drum(y,h,r,color){
  const m=mesh(new T.CylinderGeometry(r,r,h,80),new T.MeshStandardMaterial({color}),-11,y,12)
  m.castShadow=m.receiveShadow=true
 }
 drum(10,20,9.9,stone)
 for(const [y,h,r,c] of [[1.9,4,10,glass],[4,.72,10.35,trim],[18.4,1.9,10,glass],[20,.45,10.9,steel],[20.28,.13,10.8,trim]])drum(y,h,r,c)
 for(let i=-15;i<=15;i++){
  const a=i*Math.PI/30
  function radial(y,r,w,h,d,c){box(-11+r*Math.sin(a),y,12+r*Math.cos(a),w,h,d,c,a)}
  for(const y of [2,18.4])radial(y,10,.085,y===2?4:1.9,.12,trim)
  if(i%3===0){
   radial(8.5,9.92,.76,3.1,.15,glass)
   radial(7.7,10,.76,.08,.12,trim)
  }
  if(i%2===0){
   radial(13.7,9.94,.97,1.5,.2,0x556473)
   radial(12.91,10.08,1.16,.11,.43,trim)
  }
  radial(11.8,9.9,.023,15,.022,0xb2aca5)
 }
 for(let y=5;y<18;y+=.9)if(Math.abs(y-13.7)>1)drum(y,.023,9.92,0xaaa69e)
 for(const y of [19.65,20.42])drum(y,.1,10.85,steel)
 for(let i=0;i<4;i++)box(1,.074+i*.15,19-i*.6,9,.15,1.3,trim)
 box(1,4,17,10,.35,6,steel)
 box(1,2,15.5,9,4,4,glass)
 wall(1,17.6,9,.6,3.8,6)
 for(const x of [-1.3,-1,1.7,2])box(x,1.7,18,.055,.65,.12,trim)
 box(1,.3,16,9,.6,3.5,trim)
 for(const x of [-3,5])box(x,2,19.5,.21,4,.21,trim)
 box(0,-.16,26,43,.26,16,0x858585)
 for(let i=-6;i<=6;i++){
  box(i*3,.01,25,.1,.03,5,0xeeeeea)
  if(i>=-1&&i<=2||i===6)continue
  const o=car([0xfafafa,0x263143,0xbfc4c6,0x343335][(i+8)%4]);g.add(o);o.position.set(i*3+1.5,0,25);o.rotation.y=0
 }
 // Freestanding notice board on the street corner.
 for(const x of [-20,-12])box(x,2.55,32,.18,5.1,.18,steel)
 box(-16,3,32,8.6,4,.28,steel)
 panel(-16,3,32.18,8.4,3.8,0,(ctx,w,h)=>{
  ctx.fillStyle='#f6f5ef';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#18325c';ctx.textAlign='center';ctx.font='bold 34px sans-serif'
  ctx.fillText('영종중앙교회',w/2,43)
  ctx.fillStyle='#354a77';ctx.fillRect(5,60,w-10,64)
  ctx.fillStyle='#fff';ctx.font='bold 26px sans-serif';ctx.fillText('주일예배 안내',w/2,102)
  ctx.fillStyle='#862f38';ctx.fillText('오직 예수',w/2,178)
 })
 const inst=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length)
 blocks.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)})
 inst.castShadow=inst.receiveShadow=true;g.add(inst)
 return g
}
