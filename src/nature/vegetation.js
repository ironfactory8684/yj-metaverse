import * as T from '../../node_modules/three/build/three.module.js'
import {createForest} from './forest.js'
import {createTrees} from './trees.js'
import {createUnderstory} from './understory.js'
import {terrainHeight} from '../terrain/elevation.js'

// The landscape owns each stand. Geometry, materials and textures are
// shared for the lifetime of the scene, only instance buffers are transient.
export function vegetation(data,net,cell,size){
 const wind={value:0}
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 // One world-space gust passes through nearby crowns and ground cover.
 // The uniform follows simulation time, so pausing stops vegetation too.
 function breeze(material,amount){
  material.onBeforeCompile=shader=>{
   shader.uniforms.breezeTime=wind
   shader.vertexShader='uniform float breezeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec2 root=instanceMatrix[3].xz;
    float phase=dot(root,vec2(.073,.11));
    float wave=sin(phase+breezeTime*1.6)+.36*sin(phase*3.1+breezeTime*3.7);
    float tip=max(position.y,0.);
    transformed.x+=wave*tip*tip*${amount};
   `)
  }
  material.customProgramCacheKey=()=>String(amount)
 }
 const forest=createForest(data,net),trees=createTrees(breeze),understory=createUnderstory(breeze)
 for(const list of [data.mountainTrees,data.cityTrees])for(const p of list??[]){
  const t=cell(p.x,p.z)
  t.planted??=[]
  t.planted.push(p)
 }
 function attach(tile,street){
  const points=tile.relief?forest(tile.i,tile.j):[]
  if(tile.planted)points.push(...tile.planted)
  for(const [x,z] of street){
   const n=Math.sin(x*.83+z*.27)*43758.54
   points.push({x,y:terrainHeight(x,z),z,h:6.7+1.3*Math.sin(x),kind:'street',seed:n-Math.floor(n)})
  }
  if(!points.length)return
  const group=new T.Group()
  group.name='vegetation'
  tile.group.add(group)
  tile.stand={points,group}
 }
 function clear(stand){
  for(const m of stand.children)m.dispose()
  stand.clear()
 }
 function detach(tile){
  if(!tile.stand)return
  clear(tile.stand.group)
  tile.group.remove(tile.stand.group)
  tile.stand=null
 }
 let lastX=Infinity,lastZ=Infinity
 function update(active,x,z,changed,time){
  wind.value=reduced?.matches?0:time
  if(!changed&&(x-lastX)**2+(z-lastZ)**2<24**2)return
  lastX=x;lastZ=z
  for(const tile of active){
   const s=tile.stand
   if(!s)continue
   const d=Math.hypot(x-(tile.i+.5)*size,z-(tile.j+.5)*size)
   const band=d>1160?3:d>630?2:1
   if(band>1&&s.band===band)continue
   s.band=band
   clear(s.group)
   if(band===3)continue
   const groups=[[],[],[]]
   for(const p of s.points){
    const r=(p.x-x)**2+(p.z-z)**2
    if(band===2&&p.seed>.74&&p.kind!=='street')continue
    groups[r<95**2?0:r<320**2?1:2].push(p)
   }
   for(let lod=0;lod<3;lod++)if(groups[lod].length)trees(s.group,groups[lod],lod)
   understory(s.group,groups[0].filter(p=>!p.mountain))
  }
 }
 return {attach,detach,update}
}
