import * as T from 'three'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'

// Built by scripts/city-bus-kit.py. Faces -z with the door on +x, wheels on the road at y 0.
export const seats=Array.from({length:10},(_,row)=>[.92,.47,-.47,-.92].map(x=>({x,y:1.335,z:-2.72+.8*row,row}))).flat()
const driver={x:-.62,y:1.335,z:-3.98}
export const doorway={x:1.2,z:-4.28},floor=.905
let kit,loading
export const loadCityBus=()=>loading??=new GLTFLoader().loadAsync('assets/models/city-bus.glb').then(g=>kit=g.scene)
export const cityBusReady=()=>!!kit

// A plain sky so paint and chrome have something to reflect. Scenes may swap in their own.
function gradient(stops){
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=256
 const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,256)
 for(const [at,color] of stops)g.addColorStop(at,color)
 c.fillStyle=g;c.fillRect(0,0,64,256)
 const map=new T.CanvasTexture(canvas);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
 return map
}
// ponytail: fixed reflection strength, kept low so parked coaches do not glow at night.
let sky
const shine={paint:.35,chrome:.8,alloy:.6,glass:.5,screen:.5,lens:.6,black:.5}
const shared=new Map()
function material(source,color,own){
 const key=source.name+(source.name==='paint'?color:'')
 if(shared.has(key)&&!own)return shared.get(key)
 const m=source.clone();m.side=T.FrontSide
 if(source.name==='paint')m.color.set(color)
 if(shine[source.name]){m.envMap=sky??=gradient([[0,'#7fa9d8'],[.46,'#e8eef2'],[.5,'#8b8f92'],[1,'#3b3d40']]);m.envMapIntensity=shine[source.name]}
 if(m.transparent)m.depthWrite=false
 shared.set(key,m)
 return m
}
export function reflect(stops,strength=1){
 sky?.dispose();sky=gradient(stops)
 for(const [key,m] of shared){const s=shine[key.split(/\d/)[0]];if(s){m.envMap=sky;m.envMapIntensity=s*strength;m.needsUpdate=true}}
}

const signs=new Map()
function sign(key,w,h,draw,lit){
 if(!signs.has(key)){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  map.flipY=false
  signs.set(key,lit?new T.MeshBasicMaterial({map,toneMapped:false}):new T.MeshStandardMaterial({map,roughness:.55,transparent:true,alphaTest:.02}))
 }
 return signs.get(key)
}
const write=(c,text,x,y,size,color,width,weight=800)=>{c.fillStyle=color;c.font=weight+' '+size+'px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';c.textBaseline='middle';c.fillText(text,x,y,width)}
// Lamp grid of the destination signs.
function dots(c,w,h,step){
 c.fillStyle='#050607b0'
 for(let x=0;x<w;x+=step)c.fillRect(x,0,1.3,h)
 for(let y=0;y<h;y+=step)c.fillRect(0,y,w,1.3)
}
function faces(number,to,from){
 const key=number+to
 return {
  'led-front':()=>sign('f'+key,1024,154,(c,w,h)=>{c.fillStyle='#050607';c.fillRect(0,0,w,h);c.textAlign='center';write(c,number,290,82,142,'#ff8df0',470,900);write(c,to,760,82,70,'#9ff4ff',430);dots(c,w,h,5)},true),
  'led-side':()=>sign('s'+key,384,84,(c,w,h)=>{c.fillStyle='#050607';c.fillRect(0,0,w,h);c.textAlign='center';write(c,number+' '+to,192,44,50,'#7dff5c',364);dots(c,w,h,4)},true),
  'led-rear':()=>sign('r'+number,384,64,(c,w,h)=>{c.fillStyle='#050607';c.fillRect(0,0,w,h);c.textAlign='center';write(c,number,192,35,60,'#ffb13d',340,900);dots(c,w,h,4)},true),
  decal:()=>sign('d'+key,1024,206,(c,w,h)=>{
   c.fillStyle='#f4f3ec';c.fillRect(210,8,806,190)
   c.textAlign='center';write(c,number,104,103,96,'#ffd94a',190,900)
   write(c,from,330,103,58,'#1c56b3',210);write(c,to,880,103,58,'#1c56b3',230)
   c.fillStyle='#8b9094';c.fillRect(456,98,290,8)
   for(let i=0;i<7;i++){c.beginPath();c.arc(470+i*44,102,9,0,7);c.fillStyle='#1c56b3';c.fill()}
  }),
  slogan:()=>sign('slogan',512,148,(c,w)=>{c.textAlign='center';write(c,'매연 없는',w/2,38,50,'#fff',480,700);write(c,'천연가스버스',w/2,104,70,'#fff',500)}),
  plate:()=>sign('plate'+number,512,256,(c,w,h)=>{c.fillStyle='#f2b91b';c.fillRect(0,0,w,h);c.strokeStyle='#1b1b1b';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';write(c,'인천 70',w/2,64,74,'#161616',400);write(c,'바 0'+(number.replace(/\D/g,'')+'000').slice(0,3),w/2,168,136,'#161616',470,900)})
 }
}
const coats=[0x2b3442,0x6d2c33,0x8a7b62,0x3d4a3c,0x1c1e22,0x8f979c,0x35506e,0xb9ab92]
/** One complete coach. riders is a count, or a list of indexes into seats. */
export function cityBus(number,{color=0x1f66cc,to='',from='십정동',riders=0}={}){
 const g=new T.Group(),sheets=faces(number,to,from),wheels=[],doors=[]
 const part=(name,parent=g)=>{
  const o=kit.getObjectByName(name).clone()
  o.traverse(m=>{
   if(!m.isMesh)return
   m.material=sheets[m.material.name]?.()??material(m.material,color)
   m.castShadow=!m.material.transparent;m.receiveShadow=true
   if(m.material.transparent)m.renderOrder=2
  })
  parent.add(o);return o
 }
 for(const name of ['body','glass','cabin','decal','slogan','plate','led-front','led-side','led-rear'])part(name)
 for(const id of 'ab'){
  const leaf=part('door-'+id),pane=part('door-'+id+'-glass')
  leaf.attach(pane);doors.push(leaf)
 }
 for(const [name,z] of [['wheel-front',-3],['wheel-rear',2.4]])for(const s of [1,-1]){
  const hub=new T.Group();hub.position.set(s*1.08,.5,z);hub.rotation.y=s<0?Math.PI:0
  hub.userData.side=s;part(name,hub);g.add(hub);wheels.push(hub)
 }
 const taken=Array.isArray(riders)?[...riders]:seats.map((_,i)=>i).sort((a,b)=>(a*17+3)%40-(b*17+3)%40).slice(0,riders)
 taken.push(-1)                                     // the driver
 {
  const m=new T.Matrix4(),tint=new T.Color(),model=kit.getObjectByName('rider')
  model.updateWorldMatrix(true,true)
  model.traverse(o=>{
   if(!o.isMesh)return
   const base=material(o.material,color).clone()
   if(o.material.name==='coat')base.color.set(0xffffff)
   const crowd=new T.InstancedMesh(o.geometry,base,taken.length)
   taken.forEach((i,n)=>{
    const s=seats[i]??driver,size=.95+.1*((i+1)*7%5)/4
    m.makeRotationY(((i*13)%7-3)*.05).scale(new T.Vector3(size,size,size)).setPosition(s.x,s.y,s.z+.03)
    crowd.setMatrixAt(n,m.multiply(o.matrixWorld))
    if(o.material.name==='coat')crowd.setColorAt(n,tint.set(coats[(i*5+7)%coats.length]))
   })
   crowd.castShadow=false;g.add(crowd)
  })
 }
 /** Turn the wheels for a distance in metres, ahead being positive. */
 g.userData.roll=metres=>{for(const w of wheels)w.children[0].rotation.x-=w.userData.side*metres/.5}
 /** 0 closed, 1 folded open. */
 g.userData.door=open=>{doors[0].rotation.y=-open*1.45;doors[1].rotation.y=open*1.45}
 return g
}
