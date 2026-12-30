import * as T from 'three'
import {cityNight} from '../environment/city-lights.js'
import {fittings} from './quay-kit.js'
import {hotteokTables} from './port-layout.js'

// 서울호떡 영종도점, generated from a visitor photo. Lengths are metres.
// Repeatable jitter, so every visit builds the same bricks and boards.
const noise=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)}

// Clay tile eave: x along the wall, z outwards, the top edge at the origin.
// Each course laps over the next, with a round roll and a shallow pan per pitch.
export function tileRoof({width,run,rise,courses=4,pitch=.2,roll=.055,lip=.035}){
 const pos=[],index=[],steps=10,n=Math.round(width/pitch)*steps
 const wave=i=>{const p=i%steps/steps;return p<.5?roll*Math.sin(Math.PI*p/.5):-.018*Math.sin(Math.PI*(p-.5)/.5)}
 const slope=t=>-rise*(t+.28*t*(1-t))
 function strip(a,b){
  const first=pos.length/3
  for(const [t,lift] of [a,b])for(let i=0;i<=n;i++)pos.push((i/n-.5)*width,slope(t)+wave(i)+lift,run*t)
  for(let i=0;i<n;i++){const p=first+i,q=p+n+1;index.push(p,q,p+1,p+1,q,q+1)}
 }
 for(let k=0;k<courses;k++){
  const top=k/courses,foot=(k+1)/courses
  strip([top,0],[foot,lip]);strip([foot,lip],[foot,-.02])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 return g
}

// Running bond between s0..s1 and y0..y1, with the end bricks cut to fit.
export function brickwork(s0,s1,y0,y1,long=.21,high=.062,joint=.011){
 const out=[],rows=Math.round((y1-y0)/(high+joint)),step=(y1-y0)/rows
 for(let r=0;r<rows;r++)for(let s=s0-(r%2?(long+joint)/2:0);s<s1;s+=long+joint){
  const a=Math.max(s,s0),b=Math.min(s+long,s1)
  if(b-a>.02)out.push([(a+b)/2,y0+(r+.5)*step,b-a,step-joint])
 }
 return out
}

// Spiral duct: a tube whose radius steps up along a helix.
function spiralDuct(points,radius,turns){
 const along=260,around=14,g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),along,radius,around)
 const p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++){
  const u=Math.floor(i/(around+1))/along,a=i%(around+1)/around,ridge=.012*Math.max(0,1-6*Math.abs((u*turns+a)%1-.5))
  p.setXYZ(i,p.getX(i)+n.getX(i)*ridge,p.getY(i)+n.getY(i)*ridge,p.getZ(i)+n.getZ(i)*ridge)
 }
 g.computeVertexNormals();return g
}

const lit=(options,gain)=>{
 const mat=new T.MeshBasicMaterial(options)
 mat.onBeforeCompile=s=>{
  s.uniforms.night=cityNight
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor'+gain)
 }
 return mat
}

export function hotteok(group,art,x,z,w,deck){
 const solid=fittings(group),glow=fittings(group),clear=fittings(group),{round}=solid,face=Math.PI
 // s runs to the viewer's right and o towards the street.
 const on=kit=>(s,y,o,ww,h,d,c,ry=0,rz=0,g)=>kit.add(x-s,y,z-o,ww,h,d,c,ry,rz,g)
 const part=on(solid),lamp=on(glow),glass=on(clear)
 const print=(s,y,o,ww,h,draw)=>art(group,x-s,y,z-o,ww,h,face,draw)
 const mesh=(g,mat,s,y,o)=>{const m=new T.Mesh(g,mat);m.position.set(x-s,y,z-o);m.rotation.y=face;m.castShadow=m.receiveShadow=true;group.add(m);return m}
 const e=w/2,steel=0xb9bdbf,dark=0x26272a
 // Opening, price board and door, left to right.
 const left=-e+.1,right=e*.46,board=e*.68,counter=1.02,head=2.32,soffit=2.62

 // Deck boards run out from the wall, each with its own tone, gap and screws.
 {
  const [a,b,depth]=deck,n=Math.round((b-a)/.142),step=(b-a)/n
  solid.add((a+b)/2,.018,z-depth/2,b-a,.03,depth,0x2b1c15)
  for(let i=0;i<n;i++){
   const u=a+(i+.5)*step,c=new T.Color(0x7a4a37).offsetHSL(.012*(noise(i)-.5),.05*(noise(i+40)-.5),.055*(noise(i+90)-.5))
   solid.add(u,.05,z-depth/2,step-.008,.036,depth,c)
   for(const o of [.12,.8,depth-.1])for(const k of [-1,1])solid.add(u+k*.045,.069,z-o,.009,.003,.009,0x2c2725)
  }
  solid.add((a+b)/2,.035,z-depth-.015,b-a+.03,.07,.03,0x5d3829)
 }

 // Mortar bed and bricks around the openings.
 const walls=[[-e,right+.02,.07,counter-.05],[-e,e,head+.03,soffit+.06],[right+.02,board,.07,head+.03],[-e,left,counter-.05,head+.03]]
 for(const [k,[a,b,c,d]] of walls.entries()){
  part((a+b)/2,(c+d)/2,-.06,b-a,d-c,.12,0xb8a596)
  for(const [i,[s,y,ww,h]] of brickwork(a,b,c,d).entries()){
   const q=noise(i+k*500)
   part(s,y,.004+.003*q,ww,h,.02,new T.Color(q>.86?0x6f2f25:0x8b4433).offsetHSL(.008*(noise(i+7)-.5),0,.06*(noise(i+31)-.5)))
  }
 }

 // Tiled eave on a boarded soffit with rafter ends, verge rolls and downlights.
 {
  const width=w+.3,run=.92,rise=.42,y=3.12
  const clay=new T.MeshStandardMaterial({color:0x39322f,roughness:.5,side:T.DoubleSide})
  mesh(tileRoof({width,run,rise,pitch:.205}),clay,0,y,0)
  for(const k of [-1,1]){
   const line=[0,.3,.65,1.02].map(t=>new T.Vector3(k*width/2,-rise*(t+.28*t*(1-t))+.03,run*t))
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),12,.052,8),clay,0,y,0)
   part(k*(width/2-.02),soffit+.12,run/2,.05,.2,run-.08,0x2d2522)
  }
  part(0,y+.03,.04,width,.1,.1,0x2f2926)
  part(0,soffit+.02,run/2-.03,width-.04,.03,run-.06,0x3a2c25);part(0,soffit+.06,run-.06,width-.04,.1,.05,0x2d2522)
  for(let i=0,n=Math.round(width/.3);i<=n;i++)part((i/n-.5)*(width-.12),soffit-.02,run/2-.02,.055,.06,run-.1,0x4a372c)
  for(let i=0;i<5;i++)lamp((i-2)*w*.215,soffit-.045,.5,.09,.02,.09,0xfff0cf,0,0,round)
 }

 // Plywood sign, painted with grain, sheet joints and the pools of its five lamps.
 const sy=3.83,sh=1.14
 part(0,sy,.2,w+.06,sh+.05,.16,0x7d5226)
 print(0,sy,.285,w,sh,(g,W,H)=>{
  g.fillStyle='#d3933f';g.fillRect(0,0,W,H)
  for(let i=0;i<230;i++){g.strokeStyle=i%3?'#a9682420':'#f0c27a24';g.lineWidth=.5+2*noise(i);g.beginPath();const v=noise(i+300)*H,q=noise(i+600)*W;g.moveTo(q,v);g.bezierCurveTo(q+50,v+4*noise(i),q+110,v-4*noise(i+9),q+170,v+2);g.stroke()}
  g.fillStyle='#8a551f55';for(let i=1;i<5;i++)g.fillRect(W*i/5,0,1,H)
  for(let i=0;i<5;i++){const q=W*(.1+i*.2),r=g.createRadialGradient(q,-8,4,q,8,H*.85);r.addColorStop(0,'#fff0b8b0');r.addColorStop(.4,'#ffd98440');r.addColorStop(1,'#ffd98400');g.fillStyle=r;g.fillRect(0,0,W,H)}
  g.strokeStyle='#2a1c12';g.lineWidth=1.6;g.strokeRect(6,6,W-12,H-12)
  const brush=(t,q,v,size,max)=>{g.font=`700 ${size}px Gungsuh,GungSeo,"Nanum Myeongjo",serif`;g.fillText(t,q,v,max)}
  g.fillStyle='#1f150e';for(const [i,ch] of [...'서울호떡'].entries())brush(ch,W*(.235+i*.177),H*.4,58)
  g.fillRect(W*.16,H*.69,W*.67,1.2)
  brush('어제를 먹고사는 우리는 그리움을 굽는다.',W*.49,H*.82,14,W*.6);brush('영종도점',W*.925,H*.83,10)
 })
 // Lamps on swept arms above it, and a string of small LEDs.
 for(let i=0;i<5;i++){
  const s=(i-2)*w*.2
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0,-.02,.05],[0,.2,.16],[0,.3,.4],[0,.24,.62]].map(p=>new T.Vector3(...p))),10,.012,6),new T.MeshStandardMaterial({color:dark,roughness:.5}),s,sy+sh/2,.08)
  part(s,sy+sh/2+.22,.72,.2,.05,.13,0xd8dadb);lamp(s,sy+sh/2+.19,.72,.17,.02,.1,0xfff4d6)
 }
 for(let i=0,n=Math.round(w/.09);i<=n;i++)lamp((i/n-.5)*w,sy+sh/2+.4,.06,.018,.018,.018,0xe8f0ff,0,0,round)

 // Kitchen: a shallow lit room with real equipment in front of a painted back wall.
 const mid=(left+right)/2,open=right-left
 print(mid,(counter+head)/2,-.58,open,head-counter,(g,W,H)=>{
  const r=g.createLinearGradient(0,0,0,H);r.addColorStop(0,'#e2d6bb');r.addColorStop(1,'#b5a78a');g.fillStyle=r;g.fillRect(0,0,W,H)
  g.fillStyle='#cfc3aa';g.fillRect(W*.62,0,2,H);g.fillRect(0,H*.62,W,2)
  g.fillStyle='#8f969a';g.fillRect(W*.06,H*.55,W*.5,4)
  for(let i=0;i<13;i++){g.fillStyle=['#c9a46a','#e9e4d6','#8a5a34','#b9bdbf','#d6463c'][i*3%5];const h=10+14*noise(i);g.fillRect(W*(.07+i*.037),H*.55-h,W*.028,h)}
  g.fillStyle='#f4f1e8';g.fillRect(W*.66,H*.18,W*.24,H*.34);g.fillStyle='#7f776a';for(let i=0;i<5;i++)g.fillRect(W*.69,H*(.24+i*.05),W*(.1+.08*noise(i)),2)
 })
 for(const s of [left+.01,right-.01])part(s,(counter+head)/2,-.3,.03,head-counter,.56,0xe6dcc6)
 part(mid,head+.02,-.3,open,.04,.6,0xf0e8d6);part(mid,counter-.02,-.3,open,.06,.6,0x8d9295)
 part(mid-.05,head-.17,-.36,1.15,.32,.4,0x1c1d1f);part(mid-.05,head-.34,-.36,1.2,.03,.44,0x8d9295)
 for(const s of [mid-1,mid-.82,mid+.78,mid+1])if(s>left&&s<right){part(s,head-.12,-.25,.008,.2,.008,dark);lamp(s,head-.25,-.25,.085,.085,.085,0xfff3d2,0,0,round)}
 // Griddle with rows of hotteok, an oil press, batter tub and cup stacks.
 part(mid-.05,counter+.05,-.27,.95,.13,.36,0x4b4f52);part(mid-.05,counter+.12,-.27,.9,.012,.32,0x1f2022)
 for(let i=0;i<21;i++)part(mid-.44+i%7*.13,counter+.137,-.17-Math.floor(i/7)*.1,.1,.025,.085,new T.Color(0xc98a3c).offsetHSL(0,0,.1*(noise(i)-.5)),0,0,round)
 part(mid+.62,counter+.13,-.3,.26,.28,.28,0xd9dbdc);part(mid-.78,counter+.12,-.3,.3,.24,.28,0xc7cbcd)
 for(let i=0;i<4;i++)for(let k=0;k<4;k++)part(mid-.42+i*.075,counter+.035+k*.022,.1,.05,.028,.05,k%2?0xb98d55:0xd2a869,0,0,round)

 // Counter, warm strip below it and the shop's cloth sign.
 part((-e+board)/2,counter,.12,e+board,.055,.42,0x43474a);part((-e+board)/2,counter-.035,.31,e+board,.02,.03,steel)
 lamp((-e+right)/2,counter-.055,.24,right+e-.1,.012,.02,0xffc184)
 print(-e*.2,.62,.035,.46,.5,(g,W,H)=>{
  g.fillStyle='#f5f3ee';g.fillRect(0,0,W,H);g.fillStyle='#1d1a18';g.font='700 18px Gungsuh,GungSeo,serif'
  for(const [i,ch] of [...'서울호떡'].entries())g.fillText(ch,W*(.34+i%2*.32),H*(.3+Math.floor(i/2)*.36))
  g.strokeStyle='#1d1a18';g.lineWidth=.8;g.strokeRect(W*.14,H*.1,W*.72,H*.76)
 })
 // Window frame, and five folding leaves stacked at the left end.
 for(const [s,y,ww,h] of [[mid,head,open+.06,.05],[right,(counter+head)/2,.045,head-counter],[left,(counter+head)/2,.045,head-counter]])part(s,y,.03,ww,h,.09,dark)
 for(let i=0;i<5;i++){
  const s=left+.06+i*.085,turn=i%2?1.38:-1.38,y=(counter+head)/2+.01,h=head-counter-.07
  glass(s,y,.2,.34,h,.012,0xcfe6e6,turn)
  for(const k of [-1,1])part(s-k*.17*Math.cos(turn),y,.2+k*.17*Math.sin(turn),.016,h,.02,steel)
  for(const k of [-1,1])part(s,y+k*h/2,.2,.34,.022,.022,dark,turn)
 }

 // Order kiosk on the counter, with timber price tags on the brick pier.
 const ks=right-.3
 part(ks,counter+.09,.12,.2,.15,.16,0xe9eaea);part(ks,counter+.5,.12,.27,.72,.05,0x17181a)
 print(ks,counter+.52,.147,.235,.62,(g,W,H)=>{
  g.fillStyle='#e9df5a';g.fillRect(0,0,W,H);g.fillStyle='#8fc7e6';g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,H*.3);g.lineTo(0,H*.55);g.fill()
  g.fillStyle='#fff';g.fillRect(W*.24,H*.3,W*.52,H*.2);g.fillStyle='#26414f';g.font='900 5px serif';g.fillText('서울',W/2,H*.36);g.fillText('호떡',W/2,H*.45)
 })
 const tags=board-right-.06
 for(let i=0;i<6;i++)print(right+.05+tags*(i%3+.5)/3,i<3?1.92:1.46,.04,tags/3-.015,.43,(g,W,H)=>{
  g.fillStyle='#8c5a2b';g.fillRect(0,0,W,H);g.fillStyle='#b98046';g.fillRect(.6,.6,W-1.2,H-1.2)
  g.fillStyle='#22150c';g.font='700 7px serif';for(const [k,ch] of [...['서울','쑥','사랑','크림','팥','꿀'][i]+'호떡'].entries())g.fillText(ch,W/2,7+k*9,W*.9)
 })

 // Lit doorway on the right with its glass leaf standing open.
 const ds=(board+e)/2,dw=e-board-.08
 print(ds,1.2,-.5,dw,2.3,(g,W,H)=>{const r=g.createLinearGradient(0,0,0,H);r.addColorStop(0,'#ddd0b4');r.addColorStop(1,'#a99a7c');g.fillStyle=r;g.fillRect(0,0,W,H)
  // Side wall, tiled floor, a menu frame and a small table seen through the door.
  g.fillStyle='#c4b697';g.beginPath();g.moveTo(0,0);g.lineTo(W*.3,H*.1);g.lineTo(W*.3,H*.8);g.lineTo(0,H);g.fill()
  g.fillStyle='#6f6254';g.beginPath();g.moveTo(0,H);g.lineTo(W*.3,H*.8);g.lineTo(W,H*.8);g.lineTo(W,H);g.fill()
  g.strokeStyle='#574c41';g.lineWidth=.8;for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,H*(.8+i*.05));g.lineTo(W,H*(.8+i*.05));g.stroke()}
  g.fillStyle='#3a2f26';g.fillRect(W*.42,H*.26,W*.4,H*.16);g.fillStyle='#e6dcc4';g.fillRect(W*.45,H*.275,W*.34,H*.13)
  g.fillStyle='#b98046';g.fillRect(W*.4,H*.6,W*.55,3);g.fillStyle='#4a4038';for(const q of [.45,.88])g.fillRect(W*q,H*.6,2,H*.22)
  g.fillStyle='#d9c95c';g.fillRect(W*.55,H*.68,W*.25,H*.03);g.fillRect(W*.57,H*.71,2,H*.13);g.fillRect(W*.76,H*.71,2,H*.13)
  g.fillStyle='#fff6da';g.beginPath();g.arc(W*.6,H*.12,4,0,7);g.fill()})
 for(const s of [board+.02,e-.02])part(s,1.2,-.22,.05,2.34,.56,0xd8d0bf)
 part(ds,2.38,.02,dw+.1,.06,.08,steel)
 glass(e-.03,1.2,.33,.62,2.2,.014,0xcfe6e6,Math.PI/2)
 for(const o of [.03,.63])part(e-.03,1.2,o,.025,2.24,.035,steel)
 for(const y of [.12,2.29])part(e-.03,y,.33,.025,.035,.62,steel);part(e-.06,1.15,.55,.02,.4,.02,steel)

 // Extract duct down the right-hand pier.
 mesh(spiralDuct([[.02,2.55,-.02],[.02,1.5,0],[.02,.55,0],[0,.18,0],[-.13,-.02,-.02],[-.36,-.06,-.06],[-.5,-.06,-.3]],.1,34),new T.MeshStandardMaterial({color:0xb4bbc0,metalness:.75,roughness:.34}),e+.3,2.48,.42)
 for(const y of [3.1,4.5])part(e+.28,y,.42,.23,.03,.23,0x8e9498)

 // Folding slat furniture. a is the way the chair faces, b its width.
 const cream=0xcfc27c
 const local=(s,o,turn)=>{
  const c=Math.cos(turn),n=Math.sin(turn)
  return {
   bar(a,y,b,la,h,lb,tilt=0){solid.add(x-s+a*c+b*n,y,z-o-a*n+b*c,la,h,lb,cream,turn,tilt)},
   strut(a0,y0,a1,y1,b){this.bar((a0+a1)/2,(y0+y1)/2,b,Math.hypot(a1-a0,y1-y0),.022,.012,Math.atan2(y1-y0,a1-a0))}
  }
 }
 function chair(s,o,turn){
  const k=local(s,o,turn),base=.07
  for(let i=0;i<6;i++)k.bar(-.16+i*.064,base+.45,0,.05,.014,.38)
  for(const b of [-.2,.2]){k.strut(.2,base,-.25,base+.86,b);k.strut(-.2,base,.18,base+.44,b)}
  for(const y of [.68,.8])k.bar(-.25+(.86-y)*.52,base+y,0,.016,.075,.4)
  for(const [a,y] of [[.17,.08],[-.17,.08]])k.bar(a,base+y,0,.014,.014,.4)
 }
 function table(s,o,turn){
  const k=local(s,o,turn),base=.07
  for(let i=0;i<8;i++)k.bar(-.27+i*.077,base+.72,0,.066,.016,.6)
  for(const b of [-.29,.29])k.bar(0,base+.7,b,.6,.03,.015)
  for(const b of [-.24,.24]){k.strut(-.25,base,.25,base+.7,b);k.strut(.25,base,-.25,base+.7,b)}
  for(const a of [-.23,.23])k.bar(a,base+.06,0,.014,.014,.48)
 }
 for(const [u,v] of hotteokTables){const s=x-u,o=z-v;table(s,o,.06*s);for(const k of [-1,1])chair(s+k*.52,o+.05*k,(k<0?Math.PI:0)+.12*s)}

 // Light spilling over the bricks and deck after dark. It scales the colour
 // underneath, so joints and boards stay visible.
 const c=document.createElement('canvas');c.width=4;c.height=64
 const g=c.getContext('2d'),r=g.createLinearGradient(0,0,0,64);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,4,64)
 const haze=lit({map:new T.CanvasTexture(c),color:0xffb878,transparent:true,depthWrite:false,toneMapped:false,
  blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor},'.rgb*=night*3.;')
 for(const [s,y,o,ww,h] of [[(-e+right)/2,counter-.4,.03,e+right,.64],[0,head+.17,.03,w,.32]]){const m=new T.Mesh(new T.PlaneGeometry(ww,h),haze);m.position.set(x-s,y,z-o);m.rotation.y=face;m.renderOrder=2;group.add(m)}
 const pool=new T.Mesh(new T.PlaneGeometry(w,deck[2]),haze);pool.rotation.set(-Math.PI/2,0,Math.PI);pool.position.set(x,.075,z-deck[2]/2);pool.renderOrder=2;group.add(pool)

 solid.finish()
 glow.finish(lit({},'.rgb*=.9+night*.7;'))
 clear.finish(new T.MeshStandardMaterial({transparent:true,opacity:.28,roughness:.08,depthWrite:false}))
}
