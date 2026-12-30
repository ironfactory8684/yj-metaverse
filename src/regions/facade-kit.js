import * as T from 'three'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'

// Modules from scripts/facade-kit.py, baked into one mesh per material.
const model=await new GLTFLoader().loadAsync('assets/models/facade-kit.glb')
// Size each module was drawn at. The rest are props and never stretch.
const drawn={blind:[3,3],curtain:[3,3],slim:[2,2],punched:[2.9,3.54],balcony:[3,3],shopfront:[6,3.5]}
// Single panes in waterfront.webp, in pixels: left, right, top, bottom.
const row=(list,a,b)=>list.map(([l,r])=>[l,r,a,b])
const tanks=[[10,268,604,674],[22,268,536,588]]
const panes=[
 [...row([[251,380],[391,508],[529,614],[636,720],[744,854],[868,989]],140,322),...tanks],
 [...row([[300,426],[438,526],[540,618],[640,720],[732,820],[842,950]],442,668),...tanks],
 row([[26,217],[233,428],[442,616],[629,804],[819,1011],[1025,1230]],747,943),
 row([[60,176],[267,383],[472,588],[679,795],[886,1002],[1092,1207]],1050,1212)
]
const walls={stone:['granite_tile_03',1.8,0],stucco:['white_stucco',2,0],siding:['exterior_wall_cladding_03',2,0],metal:['box_profile_metal_sheet',2,.45]}
const loader=new T.TextureLoader()
function wallMaterial([file,,metalness]){
 const load=k=>{const t=loader.load(`assets/textures/facade/${file}_${k}.webp`);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
 const surface=load('surface')
 const mat=new T.MeshStandardMaterial({vertexColors:true,normalMap:load('normal'),roughnessMap:surface,aoMap:surface,metalness})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // The second, wider sample hides the repeat on tall walls.
   diffuseColor.rgb*=mix(1.,2.*texture2D(roughnessMap,vRoughnessMapUv).b,.85)*mix(1.,2.*texture2D(roughnessMap,vRoughnessMapUv*.13).b,.3);
  `)
 }
 return mat
}

export function facadeKit(glass,sheet){
 const batches=new Map(),up=new T.Vector3(0,1,0),p=new T.Vector3(),n=new T.Vector3(),tint=new T.Color()
 const batch=key=>{
  if(!batches.has(key))batches.set(key,{pos:[],nor:[],uv:[],col:[],index:[]})
  return batches.get(key)
 }
 const size=sheet.image.width
 // y is the middle of a stretched module and the foot of a prop.
 function place(name,x,y,z,rot,{w,h,tone=0x4a4d52,kind='stone',frame=0x2b2e33,index=2,seed=0}={}){
  const [w0,h0]=drawn[name]||[0,0],dx=w?(w-w0)/2:0,dy=h?(h-h0)/2:0,c=Math.cos(rot),s=Math.sin(rot)
  model.scene.getObjectByName(name).traverse(o=>{
   if(!o.isMesh)return
   const part=o.material.name,{position,normal,uv}=o.geometry.attributes
   const b=batch(part==='glass'||part==='wall'?part==='wall'?kind:part:'solid'),first=b.pos.length/3
   if(part==='wall'||part==='frame')tint.set(part==='wall'?tone:frame);else tint.copy(o.material.color)
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i)
    if(w&&Math.abs(p.x)>w0/4)p.x+=Math.sign(p.x)*dx
    if(h&&Math.abs(p.y)>h0/4)p.y+=Math.sign(p.y)*dy
    if(part==='glass'){
     const pane=Math.floor(uv.getX(i)),list=panes[index],[l,r,t,f]=list[pane?pane:index<2&&name==='shopfront'?0:seed%Math.min(6,list.length)]
     b.uv.push((l+(uv.getX(i)-pane)*(r-l))/size,1-(t+uv.getY(i)*(f-t))/size)
    }else if(part==='wall'){
     const along=Math.abs(n.x)>.5?p.z:p.x+x*c-z*s
     b.uv.push(along/walls[kind][1],(Math.abs(n.y)>.5?p.z:p.y+y)/walls[kind][1])
    }
    b.pos.push(x+p.x*c+p.z*s,y+p.y,z-p.x*s+p.z*c)
    n.applyAxisAngle(up,rot);b.nor.push(n.x,n.y,n.z);b.col.push(tint.r,tint.g,tint.b)
   }
   for(const i of o.geometry.index.array)b.index.push(first+i)
  })
 }
 // A row of bays filling a w by h panel, like the photo strips it replaces.
 function bays(x,y,z,w,h,rot,index,copies=1,options){
  const wide=index<2?w/copies>=4.5:w>=1.9
  const name=index===3?'punched':!wide?'slim':index<2?'shopfront':'curtain'
  const count=Math.max(1,Math.round(w/{punched:2.7,slim:1.35,shopfront:6.4,curtain:2.8}[name]))
  for(let i=0;i<count;i++){
   const a=((i+.5)/count-.5)*w
   place(name,x+a*Math.cos(rot),y,z-a*Math.sin(rot),rot,{w:w/count,h,index,seed:Math.abs(Math.round(x*3+z*5+y*7))+i*5,...options})
   if(name==='curtain'&&(Math.abs(Math.round(x*7+z*3+y*11))+i*i*3+i)%7<1)place('blind',x+a*Math.cos(rot),y,z-a*Math.sin(rot),rot,{w:w/count,h})
  }
 }
 // Textured box measured in metres, so every wall keeps the same grain.
 function skin(kind,x,y,z,w,h,d,color,rot=0){
  const b=batch(kind),m=walls[kind][1],c=Math.cos(rot),s=Math.sin(rot)
  tint.set(color)
  for(const [nx,ny,nz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]){
   const first=b.pos.length/3
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const a=nx?nx*w/2:nz?i*nz*w/2:i*w/2,e=ny?h/2:j*h/2,f=nx?-i*nx*d/2:nz?nz*d/2:-j*d/2
    b.pos.push(x+a*c+f*s,y+e,z-a*s+f*c)
    b.nor.push(nx*c+nz*s,ny,-nx*s+nz*c)
    b.uv.push((nx?f:a)*(nx?-nx:nz||1)/m,(ny?-f:y+e)/m);b.col.push(tint.r,tint.g,tint.b)
   }
   b.index.push(first,first+1,first+2,first,first+2,first+3)
  }
 }
 // Back of house along the foot of a blank wall, repeated every twelve metres.
 function service(x,z,rot,w,height){
  const put=(name,s,y,o)=>place(name,x+s*Math.cos(rot),y,z-s*Math.sin(rot),rot,o)
  for(let i=0,n=Math.max(1,Math.floor(w/12));i<n;i++){
   const s=((i+.5)/n-.5)*w
   put('door',s-4,0,{frame:i%2?0x5b6f78:0x7b4a3a});put('louver',s-2.1,2.3);put('ac',s-2.1,.1)
   if(i%2)put('louver',s+1.6,.5);else put('shutter',s+1.2,0)
   put('meter',s+4.2,0)
  }
  for(const s of [-1,1])for(let y=0;y+3<=height;y+=3)put('pipe',s*(w/2-.35),y)
 }
 // Coated roof inside a parapet on all four sides, with the building's plant.
 function roof(x,y,z,w,d,rot,color,wall,kind='stucco'){
  const c=Math.cos(rot),s=Math.sin(rot),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c]
  skin('stucco',x,y+.02,z,w-.3,.04,d-.3,color,rot)
  for(const [a,b,l,t] of [[0,d/2-.14,w,.28],[0,.14-d/2,w,.28],[w/2-.14,0,.28,d],[.14-w/2,0,.28,d]]){
   const [u,v]=at(a,b);skin(kind,u,y+.45,v,l,.9,t,wall,rot)
  }
  const [u,v]=at(w*.3,-d*.12);place('cistern',u,y,v,rot)
 }
 function finish(group){
  for(const [key,b] of batches){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.nor,3))
   if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   if(key!=='glass')g.setAttribute('color',new T.Float32BufferAttribute(b.col,3))
   g.setIndex(b.index)
   const mat=key==='glass'?glass:key==='solid'?new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.25}):wallMaterial(walls[key])
   const o=new T.Mesh(g,mat);o.name='facade-'+key
   o.receiveShadow=true;o.castShadow=key!=='glass'&&key!=='solid';group.add(o)
  }
 }
 return {place,bays,skin,service,roof,finish}
}
