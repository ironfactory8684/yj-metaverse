import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'

// 영종구청 총무과, 별관 층별 안내 2026-07-15 (공공누리 제1유형)
// https://www.yeongjong.go.kr/main/content/view.do?sn=889
// Trace the two 480px plans in one frame. Lobby and furnishings are illustrative.
const trace=[[0,0],[281,0],[427,128],[480,439],[190,439],[190,401],[126,401],[126,301],[0,301]]
const outline=trace.map(([x,z])=>[(x-222)/20,(z-255)/20])
const lobby=[[-4,-3],[4,-3],[4,9.5],[-4,9.5]]
const white=0xf5f2e9,oak=0xbd9062,navy=0x22394a,steel=0xa7b5b8
export function officeAnnexHall(n){
 const ground=n===1,marine=n===2,shape=ground?lobby:outline
 const title=ground?'영종빌딩 · 승강기 안내':marine?'해양수산과':'통계작업장 · 도시농업과'
 const accent=ground?0x23496a:marine?0x106b88:0x316752,bg='#'+accent.toString(16)
 const scene=new T.Scene(),items=[],blocks=[],seats=[],labels=[],o=new T.Object3D()
 scene.add(new T.HemisphereLight(0xfffdf7,0xe2e0d6,2.1))
 const light=new T.DirectionalLight(0xfff6e8,1.05);light.position.set(5,10,3);scene.add(light)
 function box(x,y,z,w,h,d,color,angle=0,solid=false){
  o.position.set(x,y,z);o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix()
  items.push([o.matrix.clone(),new T.Color(color)])
  if(solid)blocks.push({x,z,w:w/2,d:d/2,c:Math.cos(angle),s:Math.sin(angle)})
 }
 function sign(text,x,y,z,w,h,a=0,color=bg){
  panel(scene,text,x,y,z,w,h,color,'#ffffff',a)
 }
 function wall(x,z,w,d){
  box(x,1.65,z,w,3.3,d,white,0,true)
  box(x,.13,z,w+.04,.26,d+.04,navy)
 }
 function bench(x,z,count){
  for(let j=0;j<count;j++){
   const u=x+.76*(j-(count-1)/2)
   box(u,.46,z,.71,.13,.64,accent,0,true)
   box(u,.8,z+.29,.71,.65,.1,accent)
   box(u,.21,z,.13,.42,.38,steel)
   seats.push({x:u,z,yaw:-Math.PI/2})
  }
 }
 function desk(x,z,w){
  box(x,.45,z,w,.9,.82,oak,0,true)
  box(x,.94,z,w+.08,.1,.91,white)
  box(x,.45,z+.42,w,.12,.03,accent)
  for(const dx of [-.26,.26]){
   box(x+w*dx,1.14,z,.1,.32,.1,steel)
   box(x+w*dx,1.38,z,.69,.45,.1,navy)
   box(x+w*dx,1.38,z+.06,.6,.36,.03,0x7faac1)
  }
 }
 function lift(x,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  box(x,1.47,z,2.35,2.94,.17,navy,a)
  for(const k of [-.49,.49])box(x+c*k+s*.11,1.26,z-s*k+c*.11,.95,2.52,.11,steel,a)
  sign(n+'F   ▲  ▼',x+s*.12,2.72,z+c*.12,1.58,.32,a,'#152939')
 }
 const slab=new T.ShapeGeometry(new T.Shape(shape.map(([x,z])=>new T.Vector2(x,-z))))
 for(const y of [0,3.3]){
  const m=new T.Mesh(slab,new T.MeshLambertMaterial({color:y?white:0xe4dfd5,side:T.DoubleSide}))
  m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m)
 }
 shape.forEach(([x,z],i)=>{
  const [u,v]=shape[(i+1)%shape.length],a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
  const cx=(x+u)/2,cz=(z+v)/2
  box(cx,1.65,cz,w+.1,3.3,.16,white,a,true)
  box(cx,.14,cz,w+.1,.28,.21,navy,a)
  if(!ground&&i<=3){
   const count=Math.floor(w/2.1)
   for(let j=0;j<count;j++){
    const t=w*((j+.5)/count-.5)
    const px=cx+t*Math.cos(a),pz=cz-t*Math.sin(a)
    box(px,1.89,pz,w/count-.21,1.76,.19,0x9bbfd4,a)
    box(px,2.16,pz,w/count-.21,.05,.24,steel,a)
    box(px,2.67,pz,w/count-.19,.28,.26,0xe4dfcf,a)
   }
  }
 })
 for(const x of ground?[-2,2]:[-8,-4,0,4,8]){
  for(const z of ground?[0,4,8]:[-10,-6,-2,2,6]){
   if((x===8&&z===-10)||(x===-8&&z===6))continue
   box(x,3.26,z,2,.07,.56,0xffffff)
  }
 }
 if(ground){
  lift(0,-2.81,0)
  sign('영종구청 별관',0,2.72,2,4.6,.61)
  sign('2F    해양수산과',2.43,1.96,-2.88,2.6,.46)
  sign('3F    통계작업장 · 도시농업과',2.43,1.44,-2.88,2.6,.46)
  sign('승강기   F / G',-2.43,1.83,-2.88,2.62,.55)
  for(const x of [-.77,.77])box(x,1.38,9.34,1.48,2.76,.12,0x638292)
  sign('출구   EXIT',0,2.96,9.28,3,.48,Math.PI,'#136851')
  box(0,.012,3.6,.23,.02,11.2,accent)
  bench(-2.49,5.3,3)
  labels.push(['승강기',0,-1.4])
 }else{
  // West core and L-shaped partition. The two gaps correspond to the
  // openings at x=157..222 and z=243..272 on both official plans.
  wall(-6.45,.83,9.3,2.94)
  lift(-1.72,.83,Math.PI/2)
  sign('화장실',-7.7,2,-.72,2.1,.48,Math.PI)
  sign('화장실',-7.7,1.96,-2.65,2.1,.48)
  wall(-9.1,-7.74,.15,10.02)
  wall(-6.18,-2.75,5.85,.15)
  wall(.45,-2.75,.9,.15)
  wall(.9,-1.68,.15,2.14)
  wall(.9,3.93,.15,6.16)
  wall(5.56,7,9.32,.15)
  wall(10.24,.35,.15,13.3)
  const north=marine?'해양수산과':'통계작업장',east=marine?'해양수산과':'도시농업과'
  sign(north,-1.62,2.78,-2.71,3.29,.55)
  sign(east,.8,2.78,.12,2.8,.54,-Math.PI/2)
  sign(n+'F   '+title,-.65,3.03,4.43,2.85,.43)
  box(0,.012,4.33,.17,.02,8.46,accent)
  box(0,.012,.11,1.8,.02,.17,accent)
  desk(-2.1,-6.1,4.8);desk(5.6,-1.71,4.5)
  sign(north,-2.1,.55,-5.66,3.1,.51)
  sign(east,5.6,.55,-1.27,3.1,.51)
  bench(-5.7,-4.3,3);bench(5.6,3.6,5)
  for(const x of [-6,-1,4])desk(x,-9.76,3.8)
  for(let i=0;i<5;i++){
   box(9.53,.87,1+i,1,1.74,.95,oak,0,true)
   box(9,1.28,1+i,.08,.49,.77,white)
  }
  if(!marine){
   for(let i=0;i<3;i++){
    box(2.5+i,.37,5.9,.65,.74,.65,oak,0,true)
    for(let j=-1;j<=1;j++)box(2.5+i+j*.17,1.05,5.9,.18,.9-.26*Math.abs(j),.24,0x588653)
   }
  }
  labels.push([north,-2,-7.8],[east,5.7,1.6],['화장실',-8,.8],['승강기',-3.3,.8])
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 scene.add(mesh)
 function free(f,x,z){
  let inside=false
  for(let i=0,j=shape.length-1;i<shape.length;j=i++){
   const [u,v]=shape[i],[a,b]=shape[j]
   if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside
  }
  return inside&&!blocks.some(b=>{
   const dx=x-b.x,dz=z-b.z
   return Math.abs(dx*b.c-dz*b.s)<b.w+.26&&Math.abs(dx*b.s+dz*b.c)<b.d+.26
  })
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#173346';c.fillRect(0,0,300,300)
  c.translate(150,165);c.scale(10,10)
  c.beginPath();for(const [x,z] of shape)c.lineTo(x,z)
  c.closePath();c.fillStyle='#ede9de';c.fill()
  c.fillStyle='#91a5aa'
  for(const b of blocks){
   c.save();c.translate(b.x,b.z);c.rotate(-Math.atan2(b.s,b.c))
   c.fillRect(-b.w,-b.d,2*b.w,2*b.d);c.restore()
  }
  c.textAlign='center';c.font='bold 1.11px sans-serif'
  for(const [name,x,z] of labels){
   const w=name.length*1.14+.58
   c.fillStyle=bg;c.fillRect(x-w/2,z-.86,w,1.72)
   c.fillStyle='white';c.fillText(name,x,z+.38)
  }
  c.translate(h.x,h.z);c.rotate(yaw);c.fillStyle='#f44c29';c.beginPath()
  c.moveTo(1.1,0);c.lineTo(-.71,.63);c.lineTo(-.71,-.63);c.fill();c.restore()
 }
 return {scene,seats,free,mini,title,exitY:255,nearest(){},video(){}}
}
