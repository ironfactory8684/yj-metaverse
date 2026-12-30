import {finish} from '../environment/finishes.js'
import * as T from '../../node_modules/three/build/three.module.js'

// Poly Haven CC0 scans, https://polyhaven.com/a/{name}
const scans=new Map()
export function coastMap(name){
 if(!scans.has(name)){
  const map=new T.TextureLoader().load('assets/textures/coast/'+name+'.webp')
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  scans.set(name,map)
 }
 return scans.get(name)
}

export function paving(parent,x,y,z,w,d,angle,pier=false){
 const map=coastMap(pier?'concrete_floor_02':'concrete_pavers_02')
 const g=new T.PlaneGeometry(w,d)
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*d/4)
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map,color:pier?0xadaba6:0xbeb6a9,roughness:.94,...finish('stone',.46)}))
 mesh.position.set(x,y,z)
 mesh.rotation.set(-Math.PI/2,angle,0,'YXZ')
 mesh.receiveShadow=true
 parent.add(mesh)
}

// Storefront glazing, with illuminated shelves behind reflections and exterior trim.
export function storefront(group,put,x,z,b,kind){
 const hotel=kind==='stay',grill=kind==='grill',bread=kind==='bakery'
 const width=grill?9.9:18,offset=grill?7.72:7.23
 const c=Math.cos(b),s=Math.sin(b)
 const box=(u,y,v,w,h,d,color)=>put(x-u*c+v*s,y,z+u*s+v*c,w,h,d,color,-b)
 const canvas=document.createElement('canvas')
 canvas.width=grill?1024:2048;canvas.height=320
 const ctx=canvas.getContext('2d'),W=canvas.width
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 const wall=ctx.createLinearGradient(0,0,0,320)
 ;['#251916','#985d31','#59402f','#180f10'].forEach((a,i)=>wall.addColorStop(i/3,a))
 rect(0,0,W,320,wall)
 let seed=374
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<W;i+=184){
  rect(i,14,172,185,'#312120')
  for(let j=42;j<192;j+=43){
   for(let k=6;k<156;k+=15){
    const h=random()*18+9
    rect(i+k,j-h,8,h,['#936035','#50412c','#f4c889','#855033'][Math.floor(random()*4)])
    rect(i+k,j-h-6,4,6,'#a48052')
   }
   rect(i,j,172,4,'#bb8346')
   rect(i,j+4,172,2,'#fdd18c')
  }
  if(hotel){
   rect(i,0,184,207,'#522e1a')
   for(let j=0;j<184;j+=10)rect(i+j,0,6,207,'#975d37')
  }
  if(bread){
   rect(i,125,184,80,'#302723')
   for(let j=0;j<8;j++){
    ctx.fillStyle=j%2?'#b1672b':'#d69d55'
    ctx.beginPath();ctx.ellipse(i+20+(j%4)*43,j<4?151:185,18,10,0,0,2*Math.PI);ctx.fill()
   }
  }
  rect(i+82,0,2,65,'#20151a')
  const light=ctx.createRadialGradient(i+83,72,3,i+83,72,92)
  light.addColorStop(0,'#ffffde');light.addColorStop(.2,'#ffba4bd9');light.addColorStop(1,'#ff8b1900')
  rect(i-10,-21,186,186,light)
  rect(i+62,60,42,13,grill?'#cf4322':'#352422')
  rect(i+65,73,36,5,'#fff2b7')
  rect(i+12,213,152,10,'#1a1616')
  for(const k of [22,106]){
   rect(i+k,194,43,52,'#221c1a')
   rect(i+k+6,246,5,54,'#1c1716')
   rect(i+k+33,246,5,54,'#1c1716')
  }
 }
 const glass=ctx.createLinearGradient(0,0,0,320)
 glass.addColorStop(0,'#1a304ba6');glass.addColorStop(.48,bread?'#a7c4d4a8':'#6b789442')
 glass.addColorStop(.51,'#27445c70');glass.addColorStop(1,'#141e297a')
 rect(0,0,W,320,glass)
 for(let k=0;k<W;k+=W/(grill?5:9)){
  rect(k,0,7,320,'#191d20');rect(k+7,0,2,320,'#aaa396')
  rect(k+10,0,random()*40,320,'#c3ddf21a')
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const pane=new T.Mesh(new T.PlaneGeometry(width,2.74),new T.MeshBasicMaterial({map}))
 pane.position.set(x-offset*c,1.46,z+offset*s)
 pane.rotation.y=b-Math.PI/2
 group.add(pane)
 for(const sign of [-1,1]){
  box(offset+.08,1.45,sign, .11,2.9,.09,0x372a23)
  box(offset+.16,1.2,.16*sign,.06,.74,.055,0xdcb577)
  for(let j=0;j<7;j++)box(offset+.07,1.45,sign*(width*.5-.7+j*.11),.18,2.9,.078,0x805238)
 }
 box(offset+.1,2.65,0,.14,.09,width,0x241e1a)
 box(offset+.28,.06,0,.7,.14,width,0x514842)
 if(!grill)paving(group,x-12*c,.018,z+12*s,9,19,b)
 // Projecting canopy, timber soffit, downlights and upper window trim.
 const edge=offset+(grill?1.8:1.48)
 const height=grill?2.46:2.92
 const accent=grill?0x912717:bread?0x15528c:hotel?0x252935:0x64402b
 box(edge-.55,height,0,1.35,.16,width,accent)
 box(edge,height-.125,0,.14,.22,width,accent)
 for(let k=-width/2+.14;k<width/2;k+=.32){
  box(edge-.55,height-.104,k,1.1,.045,.29,0x926b4c)
  if(grill||bread)box(edge+.085,height-.12,k,.04,.21,.13,0xe6cfad)
 }
 for(let v=-width/2+1;v<width/2;v+=2){
  const u=edge-.23
  box(u,height-.15,v,.28,.055,.18,0xffda91)
  coastalLamp(group,x-u*c+v*s,height-.2,z+u*s+v*c,hotel?1.95:1.25)
 }
 if(grill){
  for(let k=-width/2;k<width/2;k+=.35)
   box(offset+.06,5.56,k,.16,2,.065,0x8d664a)
  box(offset,4.66,0,.5,.13,width,0x312e2f)
 }
 if(hotel){
  for(let j=0;j<2;j++)for(let k=-8;k<=8;k+=4){
   for(let l=-3;l<=3;l++)box(7.23,5.35+j*3.7,k+l*.39,.12,2.53,.046,0x544338)
   box(7.8,4.6+j*3.7,k,.14,.09,3.85,0x312e2c)
  }
 }
}

let glow,pool
export function coastalLamp(parent,x,y,z,size,ground=false){
 if(!glow){
  const c=document.createElement('canvas')
  c.width=c.height=128
  const p=c.getContext('2d'),g=p.createRadialGradient(64,64,0,64,64,64)
  for(const [r,a] of [[0,1],[.055,1],[.125,.6],[.3,.22],[.6,.065],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
  p.fillStyle=g;p.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(c)
  const props={map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffc680}
  glow=new T.SpriteMaterial(props)
  pool=new T.MeshBasicMaterial({...props,opacity:.35})
 }
 const lamp=new T.Sprite(glow)
 lamp.position.set(x,y,z);lamp.scale.setScalar(size)
 parent.add(lamp)
 if(ground){
  const mesh=new T.Mesh(new T.PlaneGeometry(size*3,size*3),pool)
  mesh.position.set(x,.011,z);mesh.rotation.x=-Math.PI/2
  parent.add(mesh)
 }
}
