import * as T from '../../node_modules/three/build/three.module.js'
export const names=await (await fetch('assets/data/names.json')).json()
const page=await new T.TextureLoader().loadAsync('assets/textures/facades.png')
function texture(canvas){
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return t
}
export const walls=[0,1,2,3].map(i=>{
 const c=document.createElement('canvas');c.width=c.height=768
 const n=page.image.width/2
 c.getContext('2d').drawImage(page.image,i%2*n+2,Math.floor(i/2)*n+2,n-4,n-4,0,0,768,768)
 return new T.MeshStandardMaterial({map:texture(c),side:T.DoubleSide,vertexColors:true,roughness:.68})
})
const shops=['약 국','공인중개사','커피 · 베이커리','치과의원','헤어살롱','한식당','편의점','세탁소','내과의원','영어학원','필라테스','수학학원']

const atlas=document.createElement('canvas');atlas.width=4096;atlas.height=2048
const pen=atlas.getContext('2d'),indices=new Map()
const ink=['#123951','#f5eee0','#912e25','#204747','#272734','#194784','#fcbb48','#692c4d']
export const signs=new T.MeshBasicMaterial({map:texture(atlas),side:T.DoubleSide})
function label(batch,title,a,b,y,height){
 if(!indices.has(title)){
  const id=indices.size;indices.set(title,id)
  const n=id%8
  pen.save();pen.translate(id%8*512,Math.floor(id/8)*128)
  pen.fillStyle=ink[n];pen.fillRect(0,0,512,128)
  pen.fillStyle=n===1||n===6?'#162135':'#fff8e8'
  pen.font='900 73px sans-serif';pen.textAlign='center';pen.fillText(title,256,88,470)
  pen.fillRect(12,9,488,3);pen.fillRect(12,115,488,3);pen.restore()
  signs.map.needsUpdate=true
 }
 const i=indices.get(title),u=i%8/8,v=1-Math.floor(i/8)/16
 const p=(q,x,z)=>[q[0],y+height*z,q[1],u+.001+x*.123,v-.061+z*.06]
 batch.quad(p(a,0,0),p(b,1,0),p(b,1,1),p(a,0,1),0xffffff)
}
export function front(batch,solid,name,x,z,u,v,h,seed){
 const l=Math.hypot(u-x,v-z)
 if(l<6)return

 const city=Math.abs(x-5300)<420&&Math.abs(z-200)<360
 const station=Math.abs(x+710)<250&&Math.abs(z+375)<210
 if(!(city||station||name))return
 const point=(d,r)=>[x+((u-x)*d-(v-z)*r)/l,z+((v-z)*d+(u-x)*r)/l]
 if(name&&l>10){
  const w=Math.min(l*.89,Math.max(9,name.length*1.45))
  label(batch,name,point((l-w)/2,.17),point((l+w)/2,.17),Math.min(h-2.2,8.5),1.85)
 }
 if(!station&&!city||h>55&&!name)return
 const titles=shops
 const count=Math.min(8,Math.max(1,Math.round(l/8)))
 for(let i=0;i<count;i++){
  const a=i*l/count+.14,b=(i+1)*l/count-.14
  label(batch,titles[(seed+i)%titles.length],point(a,.13),point(b,.13),2.85,1.18)
  solid.strip(point(a,.4),point(b,.4),.87,2.8,0x253540)
  if(h>12&&city&&seed%2===0)label(batch,shops[8+(i+seed)%4],point(a,.14),point(b,.14),5.7,1.14)
 }
 if(city&&l>15&&h>17){
  for(let j=0;j<4;j++)label(batch,shops[8+(seed+j)%4],point(.4,.24),point(5.1,.24),9+j*1.85,1.76)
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
 const cube=new T.BoxGeometry()
 function box(x,y,z,w,h,d,color,angle=0){
  const m=new T.Mesh(cube,new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=-angle
  m.castShadow=m.receiveShadow=true;scene.add(m);return m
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
  if(y(i)>9.9){
   solid.quad(v(a,9.9),v(b,9.9),v(b,y(i+1)),v(a,y(i)),0x37616b)
   solid.strip(a,b,.18,9.92,0xa5b1b2)
  }
  solid.quad(v(a,y(i)),v(b,y(i+1)),v(c,y(i+1)),v(d,y(i)),i%3?0xc4c7cb:0xadb5c1)
  if(y(i)>9.9){
   solid.quad(v(a,9.9),v(b,9.9),v(b,y(i+1)),v(a,y(i)),0x37616b)
   solid.strip(a,b,.18,9.92,0xa5b1b2)
  }
  solid.quad(v(a,y(i)),v(b,y(i+1)),v(b,y(i+1)-.55),v(a,y(i)-.55),0xf4f4f1)
 }
 label(boards,'A08   운서역  Unseo',pt(9,-17.4),pt(-9,-17.4),6.7,2.8)
 label(boards,'공항철도  1',pt(21,-17.4),pt(11,-17.4),5,1.65)
}
