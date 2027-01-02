import * as T from 'three'
import {streetLights} from '../environment/city-lights.js'
import {inside,deck,lawn} from './unseo-layout.js'

const {sin,cos,PI,hypot}=Math
// Ribbon with shared corners, so bends stay closed.
function ribbon(path,width,y){
 const pos=[],uv=[],index=[]
 let run=0
 path.forEach(([x,z],i)=>{
  const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],l=hypot(c-a,d-b)||1
  if(i)run+=hypot(x-a,z-b)
  for(const s of [-1,1]){pos.push(x-(d-b)/l*s*width/2,y,z+(c-a)/l*s*width/2);uv.push(s*width/2,run)}
  if(i)index.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
// World-space grain: leaf litter off the paths, compacted soil on them.
function soil(color,litter){
 const m=new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 site;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=(modelMatrix*vec4(position,1.)).xz;')
  s.fragmentShader=`varying vec2 site;
  float chip(vec2 p){return fract(sin(dot(floor(p),vec2(12.989,78.233)))*43758.5453);}
  // One turned, pointed leaf in most cells.
  float fallen(vec2 p){
   float k=chip(p),a=6.283*chip(p+7.);
   vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(fract(p)-.5-.22*vec2(cos(k*40.),sin(k*40.)));
   return step(.42,k)*(1.-smoothstep(.75,1.,abs(q.x)/.24+abs(q.y)/.1));
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fade=1.-smoothstep(.03,.1,fwidth(site.x)+fwidth(site.y));
   float broad=.5+.25*sin(site.x*.19+sin(site.y*.13))+.25*sin(site.y*.23+cos(site.x*.11));
   float leaf=chip(site*41.),cover=max(fallen(site*5.3),fallen(site.yx*6.1+3.7));
   diffuseColor.rgb*=.84+.28*broad+fade*.16*(leaf-.5);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.33,.17,.06),vec3(.42,.29,.1),chip(site*5.3)),float(${litter})*fade*cover);`)
 }
 m.customProgramCacheKey=()=>'peace-soil-'+litter
 return m
}
function notice(lines,w,h,bg,ink){
 const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w)
 const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
 lines.forEach(([text,size],i)=>{g.font='900 '+size+'px sans-serif';g.fillText(text,384,c.height*(i+.5)/lines.length,710)})
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.8}))
}
function build({forest,paths,lake,lotus}){
 const root=new T.Group();root.name='peace-forest'
 const shape=new T.Shape(forest.map(([x,z])=>new T.Vector2(x,-z)))
 for(const r of [lake,lotus])shape.holes.push(new T.Path(r.map(([x,z])=>new T.Vector2(x,-z))))
 const add=(g,m)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;root.add(o);return o}
 add(new T.ShapeGeometry(shape).rotateX(-PI/2),soil(0x6b6a41,.75)).position.y=-.05
 add(new T.CircleGeometry(lawn.r,48).rotateX(-PI/2),soil(0x7d9150,0)).position.set(lawn.x,-.035,lawn.z)
 const earth=soil(0xa58b66,.12)
 paths.forEach((p,i)=>add(ribbon(p,p.length>40?3.2:2.2,-.02+i*.0007),earth))
 const pond=new T.MeshStandardMaterial({color:0x2c4a4c,roughness:.13,metalness:.15,envMapIntensity:3.4})
 for(const r of [lake,lotus])add(new T.ShapeGeometry(new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-PI/2),pond).position.y=-.16
 const boxes=[],tmp=new T.Object3D(),lamps=[]
 const box=(x,y,z,w,h,d,color,yaw=0)=>{
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,0);tmp.scale.set(w,h,d);tmp.updateMatrix();boxes.push([tmp.matrix.clone(),color])
 }
 const wood=0x8a6039,dark=0x5b4029
 // Benches, lamps and rope posts follow the main walk.
 const walk=paths.reduce((a,b)=>b.length>a.length?b:a)
 let run=0,next=10
 for(let i=1;i<walk.length;i++){
  const [a,b]=walk[i-1],[c,d]=walk[i],l=hypot(c-a,d-b),yaw=-Math.atan2(d-b,c-a)
  const at=(s,o)=>[a+(c-a)*s/l-(d-b)/l*o,b+(d-b)*s/l+(c-a)/l*o]
  while(next<run+l){
   const s=next-run,n=Math.round(next/24)
   const [x,z]=at(s,2.15)
   box(x,1.9,z,.11,3.8,.11,0x3b423f);box(x,3.86,z,.34,.16,.34,0x3b423f);lamps.push([x,3.74,z])
   if(n%3===0){
    const [u,v]=at(s+4,-2.25)
    box(u,.44,v,1.7,.07,.44,wood,yaw);for(const k of [-.68,.68])box(...[u+k*cos(yaw),.21,v-k*sin(yaw)],.09,.42,.4,dark,yaw)
   }
   next+=24
  }
  run+=l
 }
 // Timber deck over the lake edge, reached from the eastern shore walk.
 const plank=(u,y,v,w,h,d,color)=>box(deck.x+u,y,deck.z+v,w,h,d,color)
 for(let i=0;i<74;i++)plank(-8+i*.27,-.02,0,.25,.07,i<30?8:2.6,i%3?wood:0x7b5632)
 for(let i=0;i<5;i++)for(const v of [-3.7,3.7])plank(-7.6+i*1.9,-.5,v,.2,1,.2,dark)
 const rail=(u,v,w,d)=>{plank(u,1.08,v,w,.08,d,dark);plank(u,.6,v,w,.05,d,dark)}
 rail(-4,-3.95,8,.09);rail(-4,3.95,8,.09);rail(-8,0,.09,8)
 for(let i=0;i<=5;i++)for(const v of [-3.95,3.95])plank(-8+i*1.6,.55,v,.1,1.08,.1,dark)
 for(let i=1;i<5;i++)plank(-8,.55,-3.95+i*1.58,.1,1.08,.1,dark)
 for(const u of [-6.6,-2.2])for(const v of [-2.2,2.2])plank(u,1.45,v,.18,2.9,.18,dark)
 for(let i=0;i<13;i++)plank(-7.2+i*.47,2.98,0,.13,.14,5.4,wood)
 for(const v of [-2.2,2.2])plank(-4.4,2.84,v,6.2,.18,.16,dark)
 plank(-4.4,.45,2.9,4.2,.08,.5,wood);for(const u of [-6,-2.8])plank(u,.21,2.9,.12,.42,.44,dark)
 lamps.push([deck.x-4.4,2.7,deck.z])
 // Trail signs.
 for(const [x,z,yaw,lines] of [[-1700.5,-1003,1.25,[['두드림 생태학습관 ↑',70],['유수지 · 잔디광장 ↓',70]]],[-1268,-1421.5,.5,[['연꽃단지 →',76],['← 유수지',76]]],[-783,-1653,.6,[['연꽃단지',96]]]]){
  for(const s of [-.7,.7])box(x+s*cos(yaw),.85,z-s*sin(yaw),.1,1.7,.1,dark,yaw)
  const board=notice(lines,1.7,.66,'#6d4a2c','#fff1d2');board.position.set(x+.06*sin(yaw),1.35,z+.06*cos(yaw));board.rotation.y=yaw;root.add(board)
  box(x,1.35,z,1.8,.74,.07,dark,yaw)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.82}),boxes.length),color=new T.Color()
 boxes.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))})
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 // Winter reeds on both shores and lotus pads on the small pond.
 const stems=[]
 for(const r of [lake,lotus])r.forEach(([a,b],i)=>{
  const [c,d]=r[(i+1)%r.length],l=hypot(c-a,d-b)
  for(let s=0;s<l;s+=.42){
   const k=sin(s*12.9+i*78.2)*43758.5,f=k-Math.floor(k),x=a+(c-a)*s/l+2.6*(f-.5),z=b+(d-b)*s/l+2.6*(((f*57)%1)-.5)
   if(Math.abs(z-deck.z)<5&&Math.abs(x-deck.x)<12||sin(s*.07+i*2.1)< -.35)continue
   stems.push([x,z,1.1+1.1*f,f])
  }
 })
 const blade=new T.PlaneGeometry(.62,1).translate(0,.5,0),p=blade.attributes.position
 const c=document.createElement('canvas');c.width=128;c.height=256
 const g=c.getContext('2d')
 for(let i=0;i<17;i++){
  const x=10+i*6.6,tip=x+14*sin(i*5),top=18+50*Math.abs(sin(i*3.1))
  g.strokeStyle=['#b79a62','#8f7a48','#cbb27c'][i%3];g.lineWidth=2.6;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x,120,tip,top);g.stroke()
  if(i%2){g.fillStyle='#9c7d57';g.beginPath();g.ellipse(tip,top+14,4.6,20,.15*sin(i),0,7);g.fill()}
 }
 const reedMap=new T.CanvasTexture(c);reedMap.colorSpace=T.SRGBColorSpace
 const reeds=new T.InstancedMesh(blade,new T.MeshStandardMaterial({map:reedMap,alphaTest:.4,side:T.DoubleSide,roughness:1}),stems.length)
 stems.forEach(([x,z,h,f],i)=>{tmp.position.set(x,-.18,z);tmp.rotation.set(0,f*PI*2,0);tmp.scale.set(1.3,h,1);tmp.updateMatrix();reeds.setMatrixAt(i,tmp.matrix)})
 root.add(reeds)
 const pads=[]
 for(let x=-770;x< -674;x+=1.35)for(let z=-1694;z< -1606;z+=1.35){
  const k=sin(x*12.9+z*78.2)*43758.5,f=k-Math.floor(k)
  if(f<.62&&inside(x,z,lotus))pads.push([x+f,z+((f*31)%1),.3+.42*((f*17)%1)])
 }
 const leaf=new T.InstancedMesh(new T.CircleGeometry(1,11,.2,5.9).rotateX(-PI/2),new T.MeshStandardMaterial({roughness:.8}),pads.length)
 pads.forEach(([x,z,r],i)=>{tmp.position.set(x,-.13,z);tmp.rotation.set(0,x,0);tmp.scale.set(r,1,r);tmp.updateMatrix();leaf.setMatrixAt(i,tmp.matrix);leaf.setColorAt(i,color.set([0x5f7a3b,0x7d7a40,0x8a6b3c][i%3]))})
 root.add(leaf)
 streetLights(root,lamps)
 return root
}
export function peaceForest(scene,data){
 let root
 return (x,z)=>{
  // Distance to the long axis of the L-shaped wood.
  const near=x> -2500&&x< -250&&z> -2150&&z<50
  if(near&&!root){root=build(data.unseo);scene.add(root)}
  if(root)root.visible=near
 }
}
