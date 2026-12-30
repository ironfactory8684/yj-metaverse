import {finish} from '../environment/finishes.js'
import {addresses} from './commerce.js'
import * as T from '../../node_modules/three/build/three.module.js'
export const names=await (await fetch('assets/data/names.json')).json()
const page=await new T.TextureLoader().loadAsync('assets/textures/facades.webp')
function texture(canvas){
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return t
}
export const walls=[0,1,2,3].map(i=>{
 const c=document.createElement('canvas');c.width=c.height=768
 const n=page.image.width/2
 c.getContext('2d').drawImage(page.image,i%2*n+2,Math.floor(i/2)*n+2,n-4,n-4,0,0,768,768)
 return new T.MeshStandardMaterial({map:texture(c),side:T.DoubleSide,vertexColors:true,roughness:.95,...finish('stone',.24)})
})
const shops=['약 국','공인중개사','커피 · 베이커리','치과의원','헤어살롱','한식당','편의점','세탁소','내과의원','영어학원','필라테스','수학학원']

const retail={
 port:['생선구이','카페 · 디저트','회 · 해산물','조개구이','횟집','해물칼국수','편의점'],
 unseo:['커피 · 베이커리','한식당','약 국','여행용품','세탁소','편의점','헤어살롱','분식'],
 city:shops
}
const atlas=document.createElement('canvas');atlas.width=4096;atlas.height=2048
const pen=atlas.getContext('2d'),indices=new Map()
const ink=['#123951','#f5eee0','#912e25','#204747','#272734','#194784','#fcbb48','#692c4d']
export const signs=new T.MeshBasicMaterial({map:texture(atlas),side:T.DoubleSide})
// The bottom 256 pixels of the existing atlas hold eight window views.
// Draw these once rather than allocating a material or texture per shop.
for(let i=0;i<8;i++){
 pen.save();pen.translate(i*512,1792)
 const warm=i%2===0
 const rect=(color,x,y,w,h)=>{pen.fillStyle=color;pen.fillRect(x,y,w,h)}
 rect('#17242a',0,0,512,256)
 rect(warm?'#87674d':'#5e7378',42,50,428,147)
 rect('#393733',0,196,512,60)
 for(let j=0;j<5;j++){
  const x=55+84*j
  rect('#2b2926',x,76,76,113)
  for(let k=0;k<4;k++){
   const y=102+23*k
   for(let n=0;n<9;n++){
    const h=5+(i*11+j*7+k*3+n*5)%12
    rect(['#cb8552','#607979','#c4bc92','#714f40','#61724b'][(i+j*k+n)%5],x+3+8*n,y-h,6,h)
   }
   rect('#a59780',x,y,76,3)
  }
  rect('#ceb589',x,40,62,3)
  rect('#ffebbc',x-9,21,73,4)
 }
 const counter=i%3===0?32:269
 rect(warm?'#694630':'#354746',counter,145,197,70)
 rect('#d2b786',counter-3,144,203,5)
 for(let j=0;j<12;j++)rect('#21181055',counter+6+j*16,150,2,63)
 // Reflected street silhouettes in the glazing.
 const sky=pen.createLinearGradient(0,0,0,240)
 sky.addColorStop(0,'#cbe5ee91');sky.addColorStop(.54,'#779aaa2b');sky.addColorStop(1,'#7297a456')
 rect(sky,0,0,512,256)
 for(let j=0;j<6;j++){
  const y=24+(j*31+i*27)%79
  rect('#172e4050',j*88,y,85,173-y)
  for(let k=0;k<4;k++)rect('#a1c1cd2e',j*88+3,y+8+k*15,77,5)
 }
 for(let j=0;j<7;j++)rect('#19272c',j*85,0,5,256)
 rect('#1e292c',0,45,512,6)
 rect('#1e292c',0,234,512,22)
 rect('#cbe8ff44',0,134,512,5)
 pen.restore()
}
function label(batch,title,a,b,y,height){
 if(!indices.has(title)){
  const id=indices.size
  if(id>=128)return
  indices.set(title,id)
  // Stable colours even when a visitor approaches from another tile.
  let n=0
  for(const c of title)n=(n*31+c.charCodeAt(0))%8
  if(title.includes('운서역'))n=0
  if(/(로|길) [0-9]/.test(title))n=5
  pen.save();pen.translate(id%8*512,Math.floor(id/8)*112)
  pen.fillStyle=ink[n];pen.fillRect(0,0,512,112)
  pen.fillStyle=n===1||n===6?'#162135':'#fff8e8'
  pen.font='900 68px sans-serif';pen.textAlign='center';pen.fillText(title,256,80,470)
  pen.fillRect(12,9,488,3);pen.fillRect(12,100,488,3);pen.restore()
  signs.map.needsUpdate=true
 }
 const i=indices.get(title),u=i%8/8,v=1-Math.floor(i/8)*112/2048
 const p=(q,x,z)=>[q[0],y+height*z,q[1],u+.001+x*.123,v-(110-z*108)/2048]
 batch.quad(p(a,0,0),p(b,1,0),p(b,1,1),p(a,0,1),0xffffff)
}

function market(x,z,h,name,district){
 if(h<4.2||h>55&&!name||/교회|행정복지센터|주차장|도서관|지구대|지원센터|아파트|학교/.test(name??''))return
 if(district)return retail[district]
 if(Math.abs(x-5300)<420&&Math.abs(z-200)<360)return retail.city
 if(Math.abs(x+710)<250&&Math.abs(z+375)<210)return retail.unseo
}
const bays=l=>Math.min(8,Math.max(1,Math.round(l/8)))
const trim=[0x475356,0x655140,0x334350,0x41575c]
const canvas=[0x194e4a,0x914037,0x283a52,0xb07c45]
export function front(batch,solid,name,x,z,u,v,h,seed,showName=true,district='',verifiedName){
 const l=Math.hypot(u-x,v-z)
 if(l<6)return
 const title=verifiedName||name,titles=market(x,z,h,name,district)
 if(!titles&&!title)return
 const point=(d,r)=>[x+((u-x)*d-(v-z)*r)/l,z+((v-z)*d+(u-x)*r)/l]
 if(showName&&title&&(l>10||verifiedName)&&h>2.2&&(!titles||h>=6.4)){
  const w=Math.min(l*.89,Math.max(9,title.length*1.45))
  label(batch,title,point((l-w)/2,.17),point((l+w)/2,.17),Math.min(h-2.1,8.5),1.76)
 }
 if(!titles)return
 const count=bays(l)
 const address=addresses.get(verifiedName)
 const single=verifiedName||/GS25|롯데마트|^KT /.test(name??'')
 for(let i=0;i<count;i++){
  const a=i*l/count+.14,b=(i+1)*l/count-.14,k=seed+i
  const genre=titles[k%titles.length]
  // Corroborated building names do not imply specific tenants.
  if(!single)label(batch,genre,point(a,.16),point(b,.16),2.85,1.18)
  else if(showName&&i===Math.floor(count/2)&&(address||h<6.4)){
   const w=Math.min(b-a,6.4),m=(a+b)*.5
   const q=(d,y)=>{const [px,pz]=point(d,.12);return [px,y,pz]}
   solid.quad(q(a,2.85),q(b,2.85),q(b,4.03),q(a,4.03),0x354858)
   label(batch,address||title,point(m-w/2,.16),point(m+w/2,.16),2.88,1.12)
  }
  else{
   const p=(d,y)=>{const [px,pz]=point(d,.12);return [px,y,pz]}
   solid.quad(p(a,2.85),p(b,2.85),p(b,4.03),p(a,4.03),0x354858)
  }
  solid.strip(point(a,.44),point(b,.44),.84,2.8,trim[k%4])
  const pane=(d,t,y)=>{const [px,pz]=point(d,.055);return [px,y,pz,(k%8+t)/8,y>.1?.124:.001]}
  batch.quad(pane(a,.008,.04),pane(b,.992,.04),pane(b,.992,2.79),pane(a,.008,2.79),0xffffff)
  if(!single&&h>12&&titles===shops&&seed%2===0)label(batch,shops[8+k%4],point(a,.14),point(b,.14),5.7,1.14)
 }
}

// Enrich only nearby storefronts. Positive r points out from the footprint.
export function storefront(solid,name,x,z,u,v,h,seed,district=''){
 const l=Math.hypot(u-x,v-z)
 if(l<6||!market(x,z,h,name,district))return
 const dx=(u-x)/l,dz=(v-z)/l,count=bays(l)
 const p=(d,y,r)=>[x+dx*d-dz*r,y,z+dz*d+dx*r]
 const panel=(a,b,y,t,r,color)=>solid.quad(p(a,y,r),p(b,y,r),p(b,t,r),p(a,t,r),color)
 for(let i=0;i<count;i++){
  const a=i*l/count+.14,b=(i+1)*l/count-.14,k=seed+i
  const frame=trim[k%4],cloth=canvas[(k+1)%4]
  // Side returns and sill wrap the offset display window.
  for(const d of [a,b]){
   panel(d-.082,d+.082,0,4.08,.18,frame)
   solid.quad(p(d,0,0),p(d,0,.18),p(d,4.08,.18),p(d,4.08,0),frame)
  }
  panel(a,b,.01,.2,.135,0x777774)
  panel(a,b,2.23,2.31,.12,frame)
  const door=k%2?a+(b-a)/6:b-2*(b-a)/6
  const w=(b-a)/6
  for(const d of [door,door+w])panel(d-.035,d+.035,.05,2.31,.14,0xb3b3a7)
  panel(door+w-.23,door+w-.18,.82,1.47,.18,0xe0d9bf)
  const canvasRoof=district==='port'||k%3===0
  const depth=canvasRoof?1.04:.86,y=canvasRoof?2.51:2.8
  if(canvasRoof)solid.quad(p(a,2.79,.17),p(b,2.79,.17),p(b,y,depth),p(a,y,depth),cloth)
  panel(a,b,y-.115,y,depth,canvasRoof?cloth:frame)
  panel(a,b,y-.13,y-.105,depth+.003,0xc5bca2)
 }
}
export function asphalt(){
 const c=document.createElement('canvas');c.width=c.height=1024
 const ctx=c.getContext('2d'),img=ctx.createImageData(1024,1024)
 let s=23
 for(let k=0;k<img.data.length;k+=4){
  s=s*16807%2147483647
  const n=76+(s/2147483647-.5)*59
  img.data.set([n,n+1,n+3,255],k)
 }
 ctx.putImageData(img,0,0)
 for(let i=0;i<29;i++){
  ctx.beginPath();ctx.moveTo(i*41,0)
  for(let j=0;j<17;j++)ctx.lineTo(i*41+Math.sin(i*j)*28,j*65)
  ctx.strokeStyle='rgba(15,20,23,.14)';ctx.lineWidth=i%5===0?2:.6;ctx.stroke()
 }
 const road=new T.MeshStandardMaterial({map:texture(c),roughness:.85,side:T.DoubleSide})
 road.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 q=vMapUv*9.-vec2(7111.3,-212.9);
  vec2 p=vec2(dot(q,vec2(.99077,.13558)),dot(q,vec2(-.13558,.99077)));
  if(p.x> -64.&&p.x<155.&&abs(p.y)<8.){
   float r=abs(p.y)+.13*sin(p.x*.19)+.04*sin(p.x*.65);
   float rut=abs(mod(r-.83,3.38)-1.69);
   float shade=smoothstep(.14,.51,abs(rut-.81));
   float wash=sin(p.x*2.+cos(r*3.))*sin(r*5.+sin(p.x*.65));
   diffuseColor.rgb*=.84+.35*shade+.09*wash;
  }`)
 }
 return road
}
export function highlights(scene,boards,solid){
 const parts=[],part=new T.Object3D()
 function box(x,y,z,w,h,d,color,angle=0){
  part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.y=-angle
  part.updateMatrix()
  parts.push([part.matrix.clone(),new T.Color(color)])
 }
 // Station plaza, glazing and the arch spanning the main entrance.
 const angle=-1.022,ax=Math.cos(angle),az=Math.sin(angle)
 const pt=(d,r)=>[-595+ax*d-az*r,-240+az*d+ax*r]
 const panel=(d,y,r,w,h,depth,color)=>{const [x,z]=pt(d,r);return box(x,y,z,w,h,depth,color,angle)}
 // Plaza paving, station entrances and bollards.
 for(let i=-47;i<47;i++){
  for(let j=-78;j<0;j++){
   const v=(a,b)=>{const [x,z]=pt(a,b);return [x,-.083,z]}
   solid.quad(v(i,j),v(i+.973,j),v(i+.973,j+.973),v(i,j+.973),i===-6||j===-23?0xe1ba5f:[0xaaa8a2,0xc1bbb4,0xb4b5b0,0xc7c3ba][Math.abs(i*23+j*57)%4])
  }
 }
 for(let j=-68;j<=-29;j+=4){
  for(let i of [-21,-13]){
   panel(i,.48,j,.17,.96,.17,0x49515b)
   panel(i,.78,j,.18,.1,.18,0xf9d85b)
  }
 }
 for(let j of [-62,-43]){
  for(let i of [-29,6]){
   panel(i,.26,j,7,.52,2.6,0x9f9689)
   panel(i,.81,j,6.6,.8,2.3,0x547243)
   panel(i,.49,j-1.69,6,.13,.7,0x7d5132)
  }
 }
 panel(0,5,0,63,10,28,0x265160)
 for(let i=-16;i<=16;i+=8){
  panel(i,1.9,-14.5,6.6,3.8,.55,0x132026)
  for(let dx of [-3,0,3])panel(i+dx,1.9,-14.85,.11,3.8,.08,0xe3e4da)
  panel(i,2,-14.9,6.6,.1,.12,0xa6c6df)
 }
 panel(0,4.8,-16,65,.42,7,0xdcdfe1)
 panel(0,4.64,-19.52,65,.24,.14,0x146da0)
 for(let i=-20;i<=20;i+=8){
  panel(i,2.3,-18,.36,4.6,.36,0xd0d7d9)
  panel(i+4,4.52,-18,3.8,.08,.34,0xfff6db)
 }
 for(let i=-16;i<=16;i+=8){
  panel(i,3.55,-15.02,5.8,.35,.1,0x176492)
  panel(i,1.26,-15.03,5.8,.09,.1,0xf5c94a)
  panel(i,1.65,-15,.08,3.3,.2,0xd4dade)
 }
 for(let i=-30;i<=30;i+=3)panel(i,5,-14.15,.13,10,.2,0xced5db)
 for(let i=1;i<=10;i++)panel(0,i,-14.2,62,.08,.13,0x97a5a5)
 for(let i=-35;i<35;i++){
  const y=d=>5+10*Math.cos(d*Math.PI/70)
  const a=pt(i,-17),b=pt(i+1,-17),c=pt(i+1,16),d=pt(i,16)
  const v=(p,h)=>[p[0],h,p[1]]
  solid.quad(v(a,y(i)),v(b,y(i+1)),v(c,y(i+1)),v(d,y(i)),i%3?0xc4c7cb:0xadb5c1)
  if(y(i)>9.9){
   solid.quad(v(a,9.9),v(b,9.9),v(b,y(i+1)),v(a,y(i)),0x37616b)
   solid.strip(a,b,.18,9.92,0xa5b1b2)
  }
  solid.quad(v(a,y(i)),v(b,y(i+1)),v(b,y(i+1)-.55),v(a,y(i)-.55),0xf4f4f1)
 }
 // Recessed glazed bays, aluminium door frames and the canopy soffit.
 for(let i=-30;i<30;i+=3){
  panel(i+1.5,7.52,-14.06,2.87,4.84,.08,[0x375966,0x416373,0x3c5662][Math.abs(i/3)%3])
  panel(i+1.5,9.62,-14.35,2.94,.19,.61,0xa4b7bd)
 }
 for(let i=-16;i<=16;i+=8){
  for(const dx of [-1.5,1.5]){
   panel(i+dx,1.68,-15.06,2.87,3.17,.055,0x2b4653)
   panel(i+dx,1.29,-15.1,2.88,.12,.055,0xecd67e)
   panel(i+dx,2.86,-15.1,2.88,.08,.055,0xbbc8c9)
   panel(i+dx*.13,1.37,-15.16,.07,.75,.1,0xd5dede)
  }
  panel(i,3.7,-15.2,6.53,.56,.34,0x154b75)
  panel(i,3.33,-15.22,6.53,.095,.52,0xd0dce2)
 }
 for(let i=-30;i<=30;i+=2){
  panel(i,4.5,-16.83,.085,.23,5.2,0x8296a0)
  if(i%6===0)panel(i,4.37,-16.97,.19,.07,3.9,0xfff3d5)
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.58}),parts.length)
 parts.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 batch.castShadow=batch.receiveShadow=true
 scene.add(batch)
 label(boards,'A08   운서역  Unseo',pt(9,-17.4),pt(-9,-17.4),6.7,2.8)
 label(boards,'공항철도  1',pt(21,-17.4),pt(11,-17.4),5,1.65)
}
