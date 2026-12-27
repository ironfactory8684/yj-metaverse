import * as T from '../../node_modules/three/build/three.module.js'

// Local X runs along the waterfront, +Z faces the pontoons.
const yaw=Math.PI/2-.85,c=Math.cos(yaw),s=Math.sin(yaw)
function world(x,z){return [-12485+x*c+z*s,3607-x*s+z*c]}
function view(x,y,z,u,h,v,name){
 const [X,Z]=world(x,z),[U,V]=world(u,v)
 return [X,y,Z,Math.atan2(V-Z,U-X),.045+(h-y)/Math.hypot(U-X,V-Z),name]
}
export const marinaViews=[
 view(-8,3.4,4,34,6,-52,'수변 상가와 보관동'),
 view(5,1.8,-32,22,6,-56,'왕산마리나 상가'),
 view(136,2,-87,106,8,-74,'선박 보관동'),
 view(-65,1.9,-47,-82,3,-67,'선박 주유소'),
 view(-61,2,-78,-48,6,-50,'선박 리프트')
]
export function marinaBuildings(parent,blocks){
 const site=new T.Group()
 site.rotation.y=yaw;site.position.set(-12485,0,3607);parent.add(site)
 const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,12)
 const obj=new T.Object3D(),batches=new Map()
 const ivory=0xeadfc8,trim=0xd4d8d8,roof=0x687482,dark=0x26303a,slate=0x52606a
 function block(x,z,w,d){
  const [X,Z]=world(x,z)
  blocks.push({x:X,z:Z,w:w/2+.22,d:d/2+.22,c,s})
 }
 // Fine seams and directional glazing gradients keep the same scale across bays.
 function surface(kind){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  if(kind==='glass'){
   const grad=ctx.createLinearGradient(0,0,0,256)
   for(const [t,col] of [[0,'#1e3347'],[.32,'#49708a'],[.6,'#7599ae'],[.63,'#425564'],[.73,'#23353d'],[1,'#364552']])grad.addColorStop(t,col)
   ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
   for(let j=0;j<24;j++){
    ctx.fillStyle='rgba(13,25,36,.28)'
    ctx.fillRect(j*11,160-13*Math.sin(j*.47),12,48)
   }
   ctx.fillStyle='#dde9f152';ctx.fillRect(12,18,75,3);ctx.fillRect(152,18,75,3)
   ctx.fillStyle='#eaf7ff42';ctx.fillRect(46,86,2,114);ctx.fillRect(198,109,1,83)
  }else{
   ctx.fillStyle='#fbfaf6';ctx.fillRect(0,0,256,256)
   for(let i=0;i<256;i+=kind==='metal'?4:16){
    ctx.fillStyle=kind==='metal'?'#d3d6d6':'#bec1be';ctx.fillRect(0,i,256,1)
    ctx.fillStyle='#ffffff';ctx.fillRect(0,i+1,256,1)
   }
   const data=ctx.getImageData(0,0,256,256)
   for(let i=0;i<data.data.length;i+=4){
    const v=(i*16807%97)%12
    for(let k=0;k<3;k++)data.data[i+k]-=v
   }
   ctx.putImageData(data,0,0)
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return new T.MeshStandardMaterial({map:tex,roughness:kind==='glass'?.24:.74})
 }
 const glass=surface('glass'),metal=surface('metal'),siding=surface('siding')
 const plain=new T.MeshStandardMaterial({roughness:.72})
 function box(x,y,z,w,h,d,color,mat=plain,rx=0,rz=0,geo=cube){
  const key=geo.uuid+mat.uuid
  if(!batches.has(key))batches.set(key,{geo,mat,list:[]})
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,0,rz);obj.updateMatrix()
  batches.get(key).list.push([obj.matrix.clone(),new T.Color(color)])
 }
 function column(x,y,z,r,h,col){box(x,y,z,r,h,r,col,plain,0,0,pole)}
 function roofSpan(x,z,w,d,eave,rise,color,side=false){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,rise);shape.lineTo(w/2,0);shape.closePath()
  const prism=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),new T.MeshStandardMaterial({map:siding.map,color}))
  prism.material.map.wrapS=prism.material.map.wrapT=T.RepeatWrapping
  prism.position.set(x-(side?d/2:0),eave,z-(side?0:d/2));prism.rotation.y=side?Math.PI/2:0
  prism.castShadow=prism.receiveShadow=true;site.add(prism)
  const angle=Math.atan2(rise,w/2),l=Math.hypot(w/2,rise)+.64
  for(const k of [-1,1]){
   const u=k*w/4,y=eave+rise/2+.09
   if(side)box(x,y,z+u,d+1,.2,l,roof,plain,k*angle)
   else box(x+u,y,z,l,.2,d+1,roof,plain,0,-k*angle)
   for(let j=-d/2;j<=d/2;j+=.65){
    if(side)box(x+j,y+.12,z+u,.045,.06,l,0x919da6,plain,k*angle)
    else box(x+u,y+.12,z+j,l,.06,.045,0x919da6,plain,0,-k*angle)
   }
  }
 }
 function windows(x,y,z,w,h,n,side=false){
  function panel(offset,dy,out,a,b,d,col,mat){
   if(side)box(x-out,y+dy,z+offset,d,b,a,col,mat)
   else box(x+offset,y+dy,z+out,a,b,d,col,mat)
  }
  panel(0,0,0,w+.18,h+.18,.18,dark)
  for(let j=0;j<n;j++){
   panel((j+.5)*w/n-w/2,0,.104,w/n-.054,h,.05,[0xb3c4cd,0x899ba9,0xe7eff5,0xabbecd][j%4],glass)
   panel(j*w/n-w/2,0,.14,.065,h,.08,trim)
  }
  for(const dy of [-h/2,h*.21,h/2])panel(0,dy,.15,w+.14,.065,.09,trim)
  panel(0,-h/2-.08,.13,w+.25,.11,.32,slate)
 }
 function rail(x,z,y,w){
  for(let i=0;i<=w;i+=1.5)box(x-w/2+i,y+.52,z,.048,1.04,.048,trim)
  for(const h of [.15,.49,.8,1.04])box(x,y+h,z,w,.046,.046,trim)
 }
 // Waterfront offices with three differently coloured projecting gables.
 block(23,-65,32,32)
 box(23,5.48,-65,32,11,32,ivory, siding)
 roofSpan(23,-65,32,32,10.98,4.4,0x34556e)
 for(const y of [1.82,5.48,9.3]){
  for(const x of [12,23,34])windows(x,y,-48.94,x===23?10:8.6,2.53,6)
  windows(6.93,y,-65,30,2.64,22,true)
  for(const h of [-1.52,1.52]){
   box(23,y+h,-48.86,32,.18,.36,trim)
   box(6.83,y+h,-65,.4,.18,32,trim)
  }
 }
 box(23,8.08,-54,12,9,12,0x9a626c,siding)
 roofSpan(23,-54,12,12,12.56,4.2,0x944e64)
 windows(23,14,-47.93,1.85,1.65,2)
 for(const x of [20.2,25.8]){
  windows(x,9.32,-47.91,4.63,2.8,4)
  windows(x,5.52,-47.91,4.92,2.64,4)
 }
 for(const [z,col] of [[-55,0x227386],[-73,0xe8ab63]]){
  box(10,11.48,z,8,1.18,10,col,siding)
  roofSpan(10,z,10,8,12.04,3.36,col,true)
  windows(5.91,13.06,z,1.21,1.55,2,true)
 }
 for(const [y,w,z] of [[3.76,33,-47.22],[7.46,13,-47.18]]){
  box(23,y,z,w,.32,3.8,0xbbb7ad)
  box(23,y-.14,z+1.9,w,.36,.16,0x834e61)
  rail(23,z+1.84,y+.15,w)
 }
 for(const x of [8,17,29,38])box(x,1.8,-46.2,.42,3.6,.42,ivory)
 for(const y of [3.72,7.4]){
  box(6.1,y,-65,2.8,.31,32,trim)
  box(4.74,y,-65,.16,.35,32,0x477285)
  for(let j=0;j<=21;j++)box(4.8,y+.61,-80.75+j*1.5,.058,1.05,.058,trim)
  for(const h of [.4,.73,1.1])box(4.8,y+h,-65,.05,.046,32,trim)
 }
 // Tall boat shed and lower adjoining hall. Shutters face the service yard.
 for(const [z,w,h] of [[-65,31,13.6],[-89,17,9.5]]){
  block(76,z,64,w)
  box(76,h/2,z,64,h,w,0xd7d2c3,metal)
  roofSpan(76,z,w,64,h,2.9,0xc7c2b6,true)
  if(w>20){
   box(76,16,z,64,2,12.6,0xcac4b9,metal)
   roofSpan(76,z,12.6,64,17,4,0xd9d3c5,true)
   for(let j=0;j<8;j++)windows(48+j*8,16.6,z+6.38,3.1,.63,5)
  }
  box(108.12,4.42,z,.26,8.84,6.8,dark)
  box(108.28,5.63,z,.12,6.18,6.32,0x6c7887,metal)
  for(const k of [-1,1]){
   box(108.35,4.48,z+k*3.4,.32,9,.19,slate)
   for(let j=0;j<3;j++)box(108.08,1.65,z+k*(w*.31+j*1.15),.16,1.27,1.05,0x435360,glass)
  }
 }
 for(let j=0;j<=8;j++){
  const x=44+8*j
  box(x,6.8,-49.35,.16,13.6,.22,slate)
  box(x,13.4,-49.16,.26,.38,.54,slate)
  if(j<8)windows(x+4,1.55,-49.42,4.5,1.15,5)
 }
 box(76,13.58,-49.21,64.5,.28,.38,slate)
 box(41.5,4.22,-57,5,8.5,14,ivory)
 windows(41.5,5.1,-49.92,4.8,6.2,5)
 roofSpan(41.5,-49,5.1,3.2,3.04,1.68,0xe3a657)
 block(41.5,-57,5,14)
 // Concrete aprons, parking lines, drains and double-arm harbour lights.
 for(const [x,z,w,d] of [[51,-79,114,69],[116,-83,16,58],[-71,-72,60,54]]){
  box(x,-.034,z,w,.12,d,0xb4b0a5)
  for(let j=1;j<w/4;j++)box(x-w/2+j*4,.03,z,.018,.01,d,0x817e76)
  for(let j=1;j<d/4;j++)box(x,.03,z-d/2+j*4,w,.01,.018,0x817e76)
 }
 for(let i=0;i<16;i++)box(116,.044,-52-i*3.4,8,.012,.1,ivory)
 box(121,.042,-80,.34,.02,54,slate)
 for(let x=1;x<119;x+=13){
  column(x,3.56,-45,.16,7.12,slate)
  for(const k of [-1,1]){
   box(x+k*.82,7.22,-45,1.76,.085,.085,slate,plain,0,k*.16)
   box(x+k*1.67,7.36,-45,.68,.14,.29,dark)
  }
 }
 // Marine fuel canopy and mobile boat hoist.
 const yellow=0xffd223
 box(-82,6.8,-69,15,.71,10,trim)
 box(-82,7.13,-69,15.1,.38,10.1,yellow)
 for(const x of [-87,-77]){
  block(x,-69,2.5,1.7)
  box(x,3.22,-69,.63,6.44,.63,trim)
  box(x,.11,-69,4,.22,2,slate)
  box(x+1.1,1.04,-69,1.16,1.9,.86,yellow)
  box(x+1.1,1.46,-68.54,1,.74,.12,0x185151)
  box(x+1.1,1.5,-68.46,.66,.35,.06,ivory)
  for(const k of [-1,1])column(x+k*1.75,.58,-68.25,.12,1.15,yellow)
 }
 for(const x of [-53,-44])for(const z of [-56,-46]){
  block(x,z,.9,1.7)
  box(x,5.6,z,.53,10.5,.6,0x135473)
  box(x,1,z,.85,1.26,1.7,dark)
  for(const dx of [-.23,.23])box(x+dx,6,z,.046,9.32,.05,slate)
 }
 box(-43,2.29,-55,1.5,1.85,1.78,0x315660,glass)
 box(-43,3.29,-55,1.7,.2,2,trim)
 // Paved forecourt. Slight colour changes between pours and granular aggregate.
 const paving=document.createElement('canvas')
 paving.width=paving.height=1024
 const ctx=paving.getContext('2d')
 let seed=49
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const v=178+Math.floor(12*rnd())
  ctx.fillStyle='rgb('+v+','+(v-3)+','+(v-11)+')';ctx.fillRect(i*128,j*128,128,128)
  ctx.strokeStyle='#867e71';ctx.lineWidth=.85;ctx.strokeRect(i*128,j*128,128,128)
 }
 const pixels=ctx.getImageData(0,0,1024,1024)
 for(let j=0;j<pixels.data.length;j+=4){
  const n=(rnd()+rnd()-1)*32
  for(let k=0;k<3;k++)pixels.data[j+k]+=n
 }
 ctx.putImageData(pixels,0,0)
 const aggregate=new T.CanvasTexture(paving)
 aggregate.colorSpace=T.SRGBColorSpace;aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping
 aggregate.repeat.set(2,2);aggregate.anisotropy=8
 const concrete=new T.MeshStandardMaterial({map:aggregate,roughness:.95,bumpMap:aggregate,bumpScale:.012})
 box(23,-.064,-22.8,46,.19,45,0xffffff,concrete)
 box(23,-1.15,-21,46,2.15,42,0x716e63)
 box(-.06,-.24,-21,.42,.52,42,0xa39e8f)
 for(let i=0;i<14;i++){
  box(-.14,-1.29,-1.6-i*3,.55,1.74,.51,0x4d5052)
  box(-.42,-.95,-1.6-i*3,.38,.53,.53,0x23292a)
 }

 box(76,-1.13,-46.7,64,2.15,5,0x736e62)
 for(let x=0;x<106;x+=2.5){
  const z=x<46?0:-44.2
  box(x,-.27,z,.28,.42,.37,0xc2c0b9)
  box(x,-1.05,z,.55,1.25,.45,0x3f4343)
 }
 for(const x of [8,17,29,38])block(x,-46.2,.55,.55)
 box(17,-.066,-44,34,.19,2.5,0xdddddd,concrete)
 for(const x of [2,11,22,34,43]){
  box(x,.05,-26,.085,.012,30,0xf7f3dd)
  box(x+1.65,.05,-11,3.35,.01,.1,0xf7f3dd)
 }
 for(let x=1;x<46;x+=3){
  box(x,.056,-41,.15,.025,.43,slate)
  box(x+1.43,.043,-41,2.84,.016,.18,slate)
 }
 // Upper quay railing and brick-coloured slats leave gaps at the walkways.
 for(const x of [8,24,40]){
  rail(x,-.85,.03,12)
  for(let j=0;j<5;j++)box(x,.14+j*.16,-.88,12,.13,.06,j%2?0x934626:0xac5c38)
  for(const k of [-1,1]){
   box(x+6*k,.48,-1.03,.25,.95,.25,slate)
   box(x+6*k,.95,-1.03,.26,.07,.26,ivory)
  }
 }
 for(let x=50;x<105;x+=12){
  rail(x,-45.25,0,12)
  for(let j=0;j<5;j++)box(x,.14+j*.16,-45.3,12,.13,.06,0x994525)
 }
 const trees=new T.TextureLoader().load('assets/textures/tree.webp')
 trees.colorSpace=T.SRGBColorSpace
 const foliage=new T.MeshLambertMaterial({map:trees,side:T.DoubleSide,alphaTest:.42})
 const plane=new T.PlaneGeometry()
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const shadow=shade.getContext('2d'),fade=shadow.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#211e1c99');fade.addColorStop(1,'#211e1c00')
 shadow.fillStyle=fade;shadow.fillRect(0,0,128,128)
 const ao=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false})
 function contact(x,z,w,d){
  const m=new T.Mesh(plane,ao)
  m.position.set(x,.059,z);m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;site.add(m)
 }
 contact(23,-49,53,10)
 contact(76,-49,82,9)
 contact(109,-65,8,47)
 for(const x of [-87,-77])contact(x,-69,10,6)
 for(const x of [3,12,31,42,56,79,96]){
  const z=x<45?-42:-46.7
  box(x,.25,z,2.6,.48,1.4,0xaaa296)
  box(x,.51,z,2.38,.06,1.2,0x68523e)
  block(x,z,2.6,1.4)
  contact(x,z,5.1,3.1)
  const h=4.5+1.55*rnd()
  for(const angle of [0,Math.PI/2]){
   const m=new T.Mesh(plane,foliage)
   m.position.set(x,h/2+.51,z);m.rotation.y=angle-.32;m.scale.set(h*.87,h,1)
   m.castShadow=true;site.add(m)
  }
  for(const k of [-1,1])box(x+.28*k,1.71,z,.08,2.6,.08,0x806142,plain,0,k*.22)
 }
 function plaque(x,y,z,w,h,text,color){
  const label=document.createElement('canvas')
  label.width=1024;label.height=Math.round(1024*h/w)
  const g=label.getContext('2d')
  g.fillStyle=color;g.fillRect(0,0,label.width,label.height)
  g.fillStyle='#faf9eb';g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+label.height*.64+'px sans-serif';g.fillText(text,512,label.height*.53,967)
  const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissive:0x1c1916}))
  m.position.set(x,y,z);site.add(m)
 }
 plaque(23,3.66,-45.27,9.7,.86,'WANGSAN   MARINA','#233944')
 for(const x of [12,23,34]){
  box(x,1.5,-48.48,3.2,3,.32,slate)
  windows(x,1.44,-48.24,2.95,2.78,2)
  for(const k of [-1,1])column(x+.17*k,1.37,-47.99,.043,.75,trim)
  box(x,.07,-47.6,4,.14,1.35,slate)
 }
 // Trim around the terminal, workshop booth and service equipment.
 for(const z of [-48,-82])for(const x of [7,39])column(x,5.57,z,.12,11,slate)
 for(const x of [20.2,25.8])rail(x,-47.38,7.95,4.5)
 box(110,1.4,-55,3.4,2.8,7,ivory,siding)
 box(110,2.86,-55,3.7,.19,7.3,slate)
 block(110,-55,3.4,7)
 for(const z of [-53,-55,-57]){
  box(111.76,1.65,z,.16,1.32,1.41,0x647581,glass)
  box(111.87,1.65,z,.08,1.34,.07,trim)
 }
 plaque(-82,6.96,-63.91,5.8,.86,'S-OIL    선박주유소','#15684b')
 for(const x of [-87,-77]){
  for(const z of [-72,-66])box(x,6.4,z,2.12,.09,.53,0xfff8dd)
  for(const k of [-1,1]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(x+1.1+k*.46,1.85,-68.49),new T.Vector3(x+1.1+k*.81,.58,-68.3),new T.Vector3(x+1.1+k*.53,.48,-68.29),new T.Vector3(x+1.1+k*.43,1.19,-68.28)])
   site.add(new T.Mesh(new T.TubeGeometry(curve,22,.034,6),new T.MeshStandardMaterial({color:dark})))
  }
 }
 for(const x of [-53,-44]){
  box(x,10.7,-51,.65,.68,11,0x296482)
  for(const k of [-1,1])box(x+k*.41,.64,-46,.4,1.32,1.46,dark)
 }
 for(const z of [-56,-46])box(-48.5,10.66,z,9,.56,.58,0x346781)
 // Low, directional safety rails at the lift and shutter aprons.
 for(const x of [-53,-44]){
  for(let j=0;j<6;j++){
   column(x, .54,-58+j*2.6,.07,1.08,yellow)
   box(x,.93,-58+j*2.6,.085,.19,.085,dark)
  }
  for(const y of [.42,1.02])box(x,y,-51.5,.068,.064,13,trim)
 }
 for(const z of [-60,-70,-84,-94]){
  for(let i=0;i<3;i++){
   column(109+i*.9,.54,z,.18,1.12,yellow)
   column(109+i*.9,.81,z,.19,.21,dark)
  }
 }
 for(const {geo,mat,list} of batches.values()){
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)})
  mesh.castShadow=mesh.receiveShadow=true;site.add(mesh)
 }
 return site
}
