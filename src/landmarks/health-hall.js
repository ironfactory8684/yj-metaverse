import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'
import {health,annex} from '../regions/coast-sites.js'

// 2026-11-16 opening notice, 영종구 보건행정과 (335229).
// Wing assignments are documented. Room order and circulation are illustrative.
const plans=new Map([
 [health,[
  ['승강기 홀'],
  ['통합상담실','건강측정실','104 스마트헬스케어센터'],
  ['치매안심센터','기억력 상담실','인지활동실'],
  ['어르신건강백세센터','운동교실','건강교육실'],
  ['정신건강복지센터','개별상담실','프로그램실'],
  ['보건행정과','회의실','다목적실']
 ]],
 [annex,[
  ['승강기 홀'],
  ['민원실','진료실','예방접종실','호흡기보건실','방사선실','골밀도검사실'],
  ['아이마중센터','모자보건상담실','한의약건강상담실','구강보건실']
 ]]
])
export function healthHall(site,n){
 const rooms=plans.get(site)[n],main=site===health
 const scene=new T.Scene(),items=[],blocks=[],seats=[],o=new T.Object3D()
 const accent=[0x536875,0x187977,0x4176a2,0x578551,0x766895,0x326589][n]
 const bg='#'+accent.toString(16),white=0xfaf9f1,wood=0xc5986d,dark=0x304557,metal=0x899697
 const width=n===0?14:main?33:44,half=width/2,span=width/rooms.length
 const floor=n?n+'F':'B1'
 scene.add(new T.HemisphereLight(0xfffdf8,0xe4dfdb,1.92))
 const sun=new T.DirectionalLight(0xfff4df,1.25);sun.position.set(-3,8,4);scene.add(sun)
 function box(x,y,z,w,h,d,c,solid=false){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix()
  items.push([o.matrix.clone(),new T.Color(c)])
  if(solid)blocks.push([x,z,w/2,d/2])
 }
 function sign(text,x,y,z,w,h,color=bg){
  panel(scene,text,x,y,z,w,h,color,'#ffffff')
 }
 box(0,-.06,0,width,.12,19,0xe5e1d8)
 box(0,3.56,0,width,.12,19,white)
 for(const side of [-1,1]){
  box(side*half,1.75,0,.2,3.5,19,white)
  box(0,1.75,side*9.5,width,3.5,.18,white)
  box(side*(half/2+1),1.05,9.36,half-2,.16,.08,accent)
 }
 for(let x=-half+1;x<half;x+=2)box(x,.003,0,.016,.005,19,0xc9c7be)
 for(let z=-9;z<10;z+=2)box(0,.003,z,width,.005,.016,0xc9c7be)
 for(let x=-half+2;x<half;x+=4)for(const z of [-6,-2,2,6]){
  box(x,3.47,z,2,.06,.62,0xe3ded1)
  box(x,3.43,z,1.92,.03,.54,0xffffff)
 }
 box(0,.012,1,width-.5,.01,.16,accent)
 box(0,.012,5,.16,.01,8,accent)
 box(0,1.44,9.34,3.65,2.88,.15,dark)
 for(const x of [-.83,.83])box(x,1.35,9.21,1.61,2.66,.16,n===1?0x8abac3:0xafbac0)
 panel(scene,n===1?'EXIT   출구':'승강기   F / G',0,2.86,9.13,3.5,.44,bg,'white',Math.PI)
 function desk(x,z){
  box(x,.42,z,2.2,.84,.8,white,true)
  box(x,.86,z,2.35,.09,.88,wood)
  box(x,.44,z+.41,2.2,.12,.04,accent)
  box(x+.49,1.1,z,.09,.45,.13,dark)
  box(x+.49,1.35,z,.77,.49,.08,dark)
 }
 function bench(x,z,count){
  for(let i=0;i<count;i++){
   const u=x+(i-(count-1)/2)*.79
   box(u,.44,z,.73,.15,.63,accent,true)
   box(u,.79,z+.31,.73,.64,.12,accent)
   box(u,.21,z,.14,.42,.38,dark)
   seats.push({x:u,z,yaw:-Math.PI/2})
  }
 }
 rooms.forEach((room,i)=>{
  const x=(i+.5)*span-half
  if(i)box(x-span/2,1.74,-5.5,.16,3.48,7.9,white,true)
  for(const s of [-1,1]){
   const w=span/2-1.13,u=x+s*(1.13+w/2)
   box(u,1.72,-1.5,w,3.44,.16,white,true)
   box(u,1.45,-1.38,w*.76,1.32,.1,0xadbfc2)
   box(u,1.48,-1.31,w*.76,.18,.06,white)
   box(x+s*1.13,1.3,-1.38,.12,2.6,.19,wood)
  }
  box(x,3,-1.5,2.36,.96,.18,white)
  sign(room,x,2.92,-1.35,Math.min(span-.3,5.7),.69)
  box(x,1.92,-9.33,span-.6,2.42,.1,n?0xabcddc:0x839096)
  for(let a=-2;a<=2;a++)box(x+a*span/6,1.92,-9.22,.07,2.42,.11,white)
  if(!n){
   sign('B1   ·   승강기 홀',x,1.85,-9,5,.8)
   return
  }
  desk(x-1.58,-5.3)
  if(/진료|접종|골밀도|방사선|구강|호흡기|한의약/.test(room)){
   box(x+1.74,.37,-6.36,1.04,.74,2.43,white,true)
   box(x+1.74,.78,-6.36,1.1,.13,2.5,0x81c6bf)
   box(x+1.74,.93,-7.18,.86,.16,.55,white)
   box(x+2.56,1.26,-6.95,.15,2.52,.15,metal)
   box(x+2.18,2.42,-6.95,.9,.18,.45,white)
  }else if(/아이마중|모자/.test(room)){
   box(x+2,.026,-6,3,.04,3,0xffce91)
   for(let j=0;j<4;j++)box(x+1.2+j*.54,.28,-6.5,.5,.5,.5,[0xef856e,0x6bbdc1,0xf4c350,0x8293c9][j],true)
  }else if(/측정|스마트|운동|백세/.test(room)){
   for(const dx of [1.2,2.6]){
    box(x+dx,.1,-6,.86,.2,1.15,dark,true)
    box(x+dx,.95,-6.42,.22,1.7,.2,white)
    box(x+dx,1.49,-6.26,.72,.56,.15,accent)
    sign('HEALTH',x+dx,1.5,-6.17,.64,.19)
   }
  }else{
   bench(x+1.6,-4.4,3)
   box(x+1.6,.39,-6,2,.78,.9,wood,true)
  }
 })
 if(n){
  for(const s of [-1,1]){
   bench(s*5.2,5.3,4)
   bench(s*10,5.3,4)
   box(s*13,.44,5,1,.88,1,white,true)
   for(let i=-1;i<=1;i++)box(s*13+.25*i,1.2,5,.34,1.36-.4*Math.abs(i),.55,0x659460)
  }
  desk(-4,2.7)
  sign('안내  ·  '+floor,-4,.55,3.15,2,.46)
 }
 sign((main?'본관':'별관')+'   '+floor+'    ↑ F   ↓ G',0,3.02,4.4,3.88,.56)
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 scene.add(mesh)
 function free(f,x,z){
  return Math.abs(x)<half-.4&&Math.abs(z)<9.06&&!blocks.some(([a,b,w,d])=>Math.abs(a-x)<w+.26&&Math.abs(b-z)<d+.26)
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d'),k=Math.min(10,286/width)
  c.save();c.fillStyle='#243d4a';c.fillRect(0,0,300,300)
  c.translate(150,150);c.scale(k,k);c.fillStyle='#eee9dd';c.fillRect(-half,-9.5,width,19)
  c.fillStyle=bg
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,2*w,2*d)
  c.textAlign='center';c.font='bold '+12/k+'px sans-serif';c.fillStyle='white'
  rooms.forEach((name,i)=>c.fillText(name,(i+.5)*span-half,-10.2,span-.4))
  c.translate(h.x,h.z);c.rotate(yaw);c.fillStyle='#f34c24';c.beginPath()
  c.moveTo(1.3,0);c.lineTo(-.8,.8);c.lineTo(-.8,-.8);c.fill();c.restore()
 }
 return {scene,seats,free,mini,exitY:150+9*Math.min(10,286/width),title:rooms.join(' · '),nearest(){},video(){}}
}
