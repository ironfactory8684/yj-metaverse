import * as T from 'three'
import {avatar} from '../player/avatar.js'
import {around,blocks,entryNear,exitFrom,free,furniture,plinth,rides,roomAt,rooms,rotunda,seats,stairs} from './paradise-interior-layout.js'
const {sin,cos,PI,abs,hypot,max,min,round,floor}=Math
const tau=PI*2,reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
const random=n=>{const s=sin(n*91.17+4.1)*43758.5453;return s-floor(s)}
const mix=(a,b,t)=>a+(b-a)*t
const cream=0xf0e8da,white=0xf6f4ef,vein=0x6b6765,bronze=0x5a4636,gold=0xd9a441,dark=0x24232a,walnut=0x5b3a28,teal=0x0c4a47,warm=0xffdca6

export function paradiseHall(display){
 const scene=new T.Scene(),o=new T.Object3D()
 scene.background=new T.Color(0x15131a)
 const groups=rooms.map(()=>{const g=new T.Group();scene.add(g);return g})
 let g=groups[0],bins=new Map()
 // Every solid is an instance of a unit shape, batched per room.
 const shapes={box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,20,14),drum:new T.CylinderGeometry(1,1,1,28),cone:new T.ConeGeometry(1,1,24),bead:new T.OctahedronGeometry(1),hoop:new T.TorusGeometry(1,.02,6,72)}
 const paints={
  matt:new T.MeshLambertMaterial(),gloss:new T.MeshStandardMaterial({roughness:.28,metalness:.12}),
  metal:new T.MeshStandardMaterial({roughness:.3,metalness:.4}),glow:new T.MeshBasicMaterial(),tint:new T.MeshBasicMaterial()
 }
 function put(shape,paint,color){
  o.updateMatrix()
  const key=shape+' '+paint
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push([o.matrix.clone(),new T.Color(color)])
 }
 function solid(shape,x,y,z,w,h,d,color,paint='matt',yaw=0,rx=0,rz=0){
  o.position.set(x,y,z);o.rotation.set(rx,yaw,rz,'YXZ');o.scale.set(w,h,d);put(shape,paint,color)
 }
 const box=(...p)=>solid('box',...p),ball=(...p)=>solid('ball',...p),drum=(...p)=>solid('drum',...p)
 const hoop=(x,y,z,rx,rz,color,paint='glow')=>solid('hoop',x,y,z,rx,rz,min(rx,rz),color,paint,0,PI/2)
 function beam(a,b,w,h,color,paint='matt'){
  o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.rotation.set(0,0,0);o.scale.set(w,h,hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))
  o.lookAt(...b);put('box',paint,color)
 }
 function flush(target=g){
  for(const [key,list] of bins){
   const [shape,paint]=key.split(' '),m=new T.InstancedMesh(shapes[shape],paints[paint],list.length)
   list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
   target.add(m)
  }
  bins=new Map()
 }
 // Canvas pictures. Drawing units are metres, y runs downwards.
 function picture(w,h,ppm,draw){
  const canvas=document.createElement('canvas');canvas.width=min(2048,round(w*ppm));canvas.height=min(2048,round(h*ppm))
  const c=canvas.getContext('2d');c.scale(canvas.width/w,canvas.height/h);draw(c)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapS=map.wrapT=T.RepeatWrapping
  return map
 }
 const fill=(c,color,...r)=>{c.fillStyle=color;c.fillRect(...r)}
 function text(c,words,x,y,size,color,width,font='500'){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  // Browsers drop sub-pixel fonts, so set the type large and scale it down.
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.font=font+' 100px "Avenir Next",Optima,sans-serif';c.fillText(words,0,4,width*100/size);c.restore()
 }
 const lit=map=>new T.MeshBasicMaterial({map}),matt=map=>new T.MeshLambertMaterial({map})
 function hang(mat,x,y,z,w,h,yaw=0,rx=0,target=g){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,yaw,0,'YXZ');target.add(m);return m
 }
 function sign(words,x,y,z,w,h,yaw,color,back){
  const mat=lit(picture(w,h,Math.min(160,1024/w),c=>{if(back)fill(c,back,0,0,w,h);text(c,words,w/2,h/2,h*.62,color,w*.94)}))
  mat.transparent=!back
  return hang(mat,x,y,z,w,h,yaw)
 }
 // Reflections are a flipped copy of the room beneath a translucent floor.
 const floors=[]
 function ground(map,x,z,w,d,repeat,opacity=1,geometry=new T.PlaneGeometry(w,d)){
  if(repeat)map.repeat.set(...repeat)
  const mat=new T.MeshLambertMaterial({map,transparent:opacity<1,opacity})
  const m=new T.Mesh(geometry,mat);m.rotation.x=-PI/2;m.position.set(x,0,z);m.renderOrder=2;floors.push([rooms.indexOf(rooms.find((_,i)=>groups[i]===g)),m]);return m
 }
 // A wall run along x or z with openings: [centre, width, height].
 function wall(axis,at,from,to,h,openings,color,paint='matt',thick=.4){
  const part=(a,b,y0,y1)=>{if(b-a<.01)return;const m=(a+b)/2,y=(y0+y1)/2;axis==='x'?box(m,y,at,b-a,y1-y0,thick,color,paint):box(at,y,m,thick,y1-y0,b-a,color,paint)}
  let a=from
  for(const [c,w,top] of openings){part(a,c-w/2,0,h);part(c-w/2,c+w/2,top,h);a=c+w/2}
  part(a,to,0,h)
 }
 function crystal(x,y,z,r){
  for(let k=0;k<3;k++){
   const q=r*(1-k*.26),n=round(q*26)
   for(let i=0;i<n;i++)solid('bead',x+q*cos(i*tau/n),y-k*.24,z+q*sin(i*tau/n),.035,.2,.035,i%3?0xfff3da:0xffd79a,'glow')
   hoop(x,y+.2-k*.2,z,q,q,gold,'metal')
  }
  drum(x,y+.9,z,.04,1.6,.04,bronze)
 }
 // Furniture is placed in its own frame: u forward, v to the right.
 function frame(x,z,yaw){
  return (shape,u,y,v,w,h,d,color,paint)=>solid(shape,x+u*cos(yaw)-v*sin(yaw),y,z+u*sin(yaw)+v*cos(yaw),w,h,d,color,paint,-yaw)
 }
 const pieces={
  chair:(p,c=0xd9cbb5)=>{p('box',0,.36,0,.72,.2,.76,c);p('box',-.36,.72,0,.14,.72,.8,c);for(const v of [-.4,.4])p('box',-.04,.5,v,.7,.3,.12,c);p('drum',0,.13,0,.3,.26,.3,bronze)},
  teal:p=>pieces.chair(p,teal),
  sofa:p=>{p('box',0,.36,0,.85,.22,2.3,0xcdbda4);p('box',-.42,.7,0,.18,.62,2.4,0xc1af94);for(const v of [-1.15,1.15])p('box',0,.5,v,.85,.34,.16,0xc1af94);for(const [v,c] of [[-.8,0x2f5d62],[-.4,0xe9ddc8],[.8,0xb58745]])p('box',-.24,.64,v,.14,.36,.38,c);p('box',0,.13,0,.7,.24,2.1,bronze)},
  table:p=>{p('drum',0,.46,0,.48,.05,.48,0xf4f0e8,'gloss');p('drum',0,.22,0,.07,.44,.07,gold,'metal');p('ball',0,.6,0,.1,.12,.1,0xc77a84)},
  bistro:p=>{p('drum',0,.73,0,.42,.04,.42,0xe9e2d6,'gloss');p('drum',0,.36,0,.04,.72,.04,dark);p('drum',0,.03,0,.26,.04,.26,dark)},
  cafe:p=>{p('box',0,.45,0,.42,.05,.42,0x8d6b4a);p('box',-.2,.72,0,.04,.46,.42,0x8d6b4a);for(const u of [-.17,.17])for(const v of [-.17,.17])p('box',u,.22,v,.04,.44,.04,dark)},
  cart:p=>{
   p('box',0,.62,0,2.1,.8,1.2,0xf3d9da);p('box',0,1.05,0,2.25,.07,1.35,0xfaf3ea);p('box',0,.62,.61,1.7,.4,.03,0xcf6c80)
   for(const u of [-1,1])for(const v of [-.55,.55])p('box',u,1.6,v,.06,1.2,.06,gold,'metal')
   for(let i=-3;i<=3;i++)p('box',i*.36,2.25,0,.36,.12,1.6,i%2?0xf9f1ea:0xdd7f90)
   for(let i=0;i<9;i++)p('ball',-.8+i*.2,1.16,.2-(i%3)*.2,.08,.09,.08,[0xe0b354,0xb9506a,0x6d9d8b][i%3])
   p('box',0,2.1,.7,1.9,.05,.05,warm,'glow');for(const u of [-.7,.7])p('drum',u,.2,.66,.2,.4,.05,bronze)
  },
  planter:p=>{p('box',0,.25,0,3.1,.5,1.5,0x9e988d);p('box',0,.52,0,2.5,.1,.95,0x4c3a2b);for(let i=0;i<9;i++)p('ball',-1+i*.25,.85+.25*sin(i*2),.2*cos(i*3),.36,.42,.36,i%2?0x4d7043:0x6b8a51)},
  tram:p=>{ // Heritage-tram kiosk with a striped awning.
   p('box',0,.45,0,3.6,.5,9.4,0x33475c);p('box',0,1.1,0,3.7,.9,9.6,0x4f7896);p('box',0,1.5,0,3.78,.1,9.7,0xf0e7d2);p('box',0,3.15,0,3.9,.35,9.9,0xf0e7d2);p('box',0,3.5,0,2.6,.4,8.6,0x4f7896)
   for(let i=0;i<=6;i++)for(const u of [-1.8,1.8])p('box',u,2.25,-4.7+i*1.567,.14,1.5,.14,0x4f7896)
   p('box',0,2.25,0,3.3,1.3,9,warm,'glow')
   for(let i=0;i<14;i++)p('box',-2.25,2.95,-4.55+i*.7,1,.06,.7,i%2?0xf5efe4:0x4f7896)
   for(const v of [-3,3])p('drum',0,.24,v,.42,.42,.42,dark)
  }
 }

 // ---------- Lobby, front desk and lounge ----------
 const marble=w=>picture(8,8,96,c=>{
  fill(c,w,0,0,8,8)
  for(let i=0;i<70;i++){c.strokeStyle=['#8f878018','#6c655f20','#ffffff50'][i%3];c.lineWidth=.02+random(i)*.09;c.beginPath();let x=random(i+3)*8,y=random(i+7)*8;c.moveTo(x,y);for(let j=0;j<6;j++)c.lineTo(x+=random(i*7+j)-.2,y+=random(i*5+j)*.6-.2);c.stroke()}
  for(const y of [0,4])fill(c,'#8d8986',0,y,8,.55)
  for(let i=0;i<8;i++)fill(c,'#b9b2a855',i,0,.02,8)
  for(const y of [.55,2.3,4.55,6.3])fill(c,'#b9b2a855',0,y,8,.02)
 })
 ground(marble('#ebe6dd'),0,3,62,18.4,[62/8,18.4/8],.82)
 const plaster=(x,z,w,d,y,tone=0xf5efe4)=>box(x,y+.2,z,w,.4,d,tone)
 wall('x',-6.2,-9,9,8,[[0,5.2,5]],cream);wall('x',12.2,-9,9,8,[[0,7,4.4]],cream)
 for(const s of [-1,1]){
  wall('z',s*9.2,-6.2,12.2,8,[[1,9.4,5.4]],cream)
  wall('x',-6.2,min(s*9.4,s*31),max(s*9.4,s*31),6.4,[],cream);wall('x',8.2,min(s*9.4,s*31),max(s*9.4,s*31),6.4,[],0xd8ccb9);wall('z',s*31.2,-6.2,8.2,6.4,[],cream)
  plaster(s*20.2,1,22,14.6,6.4)
  for(const z of [-.9,2.9]){box(s*9,2.7,z,.9,5.4,.9,white,'gloss');box(s*9,.35,z,1.1,.7,1.1,vein,'gloss')}
  for(const [x,z] of [[4.6,-5.7],[7.9,-5.7],[4.6,11.7],[7.9,11.7]]){box(s*x,4,z,1.2,8,.5,white);box(s*x,2.4,z+(z<0?.27:-.27),.9,4.8,.06,vein,'gloss')}
  // Tall windows with curtains.
  for(let i=0;i<4;i++){
   const x=s*(13+i*4.8);box(x,3.1,7.93,3,4.6,.08,0xcfe5ef,'glow');for(const u of [-1.5,0,1.5])box(x+u,3.1,7.85,.09,4.7,.12,bronze);box(x,2.2,7.85,3,.08,.12,bronze)
   for(const u of [-1,1])for(let k=0;k<4;k++)box(x+u*(1.65+k*.16),3,7.75+.05*(k%2),.15,5.2,.16,0xb8a48c)
  }
  for(const x of [15.4,25]){hoop(s*x,6.32,1,3.4,2.4,warm);crystal(s*x,5.6,1,1.25)}
 }
 plaster(0,3,18.8,18.6,8)
 // Raised mouldings give the plain walls their hotel panelling.
 const panelling=(axis,at,side,from,to,y0,y1,n)=>{
  const w=(to-from)/n,put=(m,y,a,b)=>axis==='x'?box(m,y,at+side*.23,a,b,.06,gold,'metal'):box(at+side*.23,y,m,.06,b,a,gold,'metal')
  for(let i=0;i<n;i++){const m=from+(i+.5)*w;for(const y of [y0,y1])put(m,y,w-.4,.035);for(const u of [-1,1])put(m+u*(w/2-.2),(y0+y1)/2,.035,y1-y0)}
 }
 for(const s of [-1,1]){
  for(const [y0,y1] of [[.4,1.3],[1.6,5.3]]){panelling('z',s*31.2,-s,-6,8,y0,y1,4);panelling('z',s*9.2,-s,6,12,y0,y1,2)}
  panelling('z',s*9.2,-s,-6,12,5.9,7.5,6);panelling('x',12.2,-1,-8.8,8.8,5.1,7.4,5);panelling('x',-6.2,1,-8.8,8.8,6.1,7.5,5)
 }
 for(const r of [1,1.04]){hoop(0,7.94,1,6.2*r,4.8*r,warm)}
 solid('drum',0,7.93,1,5.8,.05,4.5,0xf1e2c6,'glow');crystal(0,6.9,1,1.9)
 for(const x of [-2.5,0,2.5]){box(x,2.1,12,2.3,4.2,.1,0xdcebf0,'glow');for(const u of [-1.2,1.2])box(x+u,2.1,11.9,.12,4.2,.2,gold,'metal');box(x,1.15,11.85,.08,.9,.12,gold,'metal')}
 sign('PARADISE HOTEL & RESORT',0,5.6,11.95,6,.55,PI,'#7a5a2c')
 sign('WOW SPACE  ·  PARADISE WALK  ·  PLAZA',0,5.45,-5.95,6.4,.42,0,'#7a5a2c')
 {
  // Original winged sculpture on a gilded plinth.
  box(0,.08,0,2.1,.16,2.1,0x3b332c,'gloss');box(0,1.05,0,1.45,1.8,1.45,0xb98f4c,'metal');box(0,1.98,0,1.55,.08,1.55,gold,'metal')
  ball(0,3.05,0,.3,1.1,.38,gold,'metal');for(let i=0;i<7;i++)ball(0,4.1+i*.13,.1+.32*sin(i*.45),.2-.014*i,.2,.2-.014*i,gold,'metal')
  solid('cone',0,5,.62,.07,.4,.07,gold,'metal',0,PI/2)
  for(const s of [-1,1])for(let layer=0;layer<2;layer++)for(let i=0;i<15;i++){
   const a=.22+i*.078,l=(1.2+1.9*sin(.5+i*.15))*(layer? .58:1)
   solid('ball',s*(.3+i*.045+sin(a)*l/2),3.75-i*.055+cos(a)*l/2,-.12-layer*-.09+.02*i,.13,l/2,.05,layer?0xf0c566:gold,'metal',0,0,-s*a)
  }
 }
 {
  const swirl=picture(20,5,60,c=>{
   fill(c,'#e9e5de',0,0,20,5)
   for(let i=0;i<64;i++){
    c.strokeStyle=['#25272b','#8b8a8a','#5b5c60','#c6c1b8'][i%4];c.lineWidth=.03+.09*random(i);c.beginPath()
    for(let x=0;x<=20;x+=.2)c.lineTo(x,i*.12-1.2+.8*sin(x*.45+i*.05)+.45*sin(x*1.15-i*.11)+.2*sin(x*2.3+i*.3))
    c.stroke()
   }
   for(let k=0;k<3;k++)for(let i=0;i<9;i++)fill(c,['#d8c08c','#8ba0ac','#efe8da'][i%3],3.2+k*5.6+i*.24,.7,.2,3.7)
  })
  hang(matt(swirl),20,3.2,-5.97,20,5)
  for(const x of [16,23.5]){
   box(x,.55,-3.5,5.4,1.1,.9,walnut,'gloss');box(x,1.13,-3.5,5.7,.07,1.1,0xe9e2d5,'gloss');box(x,.2,-3.02,5.4,.05,.04,warm,'glow')
   for(let i=-3;i<=3;i++)box(x+i*.8,.62,-3.03,.03,.85,.04,gold,'metal')
   for(const u of [-2,2]){drum(x+u,1.35,-3.5,.05,.4,.05,gold,'metal');drum(x+u,1.68,-3.5,.2,.28,.2,0xffe7bd,'glow')}
   for(const u of [-.7,.7])box(x+u,1.4,-3.65,.5,.34,.04,dark)
  }
  sign('RECEPTION',20,5.95,-5.94,3.4,.42,0,'#4a3b2c','#e9dfcc')
  // Lounge bar: marble counter, lit bottle shelves and a chevron floor.
  box(-20.5,.52,-3.2,8.2,1.04,.9,0xe9e6e1,'gloss');box(-20.5,1.08,-3.2,8.5,.08,1.15,white,'gloss');box(-20.5,.1,-2.7,8.2,.06,.05,warm,'glow')
  box(-20.5,2.3,-5.7,8.4,4.2,.5,walnut)
  for(let j=0;j<4;j++){box(-20.5,1.2+j*.8,-5.42,8,.05,.3,warm,'glow');for(let i=0;i<30;i++)drum(-24.3+i*.26,1.42+j*.8,-5.38,.05,.34+.1*random(i+j*9),.05,[0x4e7a50,0xb36a2c,0xd8d2c0,0x6d2f3a][floor(random(i*3+j)*4)],'gloss')}
  for(let i=0;i<7;i++){const x=-23.8+i*1.1;drum(x,.75,-2.05,.2,.08,.2,teal);drum(x,.37,-2.05,.03,.74,.03,gold,'metal');drum(x,2.9,-3.2,.12,.2,.12,warm,'glow');drum(x,4.7,-3.2,.012,3.4,.012,dark)}
  sign('LOUNGE PARADISE',-20.5,4.9,-5.4,4.4,.5,0,'#f2ddb0')
  const chevron=ground(picture(2,2,128,c=>{fill(c,'#f1ede6',0,0,2,2);c.fillStyle='#292a2e';for(let i=-1;i<3;i++){c.beginPath();c.moveTo(0,i);c.lineTo(1,i+1);c.lineTo(2,i);c.lineTo(2,i+.5);c.lineTo(1,i+1.5);c.lineTo(0,i+.5);c.fill()}}),-20.5,-1.9,9,2.6,[4.5,1.3])
  chevron.position.y=.012
  const rug=(x,z,colors)=>{const m=ground(picture(9,5,40,c=>{fill(c,colors[0],0,0,9,5);for(let i=0;i<60;i++){c.fillStyle=colors[1+i%3];c.beginPath();c.ellipse(random(i)*9,random(i+50)*5,.3+random(i+9),.2+random(i+5)*.5,i,0,tau);c.fill()}}),x,z,9,5);m.position.y=.014}
  rug(21.5,.8,['#cfc3b2','#b9ab98','#ded4c5','#a89a89']);rug(-17.5,3,['#3f6a80','#d8cdb8','#2d4f68','#c79f5a'])
 }
 for(const [k,x,z,yaw] of furniture)if(z>-10)pieces[k](frame(x,z,yaw))
 flush()

 // ---------- WOW Space ----------
 g=groups[1]
 {
  const {x:cx,z:cz,r}=rotunda,at=(q,t,y)=>{const [x,z]=around(q,t);return [x,y,z]}
  // Tangential blocks run along the wall; radial ones point at the centre.
  const along=(q,t,y,w,h,d,color,paint)=>{const [x,z]=around(q,t);box(x,y,z,w,h,d,color,paint,-t)}
  const disc=picture(30,30,68,c=>{
   fill(c,'#e9e4db',0,0,30,30);c.translate(15,15)
   for(let ring=0;ring<8;ring++)for(let i=0;i<20;i++){
    const a=(i+(ring%2)/2)*tau/20
    c.strokeStyle=(ring+i)%2?'#9a948f':['#d9d2c6','#efeae2'][ring%2];c.lineWidth=1.1;c.beginPath();c.arc(0,0,5.8+ring*1.2,a,a+tau/20-.012);c.stroke()
   }
   c.fillStyle='#f4f1ea';c.beginPath();c.arc(0,0,5.1,0,tau);c.fill();c.fillStyle='#1c1c20';c.beginPath();c.arc(0,0,4.2,0,tau);c.fill()
  })
  ground(disc,cx,cz,0,0,null,.8,new T.CircleGeometry(r,64))
  ground(marble('#ebe6dd'),0,-8,5.2,4,[1,.5],.82);ground(marble('#ebe6dd'),0,-38.6,5.2,1.8,[1,.25],.82)
  const doorAt=t=>[0,PI/2,PI,PI*1.5].find(d=>abs(sin((t-d)/2))*2*r<2.8)
  for(let i=0;i<48;i++){
   const t=(i+.5)*tau/48,w=1.99,door=doorAt(t)
   if(door===undefined)along(r+.2,t,3,w,6,.4,cream);else along(r+.2,t,5.2,w,1.6,.4,cream)
   along(r+.2,t,9.3,w,6.6,.4,0xd6c4a8)
   along(13.5,t,6,w*.93,.5,3.1,0xf7f2e8);along(11.93,t,5.68,1.6,.06,.05,warm,'glow')
   if(i%2)box(...at(r-.05,t,9),1.1,3.6,.06,0xcfe0ea,'glow',-t)
   along(14.9,t,12.4,w,.7,.9,0xfaf5ea);along(14.2,t,12.75,1.86,.1,.12,warm,'glow')
   for(const q of [0,1,2])box(...at(11.95,t+(q-1)*tau/144,6.75),.04,1,.04,bronze)
  }
  hoop(cx,7.28,cz,11.95,11.95,bronze,'metal');hoop(cx,7.24,cz,11.98,11.98,bronze,'metal');hoop(cx,6.35,cz,11.95,11.95,bronze,'metal')
  for(let i=0;i<12;i++){
   const t=(i+.5)*tau/12
   along(14.3,t,6.1,1.5,12.2,.9,white);for(const s of [-1,1]){const u=t+s*.065;along(14.3,u,6.1,.4,12.2,.95,vein,'gloss')}
   along(13.7,t,2.7,.18,.6,.2,bronze);along(13.62,t,2.7,.12,.44,.1,0xffdf9f,'glow')
  }
  // Shallow dome with a mirrored oculus.
  const shell=new T.Mesh(new T.SphereGeometry(20,64,12,0,tau,0,.86),new T.MeshLambertMaterial({color:0xc4b092,side:T.BackSide}))
  shell.position.set(cx,-.3,cz);shell.scale.y=.96;shell.position.y=12.75-20*.96*cos(.86);g.add(shell)
  hoop(cx,18.1,cz,4.8,4.8,warm);drum(cx,18.5,cz,4.3,.2,4.3,0xb7b3ad,'metal');hoop(cx,18.35,cz,3.4,3.4,white)
  // Crystal strands gathered into a faceted drop.
  for(let i=0;i<190;i++){
   const q=3*Math.sqrt((i+.5)/190),a=i*2.39996,x=cx+q*cos(a),z=cz+q*sin(a),low=6.6+2.5*(q/3)**1.2,high=10.2-.5*(q/3)
   box(x,(high+18.3)/2,z,.012,18.3-high,.012,0xe9e2d2,'glow')
   for(let y=low;y<high;y+=.24)solid('bead',x,y,z,.05,.075,.05,i%7?0xfff8ea:0xffd694,'glow')
  }
  // Curved stair sweeping up the west side to the gallery.
  const n=30,step=(stairs.to-stairs.from)/n,rise=stairs.rise/n
  for(let i=0;i<n;i++){
   const t=stairs.from+(i+.5)*step,y=(i+1)*rise,[x,z]=around(stairs.r,t)
   box(x,y-rise/2,z,abs(step)*stairs.r+.12,rise,2.5,0xd9d0c2,'gloss',-t);box(x,y-.42,z,abs(step)*stairs.r+.1,.62,2.6,0xfaf4e8,'matt',-t)
   for(const q of [10.1,12.7]){
    const a=at(q,t-step/2,y-rise),b=at(q,t+step/2,y)
    beam([a[0],a[1]-.25,a[2]],[b[0],b[1]-.25,b[2]],.14,.95,0xfaf4e8);beam([a[0],a[1]+1.05,a[2]],[b[0],b[1]+1.05,b[2]],.08,.07,walnut,'gloss');beam([a[0],a[1]-.68,a[2]],[b[0],b[1]-.68,b[2]],.05,.05,warm,'glow')
    for(const k of [-.25,.25])box(...at(q,t+k*step,y+.5-rise/2+k*rise),.03,1.05,.03,bronze)
   }
  }
  // Closed wing entrance and casino front. Guests only pass them by.
  {const [x,z]=around(15.1,-PI/2);box(x,2.2,z,.1,4.4,5.6,0xcbb89b);box(x+.1,1.9,z,.1,3.8,3,0x4b3a30,'gloss');for(const s of [-1,1])box(x+.18,1.9,z+s*.75,.08,3.4,1.3,gold,'metal');sign('PURPLE WING',x+.3,5.05,z,3.6,.5,PI/2,'#6b5230')}
  {const [x,z]=around(15.1,PI/2);box(x,2.2,z,.1,4.4,5.6,0x8f1420,'gloss');for(let i=-5;i<=5;i++)box(x-.1,2.2,z+i*.5,.07,4.2,.06,i%2?gold:0xe3586a,i%2?'metal':'glow');box(x-.15,1.7,z,.1,3.4,2.2,0x2b070c,'gloss');box(x-.22,1.7,z,.05,3.2,.06,gold,'metal')
   sign('PARADISE CASINO',x-.3,4.95,z,4.8,.6,-PI/2,'#ffe2a8','#7d0f1b')}
  // Central piece made for the game: a ribbed golden lantern in a bed of flowers.
  drum(cx,.18,cz,4.1,.36,4.1,0x1d1d21,'gloss');hoop(cx,.38,cz,4.05,4.05,warm)
  for(let i=0;i<14;i++){const a=i*tau/14;ball(cx+.72*cos(a),1.95,cz+.72*sin(a),.62,1.3,.62,i%2?0xf2b53c:0xe39d25,'gloss')}
  for(let i=0;i<14;i++){const a=(i+.5)*tau/14;box(cx+1.27*cos(a),1.95,cz+1.27*sin(a),.03,1.5,.03,0xffe9a8,'glow')}
  beam([cx,3.1,cz],[cx+.25,3.75,cz+.1],.2,.2,0x5c6a34)
  for(let i=0;i<260;i++){
   const a=i*2.39996,q=1.75+1.9*Math.sqrt(random(i)),x=cx+q*cos(a),z=cz+q*sin(a),h=.42+.55*(1-(q-1.7)/2)
   ball(x,h,z,.17,.15,.17,[0xf5f0e6,0xe9c1c4,0xd98a93,0x55703f,0x6f8a4c,0xf4d98a][i%6])
  }
 }
 for(const [k,x,z,yaw] of furniture)if(z<=-10&&z>-39)pieces[k](frame(x,z,yaw))
 flush()

 // ---------- Paradise Walk ----------
 g=groups[2]
 ground(picture(4,4,64,c=>{fill(c,'#f3f3f4',0,0,4,4);fill(c,'#d8d8dc',0,0,4,.02);fill(c,'#d8d8dc',0,0,.02,4)}),0,-60.8,9,43.6,[2.25,10.9],.7)
 for(const s of [-1,1]){
  box(s*4.7,2.6,-60.8,.4,5.2,43.6,white)
  for(let i=0;i<17;i++){const z=-41.4-i*2.42;box(s*4.42,2.6,z,.16,4.7,.85,0xffffff,'tint');for(const d of [-.52,.52])box(s*4.36,2.6,z+d,.32,5.2,.16,0xffffff)}
  box(s*4.45,.05,-60.8,.1,.06,43.6,0xffffff,'tint')
 }
 {
  const vault=new T.Mesh(new T.CylinderGeometry(4.6,4.6,43.6,40,1,true,PI/2,PI),new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}))
  vault.rotation.set(PI/2,0,0);vault.scale.z=.62;vault.position.set(0,5.1,-60.8);g.add(vault)
  for(let i=0;i<7;i++)for(const s of [-1,1])box(s*.6,7.86,-43-i*6,.1,.05,2.4,0xffffff,'tint')
  wall('x',-38.9,-4.9,4.9,8,[[0,5.2,5]],white);wall('x',-82.5,-4.9,4.9,8,[[0,8.6,5.4]],white)
  // Original glass solids on a rising black plinth.
  const [x,z,w,d]=plinth
  for(let i=0;i<9;i++){
   const h=.35+i*.1,v=z+d-1-i*2,color=[0xe0493f,0x2d9fc4,0xf0ae35,0x5c4bb0,0x3fa56e,0xe5709b,0x2d6fd0,0xf26d2e,0x26b0a4][i]
   box(x,h/2,v,w*2,h,2,0x17171b,'gloss')
   solid(['ball','box','cone','drum','bead'][i%5],x,h+.75,v,.52,i%5===1?1:.62,.52,color,'gloss',i*.5)
  }
 }
 flush()

 // ---------- Plaza ----------
 g=groups[3]
 const parquet=picture(8,8,64,c=>{
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   fill(c,['#cbbda8','#a99a88','#8f8f90','#b9b1a5','#77787c'][floor(random(i*13+j*7+(i>>1)*5)*5)],i,j,1,1)
   c.strokeStyle='#4a474422';c.lineWidth=.03
   for(let k=0;k<4;k++){c.beginPath();if((i+j)%2){c.moveTo(i,j+k/4);c.lineTo(i+1,j+k/4)}else{c.moveTo(i+k/4,j);c.lineTo(i+k/4,j+1)}c.stroke()}
  }
 })
 ground(parquet,0,-117,64.4,70.4,[14,15.4])
 const masonry=(c,w,h,color)=>{
  fill(c,color,0,0,w,h)
  for(let y=0,j=0;y<h;y+=.7,j++)for(let x=j%2?-.8:0,i=0;x<w;x+=1.6,i++)fill(c,['#ffffff18','#6b54380f','#ffe9c820'][(i*5+j*3)%3],x,y,1.56,.66)
 }
 {
  // Four storeys of deep square windows, as on Art Paradiso next door.
  const upper=matt(picture(35,14.8,56,c=>{
   masonry(c,35,14.8,'#cdbca5')
   for(let j=0;j<4;j++)for(let i=0;i<14;i++){
    const x=.55+i*2.5,y=.9+j*3.5
    fill(c,'#e7d9c4',x-.14,y-.14,1.68,2.18);fill(c,'#26241f',x,y,1.4,1.9);if(random(i*7+j*13)<.5)fill(c,random(i+j*5)<.5?'#ffc983':'#e8a55c',x+.1,y+.12,1.2,1.7);fill(c,'#1b1916',x+.66,y,.08,1.9)
   }
   for(let j=0;j<4;j++)fill(c,'#e3d6c2',0,j*3.5+3.4,35,.22)
  }))
  upper.map.repeat.set(2,1)
  hang(upper,-31.95,12.6,-117,70,14.8,PI/2)
  box(-31.8,5.15,-117,.7,.5,70,0xe6d9c4);box(-31.8,20.1,-117,.9,.6,70,0xe6d9c4)
 }
 const names=['BAKERY','GELATO','KITCHEN','KIDS','BEAUTY','COFFEE','GIFTS','NOODLES','DESSERT','FASHION','GRILL','FLOWERS','BOOKS','TOYS']
 const tones=['#f0b45f','#ef8f7f','#f3d08a','#e6785c','#f2c4c9','#d8a066']
 // Arched stone shopfronts, one five-metre bay each.
 const front=(k,name)=>picture(5,5,100,c=>{
  masonry(c,5,5,'#c9b8a0');const arch=(m,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(.55+m,5);c.lineTo(.55+m,2.45);c.arc(2.5,2.45,1.95-m,PI,0);c.lineTo(4.45-m,5);c.fill()}
  arch(0,'#8f7d66');arch(.14,'#1e1c1d');arch(.24,tones[k%6]);c.save();arch(.24,'#0000');c.clip()
  fill(c,'#fff3cf66',0,.5,5,1.7);fill(c,'#5a3d2a',.5,3.9,4,1.1);for(let j=0;j<2;j++)for(let i=0;i<13;i++)fill(c,['#7c3b34','#f8efdc','#446b66','#c98a3b'][floor(random(i+j*9+k*5)*4)],.95+i*.25,2.75+j*.6,.18,.3+.16*random(i+k))
  fill(c,'#3a2c24',.5,3.2,4,.05);fill(c,'#3a2c24',.5,3.8,4,.06);for(const x of [1.7,3.25])fill(c,'#221d1b',x,.4,.07,4.6)
  fill(c,'#211c1a',.5,2.08,4,.46);text(c,name,2.5,2.31,.3,'#ffe6b5',3);c.restore()
 })
 for(const s of [-1,1])for(let k=0;k<14;k++){
  const z=-84.5-k*5,gate=s<0?k===3:k===9
  if(gate){
   for(const d of [-2.15,2.15])box(s*32,2.5,z+d,.7,5,.7,s<0?0xe9dfd0:0xd3232f,'gloss');box(s*32,4.55,z,.7,.9,5,s<0?0x2a2622:0xf6ecd8)
   sign(s<0?'PARADISE ART SPACE':'WONDERBOX',s*31.6,4.55,z,4.4,.6,-s*PI/2,s<0?'#f3e3c4':'#c21f2c')
   if(s>0)for(let i=0;i<17;i++)ball(31.55,5.05,z-2.4+i*.3,.06,.06,.06,0xffe39a,'glow')
   continue
  }
  hang(lit(front(k+(s>0?3:0),names[(k*3+(s>0?5:0))%14])),s*31.9,2.5,z,5,5,-s*PI/2)
  box(s*31.7,2.2,z-2.5,.5,4.4,.55,0xdccdb6);box(s*31.45,3.3,z-2.5,.16,.4,.2,0xffdf9f,'glow')
 }
 // The east side steps back to a balcony of shops below the glazed upper wall.
 box(31.9,5.25,-117,.9,.5,70,0x26252a);box(31.4,5.05,-117,.08,.06,70,warm,'glow')
 hang(lit(picture(35,4,56,c=>{fill(c,'#2b2a30',0,0,35,4);for(let i=0;i<14;i++){fill(c,'#17171b',i*2.5+.1,.5,2.3,3.2);fill(c,['#8f6a43','#a9804f','#6d5a4a','#c0915a'][i%4],i*2.5+.2,.6,2.1,3)}fill(c,'#cdbca5',0,3.75,35,.25)})),32.05,7.6,-117,70,4,-PI/2)
 for(let i=0;i<=35;i++)box(31.45,6,-82.4-i*1.98,.04,1,.04,0x55555c);box(31.45,6.5,-117,.08,.08,70,0x9a9aa0,'metal');box(31.8,9.9,-117,1.2,.6,70,0xd6c7b0)
 // Three media screens hang over the balcony.
 const screen=display(true)
 for(let i=0;i<3;i++){box(31.2,14,-103.4-i*10.3,.4,6,9.9,0x111116);hang(screen,30.97,14,-103.4-i*10.3,9.6,5.6,-PI/2)}
 {
  const sky=lit(picture(20,18,40,c=>{const r=c.createLinearGradient(0,0,0,18);r.addColorStop(0,'#5f9fc4');r.addColorStop(1,'#d5e8ee');c.fillStyle=r;c.fillRect(0,0,20,18);for(let i=0;i<=8;i++)fill(c,'#2f3840',i*2.5-.07,0,.14,18);for(let j=0;j<=6;j++)fill(c,'#2f3840',0,j*3-.06,20,.12)}))
  sky.map.repeat.set(3,1);hang(sky,32.3,19,-117,70,18,-PI/2);hang(sky,0,17,-152.2,64,22);hang(sky,0,17,-82.1,64,22,PI);hang(sky,-32.2,24,-117,70,9,PI/2)
  // South portal back to the hotel, north doors to the street.
  wall('x',-82.2,-32,32,7,[[0,8.6,5.4]],0xcdbca5);wall('x',-152.1,-32,32,8,[],0xcdbca5)
  box(0,6.4,-82.7,15,2.6,.6,0x1c1b20,'gloss');sign('PARADISE HOTEL & RESORT   /   PARADISE CASINO',0,6.6,-83.03,13.5,.62,PI,'#ffe6b0')
  for(let i=0;i<5;i++)box(0,5.2-i*.001,-82.5-i*.5,9,.05,.07,warm,'glow')
  for(const s of [-1,1])for(let i=0;i<4;i++)hang(lit(front(i+s,['FOOD HALL','CAFE','STUDIO','MARKET'][i])),s*(7.5+i*5+2),2.5,-82.45,5,5,PI)
  for(let i=0;i<8;i++){const x=-24.5+i*7;box(x,2.3,-151.9,5.4,4.6,.1,0xbfe0ec,'glow');for(const u of [-2.7,-1.35,0,1.35,2.7])box(x+u,2.3,-151.8,.1,4.6,.16,bronze);box(x,4.7,-151.75,5.8,.3,.3,bronze)}
  sign('PARADISE CITY  PLAZA',0,6.4,-151.8,14,1,0,'#4b3a28')
 }
 {
  // Folded roof: big triangular planes fan out from the white column.
  const peak=[9,16.5,-110],rim=[[-33,21,-82],[-14,28,-82],[8,20,-82],[33,27,-82],[33,20.5,-104],[33,27.5,-128],[33,21,-153],[10,28,-153],[-10,20.5,-153],[-33,27,-153],[-33,21,-128],[-33,28,-104]]
  const sheets=[picture(6,6,48,c=>{fill(c,'#a0958c',0,0,6,6);for(let i=0;i<6;i++){fill(c,'#6f665f',i,0,.03,6);fill(c,'#bdb2a8',i+.03,0,.03,6)}}),
   picture(8,8,64,c=>{for(let j=0;j<20;j++)for(let i=0;i<14;i++)fill(c,['#a5683a','#d8a066','#7a4f33','#e7c08c','#8d8a88','#5b6c78'][floor(random(i*17+j*3)*6)],i*.58,j*.4,.55,.37)})]
   .map(map=>new T.MeshLambertMaterial({map,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.32}))
  const p=[[],[]]
  rim.forEach((a,i)=>{const b=rim[(i+1)%rim.length];p[i===8||i===11?1:0].push(...peak,...a,...b);beam(peak,a,.16,.16,0xd9cdbd)})
  p.forEach((v,i)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((_,k)=>k%3?[]:[v[k]/8,v[k+2]/8]),2));geo.computeVertexNormals();g.add(new T.Mesh(geo,sheets[i]))})
  box(peak[0],8.3,peak[2],1.2,16.6,1.2,white);box(peak[0],.3,peak[2],1.6,.6,1.6,0x77787c)
 }
 // Floating moon over the square.
 const moon=new T.Mesh(new T.SphereGeometry(3.4,48,32),lit(picture(20,10,50,c=>{fill(c,'#bfe3e6',0,0,20,10);for(let i=0;i<260;i++){c.fillStyle=['#8fc3cb55','#e6f7f266','#6fa5b455'][i%3];c.beginPath();c.ellipse(random(i)*20,random(i+400)*10,.1+random(i+9)*1.1,.1+random(i+5)*.7,i,0,tau);c.fill()}})))
 moon.position.set(-10,11.5,-123);g.add(moon);for(const s of [-1,1])beam([-10,14.8,-123],[-10+s*9,23,-123],.03,.03,0x999999)
 for(const [k,x,z,yaw] of furniture)if(z<-82)pieces[k](frame(x,z,yaw))
 for(const [x,z] of [[-25,-88],[-25,-112],[-25,-146],[25,-88],[25,-146],[25,-108]]){drum(x,2.1,z,.06,4.2,.06,dark);ball(x,4.3,z,.26,.26,.26,warm,'glow')}
 flush()

 // ---------- Art Space: the kinetic gallery ----------
 g=groups[4]
 ground(picture(4,4,48,c=>{fill(c,'#2a2b33',0,0,4,4);fill(c,'#40414c',0,0,4,.02);fill(c,'#40414c',0,0,.02,4)}),-45.1,-101,25.4,25,[6,6],.78)
 wall('x',-88.4,-58,-32.3,9,[],0xe8e4dd);wall('x',-113.6,-58,-32.3,9,[],0xe8e4dd);wall('z',-57.8,-113.6,-88.4,9,[],0xe8e4dd);wall('z',-32.45,-113.6,-88.4,9,[[-99.5,3.8,4.4]],0xe8e4dd)
 box(-45.1,9.2,-101,25.8,.4,25.6,0x1d1c22)
 for(let i=0;i<4;i++)for(const z of [-89,-113]){box(-54+i*6,7.6,z+(z>-100?-.9:.9),4.6,.08,.08,0x33333a);ball(-54+i*6,7.45,z+(z>-100?-.9:.9),.12,.12,.12,warm,'glow')}
 {
  // Colour studies painted for this gallery.
  const palettes=[['#f3e6cf','#d9573f','#e8a33c','#2f5d73'],['#1f2c3b','#d6a94b','#84a9b4','#f0e4cf'],['#efe6da','#3f6f63','#e08e79','#2c2b33'],['#d9b65c','#7a3340','#f4ead8','#365a7c']]
  const art=k=>matt(picture(4.6,3.2,110,c=>{const q=palettes[k%4];fill(c,q[0],0,0,4.6,3.2);for(let i=0;i<13;i++){c.globalAlpha=.82;c.fillStyle=q[1+i%3];c.beginPath();const x=random(i+k*20)*4.6,y=random(i+k*31)*3.2,r=.15+random(i+k*9)*.7;i%3?c.arc(x,y,r,0,random(i+k)*tau+2):c.rect(x,y,r*1.6,r*.5);c.fill()}}))
  for(let i=0;i<4;i++)for(const [z,yaw] of [[-88.62,PI],[-113.38,0]]){
   const x=-54+i*6;box(x,2.9,z,4.8,3.4,.08,0x3a342e);hang(art(i+(yaw?0:2)),x,2.9,z+(yaw?-.06:.06),4.6,3.2,yaw)
  }
 }
 drum(-45,.2,-101,4.55,.4,4.55,0x303240,'gloss');for(const r of [2,3,4.4])hoop(-45,.42,-101,r,r,warm)
 flush()
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.24,20,12),new T.MeshStandardMaterial({metalness:.37,roughness:.18,emissive:0x783307}),156)
 const cables=new T.InstancedMesh(shapes.box,new T.MeshBasicMaterial({color:0x4a4650}),156)
 lamps.frustumCulled=cables.frustumCulled=false;g.add(lamps,cables)
 const orbit=Array.from({length:156},(_,i)=>{const ring=floor(i/39),a=tau*(i%39+ring*.5)/39,r=1.3+ring*.92;lamps.setColorAt(i,new T.Color().setHSL(.055+.015*ring,.85,.68));return {a,ring,x:-45+r*sin(a),z:-101+r*cos(a)}})

 // ---------- Wonderbox: a fairground after dark ----------
 g=groups[5]
 ground(picture(4,4,72,c=>{fill(c,'#33454f',0,0,4,4);for(let j=0;j<8;j++)for(let i=0;i<8;i++){c.fillStyle=['#3d5661','#2c3d49','#486470','#38505a'][floor(random(i*7+j*11)*4)];c.beginPath();c.ellipse(i*.5+.25+(j%2)*.12,j*.5+.25,.23,.22,0,0,tau);c.fill()}}),53,-131,41.4,41.4,[10,10],.86)
 {
  const mural=lit(picture(40,14,48,c=>{
   const r=c.createLinearGradient(0,0,0,14);r.addColorStop(0,'#0b0d2b');r.addColorStop(.6,'#2a2264');r.addColorStop(1,'#6a3a86');c.fillStyle=r;c.fillRect(0,0,40,14)
   for(let i=0;i<220;i++){c.fillStyle=i%5?'#fff6d6':'#ffd36b';c.beginPath();c.arc(random(i)*40,random(i+300)*9,.02+.06*random(i+7),0,tau);c.fill()}
   for(let i=0;i<9;i++){c.fillStyle='#8a6fc030';c.beginPath();c.ellipse(random(i+60)*40,6+random(i)*5,3+random(i+2)*4,.8,0,0,tau);c.fill()}
   for(let i=0;i<4;i++){const x=5+i*10,y=3.4+i%2*1.6;for(let k=0;k<5;k++){c.fillStyle=['#e8564f','#f6d272','#4fb3b8'][(k+i)%3];c.beginPath();c.ellipse(x+(k-2)*.4,y,.34,1.4,0,0,tau);c.fill()}fill(c,'#7a4a2a',x-.4,y+1.9,.8,.55)}
   for(let i=0;i<26;i++){const h=1.5+random(i+80)*2.6;fill(c,'#15132f',i*1.6,14-h,1.5,h);for(let j=0;j<5;j++)if(random(i*5+j)>.4)fill(c,'#ffc868',i*1.6+.25+(j%2)*.6,14-h+.35+j*.5,.25,.25)}
  }))
  hang(mural,53,7,-151.65,41,14);hang(mural,53,7,-110.35,41,14,PI);hang(mural,73.65,7,-131,41.4,14,-PI/2)
  wall('z',32.62,-151.8,-110.2,14,[[-129.5,3.8,4.4]],0x3a1f3f);box(53,14.1,-131,41.6,.2,41.8,0x0d0c18)
  // Red and white drapery over the entrance.
  for(let i=0;i<30;i++){const z=-137+i*.5;if(abs(z+129.5)>1.9)box(32.95,2.3,z,.2,4.6,.5,i%2?0xf5e9d8:0xc42a33)}
  for(let i=0;i<30;i++)box(33.05,5.4-.5*sin(i/29*PI),-137+i*.5,.25,1.8,.5,i%2?0xf5e9d8:0xc42a33)
  sign('WONDERBOX',33.2,7.6,-129.5,8,1.5,PI/2,'#ffe08a');for(let i=0;i<28;i++)for(const y of [6.7,8.5])ball(33.15,y,-133.7+i*.31,.07,.07,.07,i%2?0xffe9a8:0xff8a5c,'glow')
  for(let k=0;k<7;k++)for(let i=0;i<=26;i++){const t=i/26,z=-150+k*6.3;ball(33.5+t*39.5,11-1.6*sin(t*PI)-.25*sin(k),z,.07,.07,.07,[0xffe6a0,0xff8f6b,0x7fd8ff][(i+k)%3],'glow')}
  // Carnival stalls line the two long walls.
  const stalls=['BALLOON BURST','RING TOSS','TOP SPIN','CAN KNOCK'],hue=[0xd63b45,0x2f8fae,0xe59a2f,0x7b4fb0]
  for(let i=0;i<4;i++)for(const s of [-1,1]){
   const x=50+i*6.2,z=-131+s*20,k=(i+(s>0?2:0))%4
   box(x,.55,z-s*.2,5,1.1,.7,hue[k]);box(x,3.6,z-s*.3,5.4,.9,.3,hue[(k+1)%4]);box(x,2.2,z+s*.35,5,3,.1,0xffc36a,'glow')
   for(let j=0;j<20;j++)ball(x-2+(j%10)*.44,1.5+floor(j/10)*.7,z+s*.2,.17,.2,.1,[0xf05a6a,0x4fc0c8,0xffd45f,0x8f6fd8][j%4])
   sign(stalls[k],x,3.6,z-s*.48,4.8,.62,s>0?PI:0,'#fff2c9');for(let j=0;j<11;j++)ball(x-2.5+j*.5,4.15,z-s*.35,.06,.06,.06,0xffe9a8,'glow')
  }
  // Big top.
  const [x,z,r]=rides.tent
  for(let i=0;i<24;i++){const a=i*tau/24,color=i%2?0xf7ecdc:0xc8242f;box(x+(r-.2)*cos(a),1.7,z+(r-.2)*sin(a),.12,3.4,r*tau/24+.02,color,'matt',-a);beam([x+r*cos(a),3.4,z+r*sin(a)],[x+.1*cos(a),7,z+.1*sin(a)],1.14,.08,color)}
  hoop(x,3.45,z,r,r,0xffe39a);drum(x,7.6,z,.04,1.4,.04,gold,'metal');box(x+.4,8,z,.8,.4,.03,0xffd34f)
 }
 // Moving rides are separate groups; the rest of each ride is static.
 function ride(x,y,z,build){
  const old=bins,m=new T.Group();bins=new Map();build(m);flush(m);bins=old;m.position.set(x,y,z);g.add(m);return m
 }
 const bulbs=(r,y,n,color=0xffe9b5)=>{for(let i=0;i<n;i++)ball(r*cos(i*tau/n),y,r*sin(i*tau/n),.07,.07,.07,color,'glow')}
 const spinning=[]
 {
  const [x,z,r]=rides.carousel,horses=[]
  drum(x,.18,z,r,.36,r,0x4a3022);hoop(x,.38,z,r,r,gold,'metal')
  const m=ride(x,.36,z,group=>{
   drum(0,.06,0,r-.15,.1,r-.15,0xa8743f);drum(0,2,0,1.7,4,1.7,0x2f7f78)
   for(let i=0;i<10;i++){const a=i*tau/10;box(1.66*cos(a),1.9,1.66*sin(a),.1,2.2,.75,0xfff2cc,'glow',-a);box(1.7*cos(a+.31),1.9,1.7*sin(a+.31),.14,3.8,.12,gold,'metal',-a)}
   for(let i=0;i<20;i++){const a=(i+.5)*tau/20;box((r-.15)*cos(a),4.35,(r-.15)*sin(a),.14,.9,(r-.15)*tau/20+.04,i%2?0xf5eee0:0x35867f,'matt',-a);beam([(r-.2)*cos(a),4.75,(r-.2)*sin(a)],[.7*cos(a),5.9,.7*sin(a)],1.5,.06,i%2?0xf5eee0:0xd9b45f)}
   bulbs(r,3.92,56);bulbs(r,4.82,56);bulbs(1.8,3.8,18);drum(0,6.2,0,.6,.7,.6,0xf5eee0);ball(0,6.8,0,.3,.4,.3,gold,'metal');bulbs(.65,6.5,10)
   for(let i=0;i<14;i++){
    const q=i%2?4.4:3.1,a=i*tau/14
    drum(q*cos(a),2.05,q*sin(a),.03,3.9,.03,gold,'metal')
    const horse=new T.Group();horses.push(horse);group.add(horse);horse.position.set(q*cos(a),1.1,q*sin(a));horse.rotation.y=-a-PI/2
    const kept=bins;bins=new Map()
    const coat=[0xfaf4e8,0xe9d3ab,0xc79a68,0x5c5150][i%4],trim=[0xc42a3b,0x2f7f98,0xd9a53a][i%3]
    ball(0,.2,0,.62,.27,.23,coat);beam([.42,.3,0],[.72,.82,0],.2,.3,coat);ball(.88,.86,0,.25,.13,.11,coat);solid('cone',.72,1.04,.05,.04,.14,.04,coat)
    for(let k=0;k<5;k++)ball(.42+k*.06,.52+k*.12,0,.1,.11,.06,0x7a4d2c);beam([-.58,.28,0],[-.9,-.12,0],.09,.12,0x7a4d2c)
    box(-.03,.45,0,.42,.1,.4,trim);box(-.24,.55,0,.06,.2,.36,trim)
    for(const [u,b] of [[.4,.25],[-.4,-.22]])for(const v of [-.12,.12]){beam([u,.08,v],[u+b,-.22,v],.09,.09,coat);beam([u+b,-.22,v],[u+b*.4,-.58,v],.07,.07,coat)}
    flush(horse);bins=kept
   }
  })
  spinning.push(t=>{m.rotation.y=-t*.35;horses.forEach((h,i)=>h.position.y=1.15+.28*sin(t*1.7+i*1.9))})
 }
 {
  const [x,z]=rides.wheel,r=4.7,y=6.2,cabins=[]
  for(const s of [-1,1]){beam([x+s*.9,0,z-3.6],[x+s*.5,y,z],.28,.28,0xc52a33);beam([x+s*.9,0,z+3.6],[x+s*.5,y,z],.28,.28,0xc52a33)}
  box(x,.15,z,2.6,.3,8.6,0x51324f)
  const wheel=ride(x,y,z,()=>{
   solid('drum',0,0,0,1,1.3,1,0xe8d8c8,'gloss',0,0,PI/2)
   for(const s of [-.6,.6])for(let i=0;i<24;i++){
    const a=i*tau/24,b=(i+1)*tau/24;beam([s,r*cos(a),r*sin(a)],[s,r*cos(b),r*sin(b)],.09,.09,0xd6a53c,'metal');ball(s*1.12,r*cos(a),r*sin(a),.09,.09,.09,i%2?0xfff0bd:0xff8f6a,'glow')
    if(i%3===0)beam([s,.8*cos(a),.8*sin(a)],[s,r*cos(a),r*sin(a)],.08,.08,0xfff0c6,'glow')
   }
  })
  for(let i=0;i<8;i++)cabins.push(ride(x,0,z,()=>{const c=[0xd9434a,0x2f8f8a,0xe9a83c,0x7b55ad][i%4];drum(0,-1.2,0,.62,.55,.62,c);hoop(0,-.92,0,.64,.64,gold,'metal');solid('cone',0,-.05,0,.72,.45,.72,c);for(let k=0;k<4;k++)drum(.55*cos(k*PI/2),-.6,.55*sin(k*PI/2),.025,.75,.025,gold,'metal')}))
  spinning.push(t=>{wheel.rotation.x=t*.16;cabins.forEach((c,i)=>{const a=t*.16+i*PI/4;c.position.set(x,y+r*cos(a),z+r*sin(a))})})
 }
 {
  const [x,z,r]=rides.cups,cups=[];drum(x,.15,z,r,.3,r,0x5b3b74)
  const m=ride(x,.3,z,group=>{
   drum(0,.05,0,r-.2,.1,r-.2,0xe7c1cf);bulbs(r-.15,.16,40,0xff9ad0);drum(0,1,0,.35,1.9,.35,gold,'metal');ball(0,2.3,0,.75,.55,.75,0xf4ead6);solid('cone',0,2.85,0,.4,.5,.4,0xd8567f)
   for(let i=0;i<5;i++){const a=i*tau/5,cup=new T.Group(),kept=bins,c=[0xe86a8d,0x55b8c0,0xf2c14f,0x9a78cf,0xf08a55][i];bins=new Map();drum(0,.12,0,1.05,.1,1.05,0xf7efe2);drum(0,.55,0,.82,.8,.82,c);hoop(0,.95,0,.84,.84,0xfff6e0,'gloss');drum(0,.96,0,.76,.02,.76,0x3b2a33);drum(0,1.05,0,.3,.05,.3,gold,'metal');box(1,.6,0,.3,.4,.1,c);flush(cup);bins=kept;cup.position.set(2.75*cos(a),0,2.75*sin(a));group.add(cup);cups.push(cup)}
  })
  spinning.push(t=>{m.rotation.y=t*.4;cups.forEach((c,i)=>c.rotation.y=-t*(1+.15*i))})
 }
 {
  const [x,z,r]=rides.swing;drum(x,.5,z,1.2,1,1.2,0xf0e4d6);for(let i=0;i<12;i++)if(i%2)box(x+1.18*cos(i*tau/12),.5,z+1.18*sin(i*tau/12),.08,1,.62,0xd62d3c,'matt',-i*tau/12)
  const m=ride(x,0,z,()=>{
   drum(0,2.4,0,.8,3,.8,0x4f66c9);bulbs(.86,1.6,12);bulbs(.86,2.6,12,0xff8fc8);bulbs(.86,3.6,12);solid('cone',0,4.4,0,1.1,1,1.1,0xe0559a)
   for(let i=0;i<8;i++){const a=i*PI/4,p=q=>[q*cos(a),q*sin(a)],c=[0xf0503f,0xf6c33d,0x3da3d8,0xffffff][i%4],[u,v]=p(r-.4);beam([p(.7)[0],3,p(.7)[1]],[u,2.5,v],.12,.14,0xd23243);beam([u,2.5,v],[u,1.2,v],.08,.08,0xd23243);box(u,1,v,.5,.16,1.1,c,'gloss',-a);box(u,2.65,v,2.1,.05,.9,c,'matt',-a);for(const s of [-.4,.4])solid('drum',u-s*sin(a),.75,v+s*cos(a),.26,.06,.26,0xfff0c0,'glow',-a,0,PI/2)}
  })
  spinning.push(t=>{m.rotation.y=-t*.6;m.position.y=.35+.3*sin(t*.8)})
 }
 {
  // Giant slide.
  const [x,z]=rides.coaster
  for(let k=0;k<3;k++)for(let i=0;i<16;i++){const f=q=>[x+4.4-q*.53,5.6*(1-q/16)**1.15+.18*sin(q*1.1),z-2+k*2];beam(f(i),f(i+1),1.85,.12,[0xe8465a,0xf6c445,0x3fa7d6][k],'gloss')}
  for(let k=0;k<4;k++)beam([x+4.4,6,z-3+k*2],[x-4,.4,z-3+k*2],.1,.35,0xf7efe2);box(x+4.6,3,z,1.1,6,6.4,0x4a3a8f);sign('GIANT SLIDE',x+4,6.9,z,5.6,.9,-PI/2,'#ffe28c');for(let i=0;i<20;i++)ball(x+4,6.25,z-3+i*.316,.07,.07,.07,0xffe9b0,'glow')
 }
 flush()

 // Polished floors reflect their own room.
 for(const i of [0,1,2,4]){
  const copy=groups[i].clone();copy.scale.y=-1;groups[i].add(copy)
  if(i===4)copy.traverse(m=>{if(m.isInstancedMesh&&m.count===156){const own=m.geometry===shapes.box?cables:lamps;m.instanceMatrix=own.instanceMatrix;m.frustumCulled=false}})
 }
 for(const [i,m] of floors)groups[i].add(m)

 // One set of lights follows the visitor from room to room.
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(0xfff0dc),points=[0,1,2].map(()=>new T.PointLight(0xffffff,0,40,1.6))
 sun.position.set(4,10,6);scene.add(hemi,sun,...points)
 const moods=[
  {sky:0xfff6e8,ground:0xb59f86,power:1.05,sun:.6,color:0xffd096,energy:55,at:[[0,6.5,3],[20,5,1],[-20,5,1]]},
  {sky:0xfff3e2,ground:0xa8927a,power:1.02,sun:.6,color:0xffd39a,energy:150,at:[[0,9,-24],[6,3,-15],[-6,3,-33]]},
  {sky:0xffffff,ground:0xffffff,power:.95,sun:.12,color:0xffffff,energy:14,at:[[0,5,-48],[0,5,-60],[0,5,-73]]},
  {sky:0xf3ede4,ground:0x9c8a78,power:1.25,sun:.8,color:0xffcf96,energy:240,at:[[-18,9,-100],[14,9,-122],[-10,8,-142]]},
  {sky:0xcfc8de,ground:0x584a44,power:.95,sun:.3,color:0xffbc70,energy:85,at:[[-45,6,-101],[-53,6,-92],[-38,6,-110]]},
  {sky:0x8f86ff,ground:0x5b3348,power:1.05,sun:.35,color:0xff9d6a,energy:150,at:[[46,6,-129],[63,8,-138],[52,6,-116]]}
 ]
 const visible=[[0,1,2],[0,1,2,3],[0,1,2,3],[1,2,3,4,5],[3,4],[3,5]],hue=new T.Color(),tmp=new T.Color()
 const drift=['#ffffff','#ff6cc4','#9a68ff','#4cc6ff'].map(c=>new T.Color(c))
 let where=0,settled=false
 const body=avatar(scene)
 const person=(p,...rest)=>{if(rest[4]!==false||p.lengthSq())where=roomAt(p.x,p.z);body(p,...rest)}
 function animate(clock,dt){
  const t=reduced?0:clock,mood=moods[where],k=settled?1-Math.exp(-dt*4):1;settled=true
  groups.forEach((group,i)=>group.visible=visible[where].includes(i))
  const phase=t*.16%4,i=floor(phase),f=phase-i;hue.copy(drift[i]).lerp(drift[(i+1)%4],f*f*(3-2*f));paints.tint.color.copy(hue)
  hemi.color.lerp(where===2?hue:tmp.set(mood.sky),k);hemi.groundColor.lerp(where===2?hue:tmp.set(mood.ground),k)
  hemi.intensity=mix(hemi.intensity,mood.power,k);sun.intensity=mix(sun.intensity,mood.sun,k)
  points.forEach((p,j)=>{p.position.set(...mood.at[j]);p.color.lerp(where===2?hue:tmp.set(mood.color),k);p.intensity=mix(p.intensity,mood.energy,k)})
  if(groups[3].visible){screen.uniforms.time.value=t;moon.rotation.y=t*.06}
  if(groups[5].visible)for(const spin of spinning)spin(t)
  if(!groups[4].visible)return
  orbit.forEach(({a,ring,x,z},i)=>{
   const y=4.2+1.8*sin(a*2+t*.66+ring*.69)+.7*cos(a*4-t)
   o.rotation.set(0,0,0);o.position.set(x,y,z);o.scale.setScalar(1);o.updateMatrix();lamps.setMatrixAt(i,o.matrix)
   o.position.y=(9+y)/2;o.scale.set(.012,9-y,.012);o.updateMatrix();cables.setMatrixAt(i,o.matrix)
  })
  lamps.instanceMatrix.needsUpdate=cables.instanceMatrix.needsUpdate=true
 }
 const px=x=>150+(x-7)*1.42,py=z=>258+(z-12)*1.36
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d'),rect=(color,a,b,d,e)=>{c.fillStyle=color;c.fillRect(px(a),py(d),(b-a)*1.42,(e-d)*1.36)}
  c.fillStyle='#172f40';c.fillRect(0,0,300,300)
  for(const [i,a,b,d,e] of [[0,-31,31,-6,8],[0,-9,9,-6,12],[1,-2.6,2.6,-40,-5],[2,-4.5,4.5,-83,-39],[3,-32,32,-152,-82],[4,-58,-32,-113.5,-88.5],[5,32,74,-152,-110]])rect(i===where?'#ffe9bd':'#dae5e7',a,b,d,e)
  c.fillStyle=where===1?'#ffe9bd':'#dae5e7';c.beginPath();c.ellipse(px(0),py(rotunda.z),15*1.42,15*1.36,0,0,tau);c.fill()
  c.fillStyle='#7d95a3';for(const [x,z,w,d] of blocks){c.beginPath();if(d===undefined)c.ellipse(px(x),py(z),w*1.42,w*1.36,0,0,tau);else c.rect(px(x-w),py(z-d),w*2.84,d*2.72);c.fill()}
  c.textAlign='center';c.font='bold 11px sans-serif'
  for(const [i,x,z] of [[0,20,18],[1,30,-24],[2,26,-62],[3,0,-91],[4,-45,-117],[5,53,-105]]){c.fillStyle=i===where?'#ffd27a':i===3?'#183243':'#fff';c.fillText(rooms[i].label,px(x),py(z)+4)}
  c.save();c.translate(px(h.x),py(h.z));c.rotate(yaw);c.fillStyle='#fc482b';c.strokeStyle='white';c.lineWidth=1.4;c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-6,6);c.closePath();c.fill();c.stroke();c.restore()
 }
 return {scene,person,animate,show:true,rooms,seats,free,mini,exitX:px(0),exitY:py(8),
  get title(){return rooms[where].label},get hint(){return rooms[where].hint},
  entry:(id,p)=>rooms.find(r=>r.id===id)??entryNear(p),next:()=>rooms[(where+1)%rooms.length],exitFrom}
}
