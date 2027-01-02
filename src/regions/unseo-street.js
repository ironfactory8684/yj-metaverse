import * as T from 'three'
import {mergeGeometries} from '../../node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'
import {streetLights} from '../environment/city-lights.js'
import {signs as interiors} from '../map/streets.js'
import {beachPerson} from './eulwang-people.js'
import {towns,pathDistance,inside} from './unseo-layout.js'

const {sin,cos,PI,hypot}=Math
// Background, lettering and night glow by trade. Chains keep their own colours.
const styles={
 pub:[['#1c1420','#ff6f91'],['#14202b','#ffd35c'],['#241510','#ff9a4a'],['#101c1c','#67f0d0']],
 food:[['#b5261e','#fff6df'],['#f6ecd2','#8a1f18'],['#f2b632','#2d1b12'],['#26201c','#ffe2a3'],['#1f4a3c','#fff3d6']],
 cafe:[['#efe6d8','#3b2a20'],['#2a2b2c','#f3ead9'],['#31483f','#f4ecdb']],
 care:[['#ffffff','#157a52'],['#ffffff','#1f5aa8'],['#0f7a60','#ffffff']],
 bank:[['#1c4f9c','#ffffff'],['#0d7f6b','#ffffff']],
 shop:[['#ffffff','#293241'],['#27496d','#ffffff'],['#e9e4da','#7b2d3b'],['#3b3b46','#ffe7b0']]
}
const chains=[[/^CU$/,'#6a2c91','#b9f35c'],[/세븐일레븐/,'#0c7a4b','#ffffff'],[/^GS25/,'#1469b5','#ffffff'],[/이마트24/,'#3a3a3c','#ffc423'],[/GS THE FRESH/,'#ffffff','#1d8a3b'],
 [/버거킹/,'#f5ebdc','#d62300'],[/롯데리아/,'#e0251b','#ffffff'],[/써브웨이/,'#0b6b3a','#ffd02b'],[/빽다방/,'#ffd400','#17306b'],[/메가MGC/,'#ffcb05','#3b2314'],[/다이소/,'#e4002b','#ffffff'],[/올리브영/,'#ffffff','#5b8c2a'],[/스타벅스/,'#1e3932','#ffffff'],[/투썸/,'#1d1d1f','#ffffff'],[/컴포즈/,'#f4d000','#222222']]
function hash(text){
 let n=7
 for(const c of text)n=(n*31+c.charCodeAt(0))%9973
 return n
}
function paint({name,kind}){
 const chain=chains.find(([r])=>r.test(name))
 if(chain)return chain.slice(1)
 const set=styles[kind]??styles.shop
 return set[hash(name)%set.length]
}
const columns=5,cw=408,ch=80,rows=25,blades=25
// One sheet per street. Wide signs on top, upright signs in the last band.
function signSheet(spots){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=rows*ch+336
 const c=canvas.getContext('2d'),wide=new Map(),tall=new Map()
 c.textAlign='center';c.textBaseline='middle'
 for(const s of spots){
  const [bg,ink]=paint(s)
  if(!wide.has(s.name)&&wide.size<columns*rows){
   const i=wide.size,x=i%columns*cw,y=Math.floor(i/columns)*ch
   wide.set(s.name,[x,y,cw,ch])
   c.fillStyle=bg;c.fillRect(x,y,cw,ch)
   c.fillStyle=ink
   if(s.kind==='pub'){c.shadowColor=ink;c.shadowBlur=13;c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(x+9,y+9,cw-18,ch-18)}
   c.font='900 '+(s.kind==='market'?58:48)+'px sans-serif'
   c.fillText(s.name,x+cw/2,y+ch/2+2,cw-46)
   c.shadowBlur=0
  }
  if(['pub','food','market'].includes(s.kind)&&!tall.has(s.name)&&tall.size<blades){
   const x=tall.size*81,y=rows*ch
   tall.set(s.name,[x,y,81,336])
   c.fillStyle=bg;c.fillRect(x,y,81,336);c.fillStyle=ink
   const text=s.kind==='market'?'GS더프레시':[...s.name.replaceAll(' ','')].slice(0,7).join('')
   const step=Math.min(70,316/text.length)
   c.font='900 '+Math.round(step*.86)+'px sans-serif'
   ;[...text].forEach((t,i)=>c.fillText(t,x+40,y+168+(i-(text.length-1)/2)*step,72))
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return {map,wide,tall,uv:([x,y,w,h])=>[(x+1)/canvas.width,1-(y+h-1)/canvas.height,(x+w-1)/canvas.width,1-(y+1)/canvas.height]}
}
function panel(w,h,[u0,v0,u1,v1]){
 const g=new T.PlaneGeometry(w,h)
 g.setAttribute('uv',new T.Float32BufferAttribute([u0,v1,u1,v1,u0,v0,u1,v0],2))
 return g
}
function tinted(g,[r,g2,b]){
 g.setAttribute('color',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[r,g2,b]),3))
 return g
}
// Four dining rooms: pendant lamps, tables, guests and a bottle shelf.
const rooms=document.createElement('canvas');rooms.width=2048;rooms.height=256
{
 const c=rooms.getContext('2d')
 for(let i=0;i<4;i++){
  c.save();c.translate(i*512,0);c.beginPath();c.rect(0,0,512,256);c.clip()
  const wall=c.createLinearGradient(0,0,0,256)
  wall.addColorStop(0,'#7a5638');wall.addColorStop(.6,'#b98552');wall.addColorStop(1,'#4b3527')
  c.fillStyle=wall;c.fillRect(0,0,512,256)
  c.fillStyle='#4a2f20';c.fillRect(300-i*70,62,190,58)
  for(let j=0;j<22;j++){c.fillStyle=['#5f8a52','#c8a24d','#a5482f','#d9d2bd'][(j*3+i)%4];c.fillRect(306-i*70+j*8,74+j%3*2,5,20);c.fillRect(306-i*70+j*8,99,5,18)}
  for(let j=0;j<5;j++){
   const x=36+j*104+(i*29)%40
   const g=c.createRadialGradient(x,46,2,x,46,62);g.addColorStop(0,'#ffe9b0');g.addColorStop(1,'#ffdc9000')
   c.fillStyle=g;c.fillRect(x-62,0,124,112);c.fillStyle='#211a17';c.fillRect(x-1,0,2,34);c.beginPath();c.arc(x,42,10,PI,0);c.fill()
   c.fillStyle='#6b4428';c.fillRect(x-32,176,64,7);c.fillRect(x-3,183,6,46)
   for(const s of [-1,1])if((j*2+i+(s>0))%3){
    c.fillStyle=['#33465c','#7c3b36','#57614a','#3a3236'][(j+i+(s>0))%4]
    c.beginPath();c.ellipse(x+s*38,182,13,31,0,0,7);c.fill();c.fillStyle='#c9926b';c.beginPath();c.arc(x+s*36,143,9,0,7);c.fill()
    c.fillStyle='#241b18';c.beginPath();c.arc(x+s*37,139,9,PI,0);c.fill()
   }
   c.fillStyle='#5d8a50';c.fillRect(x-9,161,5,15);c.fillStyle='#e6dfcd';c.fillRect(x+3,170,14,6)
  }
  for(let j=0;j<4;j++){c.fillStyle='#1d1a1a';c.fillRect(j*169,0,5,256)}
  c.fillRect(0,46,512,4);c.fillRect(0,238,512,18);c.restore()
 }
}
const roomMap=new T.CanvasTexture(rooms);roomMap.colorSpace=T.SRGBColorSpace;roomMap.anisotropy=8
const roomMaterial=new T.MeshBasicMaterial({map:roomMap,vertexColors:true})
const glass={pub:[.95,.66,.5],food:[1.05,.95,.82],cafe:[.95,.93,.9]}
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,14)
const solidMaterial=new T.MeshStandardMaterial({roughness:.62})
const glowMaterial=new T.MeshBasicMaterial()
const paneMaterial=new T.MeshBasicMaterial({map:interiors.map,vertexColors:true})
function build(town,data){
 const root=new T.Group();root.name='unseo-'+town.key
 const spots=data.unseo.placed.spots.filter(s=>s.town===town.key),plain=data.unseo.placed.plain.filter(s=>s.town===town.key)
 const sheet=signSheet(spots)
 const parts={box:[],glow:[],drum:[]},signs=[],panes=[],dining=[],lamps=[],obstacles=[]
 const tmp=new T.Object3D(),turn=new T.Matrix4()
 const roads=data.roads.filter(r=>!r[4]&&r[5].some(([x,z])=>hypot(x-town.x,z-town.z)<420))
 const rings=data.buildings.filter(([,[[x,z]]])=>hypot(x-town.x,z-town.z)<360).map(b=>b[1])
 const open=(x,z,pad)=>!roads.some(r=>pathDistance(x,z,r[5])<r[2]/2+pad)&&!rings.some(r=>inside(x,z,r))
 // u runs along the front, v points outdoors.
 const kit=s=>{
  const a=s.yaw,C=cos(a),S=sin(a)
  const at=(u,v)=>[s.x+u*C+v*S,s.z-u*S+v*C]
  const put=(list,u,y,v,w,h,d,color,ry=0)=>{
   const [x,z]=at(u,v)
   tmp.position.set(x,y,z);tmp.rotation.set(0,a+ry,0);tmp.scale.set(w,h,d);tmp.updateMatrix()
   parts[list].push([tmp.matrix.clone(),color])
  }
  const face=(list,g,u,y,v,ry=0)=>{
   const [x,z]=at(u,v)
   list.push(g.applyMatrix4(turn.makeRotationY(a+ry).setPosition(x,y,z)))
  }
  return {at,face,box:(...p)=>put('box',...p),glow:(...p)=>put('glow',...p),drum:(...p)=>put('drum',...p)}
 }
 function front(s,seed,{face,box},tint=0x3a4147,light=[.5,.55,.6]){
  const view=seed%8,half=s.w/2-.1
  const dine=s.kind==='pub'||s.kind==='food'||s.kind==='cafe',r=seed%4
  face(dine?dining:panes,tinted(panel(s.w-.2,2.78,dine?[r/4+.002,.01,(r+1)/4-.002,.99]:[view/8+.002,.001,(view+1)/8-.002,.124]),light),0,1.5,.98)
  for(const u of [-half,half]){box(u,2.1,.5,.16,4.2,1.06,tint)}
  box(0,.06,.55,s.w-.1,.12,.98,0x6d6c69)
  box(0,2.96,.55,s.w-.1,.12,1.02,tint)
  const door=(seed%2?-1:1)*s.w*.21
  for(const u of [door-.58,door+.58])box(u,1.27,1.01,.07,2.4,.08,0xb9bdbd)
  box(door,2.44,1.01,1.23,.08,.08,0xb9bdbd)
  box(door+.4,1.2,1.06,.04,.62,.05,0xe3ded0)
 }
 plain.forEach((s,i)=>{
  const k=kit(s)
  front(s,Math.floor(Math.abs(s.x*3+s.z*7)),k)
  k.box(0,3.58,.6,s.w-.14,1.12,1,[0x53565a,0x6b6259,0x454d55][i%3])
 })
 spots.forEach((s,index)=>{
  const k=kit(s),{at,face,box,glow,drum}=k,n=hash(s.name),[bg,ink]=paint(s),back=new T.Color(bg).multiplyScalar(.5)
  const cell=sheet.wide.get(s.name)
  const y=s.row?4.95+(s.row-1)*1.25:3.58
  const lit=s.kind==='pub'||s.kind==='food'
  if(s.row){
   box(0,y,.35,s.w-.2,1.1,.66,back)
   if(cell)face(signs,panel(s.w-.3,1,sheet.uv(cell)),0,y,.7)
   return
  }
  if(s.kind==='market'){supermarket(s,k,cell);return}
  front(s,n,k,lit?0x33241f:0x4b5258,glass[s.kind]??[1.05,1.08,1.1])
  box(0,y,.64,s.w-.14,1.16,1.1,back)
  if(cell)face(signs,panel(s.w-.3,(s.w-.3)/5.1,sheet.uv(cell)),0,y,1.2)
  glow(0,2.9,1.13,s.w-.5,.05,.05,s.kind==='pub'?ink:0xffe9bd)
  const tall=sheet.tall.get(s.name)
  if(tall&&(s.kind==='pub'||index%2===0)){
   // Upright double-sided sign on the party wall.
   const u=s.w/2-.2,h=s.kind==='pub'?3.1:2.5
   box(u,5.1+h/2,.82,.2,h+.1,.86,back)
   for(const r of [-1,1])face(signs,panel(.76,h,sheet.uv(tall)),u+r*.11,5.1+h/2,.82,r*PI/2)
  }
  if(s.kind==='pub'){
   // Neon outline and a string of bulbs over the tables.
   for(const u of [-s.w/2+.13,s.w/2-.13])glow(u,1.75,1.08,.05,2.5,.05,ink)
   for(let i=0;i<9;i++){
    const t=i/8,[x,z]=at((t-.5)*s.w,2.9)
    if(open(x,z,.1))glow((t-.5)*s.w,2.95-.5*sin(t*PI),2.9-.5*sin(t*PI),.085,.1,.085,i%2?0xffd27a:0xffb35c)
   }
  }else if(s.kind==='food'&&n%3===0||s.kind==='cafe'&&n%2===0){
   const cloth=s.kind==='cafe'?0x3d5a50:0xa3342b
   for(let i=0;i<6;i++)box((i-2.5)*(s.w-.3)/6,2.72,1.62,(s.w-.3)/6,.07,1.1,i%2?0xf1e8d6:cloth)
   box(0,2.6,2.16,s.w-.3,.22,.05,cloth)
  }
  // Folding tables only where the pavement is wide enough.
  if(s.kind==='pub'||s.kind==='food'&&n%4===1)for(const u of [-1.15,1.15]){
   const [x,z]=at(u,2.25)
   if(!open(x,z,.75))continue
   drum(u,.72,2.25,.78,.05,.78,0xd9dde0);drum(u,.36,2.25,.07,.7,.07,0x8d9296)
   for(let i=0;i<3;i++){
    const a=i*2.09+n
    drum(u+.68*cos(a),.24,2.25+.5*sin(a),.34,.46,.34,n%2?0xc8372d:0x2c62a8)
   }
   for(let i=0;i<2;i++)drum(u+.14-.28*i,.87,2.2+.1*i,.07,.25,.07,i?0x3f7d3a:0x6b4a22)
   obstacles.push([x,z,.62])
  }
  // Illuminated pavement board.
  if(n%3===1&&cell){
   const u=s.w*.34,[x,z]=at(u,1.75)
   if(open(x,z,.45)){
    box(u,.62,1.75,.62,1.2,.28,back)
    for(const r of [-1,1])face(signs,panel(.56,.34,sheet.uv(cell)),u,.95,1.75+r*.15,r<0?PI:0)
    glow(u,.48,1.75,.5,.5,.3,s.kind==='pub'?ink:0xfff0cf)
    obstacles.push([x,z,.35])
   }
  }
  if(index%2===0){const [x,z]=at(0,2.6);lamps.push([x,3.1,z])}
 })
 // Full-width fascia, automatic doors, produce crates and a trolley bay.
 function supermarket(s,k,cell){
  const {at,face,box,glow,drum}=k,w=s.w
  for(let i=0;i<4;i++)face(panes,tinted(panel(w/4-.05,3,[(i*2%8)/8+.002,.001,(i*2%8+1)/8-.002,.124]),[1.25,1.28,1.2]),(i-1.5)*w/4,1.62,.98)
  for(let i=0;i<=8;i++)box((i/8-.5)*(w-.16),1.65,1,.09,3.2,.12,0x8d9795)
  for(const u of [-1,1])box(u*(w/2-.1),2.5,.55,.34,5,1.12,0xe9ece7)
  box(0,3.98,.62,w,1.6,1.16,0xf7f8f4);glow(0,3.98,1.205,w-.1,1.36,.01,0xf4f6f1)
  box(0,3.24,1.24,w,.16,.06,0x2b9a46);box(0,4.72,1.24,w,.1,.06,0x2b9a46)
  glow(0,3.14,1.1,w-.5,.06,.2,0xf6fff0)
  if(cell)face(signs,panel(6.9,1.353,sheet.uv(cell)),0,3.98,1.22)
  const tall=sheet.tall.get(s.name)
  box(w/2+.05,6.1,.95,.24,3.5,1,0xe9ece7)
  for(const r of [-1,1])face(signs,panel(.84,3.4,sheet.uv(tall)),w/2+.05+r*.13,6.1,.95,r*PI/2)
  for(const u of [-.95,.95])box(u,1.3,1.06,.06,2.5,.07,0xd8dddb)
  box(0,2.62,1.08,2.2,.24,.16,0x2b9a46);box(0,.025,1.85,2.6,.03,1.3,0x4a4f4c)
  const colors=[0xe08a2c,0xc73a30,0x7fae3c,0xe8c33e,0x9b4f86,0x4f8f43]
  for(let i=0;i<6;i++){
   const u=i<3?-w*.42+i*1.35:w*.19+(i-3)*1.35,[x,z]=at(u,1.72)
   if(!open(x,z,.3))continue
   box(u,.36,1.72,1.2,.7,.78,0x7c5a38);box(u,.74,1.72,1.12,.08,.7,0x3a5d3d)
   for(let j=0;j<12;j++)drum(u-.45+(j%4)*.3,.83+.03*sin(j*4),1.5+Math.floor(j/4)*.21,.2,.17,.2,colors[i])
   obstacles.push([x,z,.62])
  }
  for(let i=0;i<5;i++){
   const u=-w*.16-i*.32
   box(u,.72,1.62,.05,.5,.8,0xa9b0b3);box(u,.98,1.62,.28,.05,.8,0x2b9a46);box(u,.42,1.62,.28,.04,.7,0x9aa1a4)
  }
  for(const u of [-w*.3,0,w*.3]){const [x,z]=at(u,2.7);lamps.push([x,3.4,z])}
 }
 if(town.key==='east'){
  // Street plate at the corner of Haennae-ro 28beon-gil.
  const pole=kit({x:-62.5,z:-131.2,yaw:.52})
  pole.drum(0,1.6,0,.09,3.2,.09,0x8c9498)
  const c=document.createElement('canvas');c.width=512;c.height=112
  const g=c.getContext('2d');g.fillStyle='#16468c';g.fillRect(0,0,512,112);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(6,6,500,100)
  g.fillStyle='#fff';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText('햇내로28번길',256,76,470)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const plate=new T.Mesh(new T.PlaneGeometry(1.7,.37),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  plate.position.set(-62.5,2.95,-131.1);plate.rotation.y=.52;root.add(plate)
 }
 for(const [key,g,material] of [['box',cube,solidMaterial],['drum',drum,solidMaterial],['glow',cube,glowMaterial]]){
  const list=parts[key],m=new T.InstancedMesh(g,material,list.length),color=new T.Color()
  list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color.set(c))})
  if(key!=='glow')m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 root.add(new T.Mesh(mergeGeometries(signs),new T.MeshBasicMaterial({map:sheet.map})))
 root.add(new T.Mesh(mergeGeometries(panes),paneMaterial),new T.Mesh(mergeGeometries(dining),roomMaterial))
 streetLights(root,lamps)
 return {root,obstacles}
}
// Evening walkers in front of the shops: start, end and pace.
const strolls={
 west:[[-694,-449,-640,-440,1.1],[-640,-437,-700,-448,.95],[-760,-418.5,-690,-417.5,1.15],[-688,-417,-770,-418.6,1],[-820,-510,-745,-508.5,1.05]],
 east:[[-34,-151,-58,-110,1],[-60,-112,-36,-153,1.15],[-150,-166,-72,-120,1.05],[-70,-122,-148,-168,.9]]
}
export function unseoStreets(scene,data,avatar,winter){
 const live=new Map(),point=new T.Vector3()
 return {
  blocked:(x,z)=>[...live.values()].some(t=>t.obstacles.some(([a,b,r])=>hypot(x-a,z-b)<r)),
  update(x,z,clock,dt){
   for(const town of towns){
    const d=hypot(x-town.x,z-town.z)
    let t=live.get(town.key)
    if(!t&&d<430){t=build(town,data);scene.add(t.root);live.set(town.key,t)}
    if(!t)continue
    t.root.visible=d<620
    const near=d<230
    if(near&&!t.people)t.people=strolls[town.key].map((_,i)=>beachPerson((g,look)=>avatar(g,winter?i+1:look),t.root,i+3))
    t.people?.forEach((actor,i)=>{
     const [a,b,c,e,pace]=strolls[town.key][i],l=hypot(c-a,e-b)
     const phase=(clock*pace+i*17)%(2*l),there=phase<l,s=there?phase:2*l-phase
     point.set(a+(c-a)*s/l,.06,b+(e-b)*s/l)
     actor(point,Math.atan2(e-b,c-a)+(there?0:PI),pace,'walk',dt,near)
    })
   }
  }
 }
}
