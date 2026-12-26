import * as T from '../../node_modules/three/build/three.module.js'
import {gravityKart} from '../player/gravity-kart.js'
import {blackBlock,center,axis,courses,deckWidth,entrance,height,length,loop,outline,pads,raceLength,roadAt,roadHalf,sectors,samples,skirt,storey,trackAt,turns,world,yaw} from './park981-layout.js'

export function park981(scene,car){
 const group=new T.Group();scene.add(group)
 const [X,Z]=world(0,0);group.position.set(X,0,Z);group.rotation.y=yaw
 const white=0xeef0ee,concrete=0xa9aaa6,dark=0x2d3033,glass=0x3b5563,cyan=0x37d5ff,orange=0xff6a21
 const blocks=[],balls=[],lamps=[],o=new T.Object3D()
 function box(u,y,v,w,h,d,color,a=0,list=blocks){
  o.position.set(u,y,v);o.rotation.set(0,a,0);o.scale.set(w,h,d);o.updateMatrix();list.push([o.matrix.clone(),color])
 }
 function tree(u,v,h=5){
  box(u,h*.25,v,.28,h*.5,.28,0x5a4636)
  o.position.set(u,h*.68,v);o.rotation.set(0,u*3+v,0);o.scale.set(h*.33,h*.36,h*.33);o.updateMatrix()
  balls.push([o.matrix.clone(),[0x47662f,0x58763a,0x67834a][Math.abs(Math.round(u+v))%3]])
 }
 function instances(geometry,list,material=new T.MeshStandardMaterial({roughness:.75})){
  const mesh=new T.InstancedMesh(geometry,material,list.length)
  list.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  mesh.castShadow=mesh.receiveShadow=list!==lamps;group.add(mesh)
 }
 // Swept strips: each profile is a list of [outward offset, height] points.
 function surface(material){
  const points=[],colors=[],tint=new T.Color()
  return {
   strip(a,b,color){
    tint.set(color)
    for(let i=1;i<a.length;i++)for(const p of [a[i-1],a[i],b[i],a[i-1],b[i],b[i-1]]){points.push(...p);colors.push(tint.r,tint.g,tint.b)}
   },
   build(shadow){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=shadow;group.add(mesh)
   }
  }
 }
 const solid=surface(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}))
 const glow=surface(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const half=deckWidth/2,steps=samples*turns+6,pitEnd=-9 // The launch bay reaches behind the start.
 function sweep(out,course,[a,b],[c,d],color,path=trackAt){
  const edge=(off,y)=>Array.from({length:steps+1},(_,i)=>{
   const p=path(course,pitEnd+i*(length-pitEnd)/steps,off);return [p.u,p.y+y,p.v]
  })
  out.strip(edge(a,b),edge(c,d),color)
 }
 for(let k=0;k<courses;k++){
  sweep(solid,k,[-half,0],[half,0],0x6d7174)
  // Reddish asphalt lane between banked concrete kerbs, as in Jeju.
  sweep(solid,k,[-roadHalf,0],[roadHalf,0],0x7d5048,roadAt)
  for(const s of [-1,1]){
   const e=s*roadHalf,f=s*(roadHalf+.32)
   sweep(solid,k,[e,-.05],[e,.42],0xc3c2bb,roadAt)
   sweep(solid,k,[e,.42],[f,.42],0xd9d8d1,roadAt)
   sweep(solid,k,[f,.42],[f,-.85],0xa9a9a3,roadAt)
  }
  sweep(solid,k,[-half,-.45],[half,-.45],0x85888a)
  for(const side of [-1,1]){
   const e=side*half
   sweep(solid,k,[e,-.55],[e,1.15],white)
   sweep(solid,k,[e+side*.35,-.55],[e+side*.35,1.15],white)
   sweep(solid,k,[e,1.15],[e+side*.35,1.15],white)
   sweep(glow,k,[e-side*.04,.62],[e-side*.04,.76],[cyan,orange,0xb7ff4a,0xff4f9a][k])
  }
  const mark=(d,off,w,l,color,h=.03,lift=0,list=blocks,turn=0)=>{
   const p=roadAt(k,d,off),q=roadAt(k,d+.5,off)
   box(p.u,p.y+h/2+lift,p.v,w,h,l,color,Math.atan2(q.u-p.u,q.v-p.v)+turn,list)
  }
  for(let d=12;d<raceLength-4;d+=8)mark(d,0,.12,2.4,white)
  for(let i=1;i<sectors;i++)mark(raceLength*i/sectors,0,roadHalf*2,.22,0xffc83d)
  for(const d of [6,raceLength])for(let i=0;i<22;i++)mark(d+(i%2)*.55,-2.62+Math.floor(i/2)*.525,.52,.55,(i%4===0||i%4===3)?white:dark)
  // Water-filled barriers line the self-driving run-out.
  for(let d=raceLength+2,i=0;d<length-1;d+=1.25,i++)for(const s of [-1,1])mark(d,s*(roadHalf-.12),.42,1.18,i%9<2?white:i<3?dark:0xf5a81c,.62)
  for(const s of [-1,1]){flag(k,raceLength-1.5,s,'FINISH',true);flag(k,raceLength-9,s,'9.81',false);flag(k,8,s,'RACE 981',false)}
  pit(k,mark);mark(pitEnd,0,deckWidth,.4,white,1.6)
 }
 // Launch bay after the Jeju photographs: course totems, chargers, steel guide rails,
 // orange and black cushions on the walls and LED strips under the deck above.
 function pit(k,mark){
  for(const p of pads(k))for(let i=0;i<3;i++)for(const s of [-1,1])mark(p.at-1.1+i*.85,p.offset+s*.33,.2,.92,i===1?0xffe14a:0xff7a1e,.025,.015,lamps,s*.75)
  for(let d=3;d<length;d+=6)for(const s of [-1,1])mark(d,s*3.6,.14,2.6,0xfff4dc,.05,storey-1,lamps)
  for(const s of [-1,1]){
   for(const d of [-1.6,2.6,6.4])mark(d,s*4.1,.5,.42,0x1d2126,1.05)
   for(const d of [.4,4.6]){mark(d,s*4.1,.34,.2,0x1a2540,1.9);mark(d-.11,s*4.1,.24,.02,0x25e0c4,1.35,.15,lamps)}
   for(let i=0;i<28;i++)for(let j=0;j<3;j++)mark(-8+i*.8,s*4.9,.1,.78,(i+j)%2?0xf4511e:0x1b1e22,.34,-.42+j*.35)
   for(let i=0;i<9;i++)mark(-2.5+i,s*2.85,.05,1.02,0xb9c0c5,.05,.2)
  }
 }
 function flag(course,d,s,text,checker){
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=384
  const c=canvas.getContext('2d');c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(96,10,96,110);c.lineTo(80,384);c.lineTo(0,384);c.clip()
  c.fillStyle='#f4511e';c.fillRect(0,0,96,384)
  if(checker){c.fillStyle='#17191d';for(let y=0;y<16;y++)for(let x=0;x<4;x++)if((x+y)%2)c.fillRect(x*24,y*24,24,24)}
  c.save();c.translate(48,215);c.rotate(-Math.PI/2)
  if(checker){c.fillStyle='#17191d';c.fillRect(-120,-26,240,52)}
  c.fillStyle='#fff';c.font='900 48px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,3,225);c.restore()
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const p=roadAt(course,d,s*(roadHalf+.17)),q=roadAt(course,d+1,s*(roadHalf+.17))
  const mesh=new T.Mesh(new T.PlaneGeometry(.55,2),new T.MeshStandardMaterial({map,transparent:true,alphaTest:.4,side:T.DoubleSide}))
  mesh.position.set(p.u,p.y+1.55,p.v);mesh.rotation.y=Math.atan2(p.u-q.u,p.v-q.v);group.add(mesh)
  box(p.u,p.y+1.2,p.v,.05,2.4,.05,dark)
 }
 // Flat roof ring, parapet and columns.
 const top=height+storey+.6,around=(off,y)=>Array.from({length:samples+1},(_,i)=>{const p=outline(i*loop/samples,off);return [p.u,y,p.v]})
 const rim=half+.5
 solid.strip(around(-rim,top),around(rim,top),0xd5d7d5)
 solid.strip(around(-rim,top-.6),around(rim,top-.6),0x8b8e90)
 for(const e of [-rim,rim])solid.strip(around(e,top-.9),around(e,top+.7),white)
 for(let i=0;i<48;i++)for(const e of [.35-half,half-.35]){
  const p=outline(i*loop/48,e);box(p.u,top/2,p.v,.45,top,.45,0x6b7175,Math.atan2(p.t[0],p.t[1]))
 }
 // Central service core and the terrace bridging both lobes.
 const turn=-Math.atan2(axis[1],axis[0])
 box(...[center[0],top/2,center[1]],27,top,21,0x61676b,turn)
 box(center[0],top+1.2,center[1],30,2.4,17,concrete,turn)
 for(let i=-6;i<=6;i++)box(center[0]+axis[0]*i*2,top+3.2,center[1]+axis[1]*i*2,.25,.35,18,white,turn)
 // Podium beneath the south-east lobe, with solar roof and glazed front.
 const wrap=(extra,y)=>Array.from({length:samples+1},(_,i)=>{
  const d=i*loop/samples,p=outline(d,rim+extra*skirt(d));return [p.u,y,p.v]
 })
 solid.strip(wrap(0,5.2),wrap(1,5.2),concrete)
 solid.strip(wrap(1,4.1),wrap(1,5.8),white)
 solid.strip(wrap(.96,0),wrap(.96,4.1),glass)
 for(let d=0;d<loop;d+=2.6)if(skirt(d)>9){
  for(let j=0;j<4;j++){const p=outline(d,rim+1.6+j*2.1);box(p.u,5.55,p.v,2.3,.12,1.85,0x17212f,Math.atan2(p.n[0],p.n[1]))}
  const p=outline(d,rim+10);box(p.u,2,p.v,.25,4.1,.25,white)
 }
 // White hall: recessed glazing behind a two-storey frame.
 box(88,4,113.5,78,7.4,20,glass)
 box(88,8,115,80,1.1,26,white)
 box(88,4.4,113.5,79,.5,22,white)
 for(let u=48.5;u<=128;u+=7.18)box(u,3.9,127.5,.7,7.8,.7,white)
 for(let u=50;u<127;u+=2.4)box(u,3.9,123.7,.12,7.4,.18,0xbfc6c8)
 for(const u of [48.4,127.6])box(u,4,115,.8,8,26,white)
 for(let u=52;u<124;u+=3.4)for(let v=105;v<125;v+=3)if(!(Math.abs(u-88)<7&&v<118))box(u,8.7,v,3.1,.12,1.7,0x18222f)
 box(88,8.75,110,9,.5,9,dark)
 // Dark entrance hall with the curved cut-outs seen in both renderings.
 const shape=new T.Shape(new T.CatmullRomCurve3(blackBlock.map(([u,v])=>new T.Vector3(u,v,0)),true,'catmullrom',.35).getSpacedPoints(110).map(p=>new T.Vector2(p.x,p.y)))
 function slab(depth,y,color){
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:1})
  g.rotateX(Math.PI/2)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.7,side:T.DoubleSide}))
  mesh.position.y=y;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 slab(1.5,8.4,0x77787a);slab(6.9,6.9,dark)
 box(108,9.4,90,17,2,13,0x707275,-.5)
 // Signs.
 function sign(u,y,v,w,h,text,a=0,color='#fff',background='#15181c'){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.round(1024*h/w)
  const c=canvas.getContext('2d');c.fillStyle=background;c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`italic 900 ${canvas.height*.66}px Arial,sans-serif`
  c.fillText(text,512,canvas.height*.54,960)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(u,y,v);mesh.rotation.y=a;group.add(mesh)
 }
 sign(entrance.u,5.9,128.2,17,2.7,'9.81 PARK')
 sign(entrance.u,3.6,128.1,9,.9,'GRAVITY RACING','','#ff6a21')
 sign(47.9,5.6,115,15,2.4,'9.81 PARK',-Math.PI/2)
 // Plaza, planters, car park and lawn.
 box(88,-.1,147,82,.2,38,0xc9c8c3)
 for(let u=52;u<128;u+=6)box(u,.006,147,.1,.012,38,0xa7a8a5)
 for(const [u,v,w,d] of [[58,140,8,5],[61,156,6,9],[104,143,10,5],[116,156,8,8],[121,138,5,5]]){
  box(u,.25,v,w,.5,d,white);box(u,.5,v,w-.5,.06,d-.5,0x5f8242)
  tree(u-w/4,v,5.4);tree(u+w/4,v+1,4.7)
 }
 box(179,-.12,153,96,.16,28,0x739349)
 for(let u=137;u<224;u+=8)tree(u,165,4.8+Math.sin(u))
 for(let v=12;v<146;v+=8)tree(219+Math.sin(v)*.6,v,5+Math.cos(v))
 box(29,-.1,86,31,.18,144,0x54585c)
 const paint=[0xf3f4f5,0x303943,0xb8c1c7,0xc93a30,0x2e5688]
 for(let i=0;i<=48;i++)for(const side of [-1,1]){
  const v=17+i*2.75;box(29+side*10.4,.012,v,5.2,.02,.1,white)
  if(i<48&&(i*7+side*3+40)%10===0){
   const t=car(paint[i%5]);t.position.set(29+side*10.4,0,v+1.37);t.rotation.y=side*Math.PI/2;group.add(t)
  }
 }
 for(let v=14;v<98;v+=7)tree(46.5,v,4.6)
 // Display karts beside the entrance.
 for(const [kind,u,a] of [['GR-E',101,-.5],['GR-D',107,-.7],['GR-X',113,-.9]]){
  const kart=gravityKart(kind);box(u,.1,136,3.4,.2,4.4,dark,a);kart.position.set(u,.2,136);kart.rotation.y=a;group.add(kart)
 }
 // Curling service ramp behind the entrance hall.
 const ramp=new T.CatmullRomCurve3([[46,20],[62,24],[80,22],[92,10],[108,-4],[122,2],[116,10],[104,12]].map(([u,v])=>new T.Vector3(u,.03,v)),false).getSpacedPoints(40)
 const side=k=>ramp.map((p,i)=>{
  const a=ramp[Math.max(0,i-1)],b=ramp[Math.min(40,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)
  return [p.x-(b.z-a.z)/l*k,.03,p.z+(b.x-a.x)/l*k]
 })
 solid.strip(side(-3.2),side(3.2),0x5b6063)
 for(const e of [-3.3,3.3])solid.strip(side(e),side(e).map(([x,,z])=>[x,.75,z]),concrete)
 solid.build(true);glow.build(false)
 instances(new T.BoxGeometry(),blocks);instances(new T.IcosahedronGeometry(1,1),balls);instances(new T.BoxGeometry(),lamps,new T.MeshBasicMaterial())
 return group
}
