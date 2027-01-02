import {local as stationCoordinates} from '../transport/station-levels.js'
import {tollRoad} from '../transport/toll-plaza.js'
import {scan} from '../landmarks/history-materials.js'
import {roadWetness,cityNight,streetLights} from '../environment/city-lights.js'
import {architecture,housingBlock} from './architecture.js'
import {districtAt,verifiedName,nameFaces} from './commerce.js'
import {tenanted,modelled} from '../regions/unseo-layout.js'
import {vegetation} from '../nature/vegetation.js'
import {bounds,terrainHeight,fillGrid} from '../terrain/elevation.js'
import {parkStreet} from '../regions/park-streets.js'
import {parkFrontages} from './park-frontages.js'
import {avenue,replaces} from '../regions/district.js'
import {trackName} from '../landmarks/bmw-layout.js'
import {harborRoad} from '../regions/harbor.js'
import * as T from '../../node_modules/three/build/three.module.js'
const palette=new Map()
function rgb(c){
 if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
 return palette.get(c)
}
import {walls,front,storefront,signs,names,asphalt,highlights} from './streets.js'
const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// The facade atlas has cool glass and neutral or warm masonry.
for(const wall of walls)wall.onBeforeCompile=shader=>{
 shader.uniforms.cityNight=cityNight
 shader.fragmentShader='uniform float cityNight;\n'+shader.fragmentShader
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  float glassMask=smoothstep(.004,.05,diffuseColor.b-diffuseColor.r);
 `).replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  roughnessFactor=mix(roughnessFactor,.19,glassMask);
 `).replace('#include <normal_fragment_maps>',`
  vec3 smoothPane=normal;
  #include <normal_fragment_maps>
  normal=normalize(mix(normal,smoothPane,glassMask));
 `).replace('#include <opaque_fragment>',`
  vec3 sight=normalize(vViewPosition);
  float altitude=cameraPosition.y-inverseTransformDirection(sight,viewMatrix).y*length(vViewPosition);
  outgoingLight*=mix(.67,1.,smoothstep(0.,3.5,altitude));
  // Four bays and four floors per atlas repeat. Keep occupancy stable
  // across camera moves and tile reloads, and retain dark mullions.
  if(cityNight>.001){
   vec2 bay=vMapUv*4.;
   vec2 edge=abs(fract(bay)-.5);
   vec2 aperture=1.-smoothstep(vec2(.30,.26),vec2(.42,.40),edge);
   float seed=dot(floor(bay),vec2(31.23,8.73))+dot(floor(vColor.rgb*100.+.5),vec3(.27,.63,.89));
   float room=fract(sin(seed)*714.13);
   float glaze=aperture.x*aperture.y*smoothstep(.007,.068,diffuseColor.g);
   vec3 tint=mix(vec3(1.,.54,.19),vec3(.58,.78,1.),smoothstep(.77,.91,room));
   outgoingLight*=1.-cityNight*.74*glassMask;
   outgoingLight+=cityNight*glaze*tint*step(.52,room)*(.26+.46*fract(room*17.));
  }
  #include <opaque_fragment>
 `)
}
function streetSurface(){
 const road=asphalt(),harbor=road.onBeforeCompile
 road.normalMap=scan('asphalt_02_normal')
 road.normalScale.set(.32,.32)
 road.onBeforeCompile=shader=>{
  shader.uniforms.wetRoad=roadWetness
  harbor(shader)
  shader.vertexShader='attribute vec2 roadSection; varying vec2 crossRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n crossRoad=roadSection;')
  shader.fragmentShader='uniform float wetRoad; varying vec2 crossRoad;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float offset=abs(crossRoad.x);
   float shoulder=1.-smoothstep(.0,.72,crossRoad.y-offset);
   float track=1.-smoothstep(.12,.49,abs(abs(mod(offset,3.35)-1.675)-.83));
   float wear=track*(1.-shoulder);
   float patchTone=texture2D(map,vMapUv*.173+vec2(.12,.57)).r;
   diffuseColor.rgb*=vec3(1.08,1.04,1.)*(1.+1.45*(patchTone-.074)-.14*wear);
   diffuseColor.rgb+=vec3(.025,.021,.016)*shoulder;
   roughnessFactor=clamp(.9-.18*wear+patchTone-.074,.56,1.);
   float film=wetRoad*(1.-.45*shoulder);
   diffuseColor.rgb*=1.-.38*film;
   roughnessFactor=mix(roughnessFactor,clamp(.24+1.6*(patchTone-.074)-.08*wear,.12,.45),film);
  `)
 }
 return road
}
// Split convex strips on the same grid lines and diagonals used by terrainHeight.
// This keeps even narrow lane paint on the asphalt at a change in grade.
function drape(poly,emit,axis=0){
 if(axis===3){
  for(const p of poly)p[1]+=terrainHeight(p[0],p[2])
  for(let i=2;i<poly.length;i++)emit(poly[0],poly[i-1],poly[i])
  return
 }
 const value=p=>axis===0?p[0]:axis===1?p[2]:p[0]+p[2]
 let lo=Infinity,hi=-Infinity
 for(const p of poly){lo=Math.min(lo,value(p));hi=Math.max(hi,value(p))}
 const cut=(Math.floor((lo+1e-6)/bounds.step)+1)*bounds.step
 if(cut>=hi-1e-6)return drape(poly,emit,axis+1)
 const left=[],right=[]
 let prev=poly[poly.length-1],a=value(prev)-cut
 for(const p of poly){
  const b=value(p)-cut
  if(a*b<0){
   const point=p.map((v,i)=>prev[i]+(v-prev[i])*a/(a-b))
   left.push(point);right.push(point.slice())
  }
  if(b<=0)left.push(p)
  if(b>=0)right.push(b===0?p.slice():p)
  prev=p;a=b
 }
 drape(left,emit,axis+1)
 drape(right,emit,axis)
}
class Batch{
 constructor(graded=false){this.points=[];this.colors=[];this.uv=[];this.graded=graded;this.base=0}
 tri(a,b,c,color){
  for(const p of [a,b,c]){
   this.points.push(p[0],p[1]+this.base,p[2]);this.colors.push(...rgb(color))
   if(p.length>3)this.uv.push(p[3],p[4])
  }
 }
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color)}
 polygon(path,y,col){
  const v=path.map(([x,z])=>new T.Vector2(x,z))
  const triangles=T.ShapeUtils.triangulateShape(v,[])
  const p=v.map(t=>[t.x,y,t.y])
  for(const [a,b,c] of triangles)this.tri(p[c],p[b],p[a],col)
 }
 strip(a,b,width,y,color,off=0,extend=0){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  if(!len)return
  const x=dx/len,z=dz/len
  const pt=(u,w)=>{
   const p=[a[0]+u*x-(off+w)*z,y,a[1]+u*z+(off+w)*x]
   if(this.section)p.push(w,width/2)
   return p
  }
  const steps=this.graded?Math.ceil((len+2*extend)/10):1
  for(let i=0;i<steps;i++){
   const l=(len+2*extend)*i/steps-extend,r=(len+2*extend)*(i+1)/steps-extend
   const q=[pt(l,-width/2),pt(l,width/2),pt(r,width/2),pt(r,-width/2)]
   if(this.graded)drape(q,(a,b,c)=>this.tri(a,b,c,color))
   else this.quad(...q,color)
  }
 }
 build(parent,material=matte){
  if(!this.points.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
  if(this.section){
   geo.setAttribute('roadSection',new T.Float32BufferAttribute(this.uv,2))
   const uv=new Float32Array(this.points.length/3*2)
   for(let i=0,j=0;i<this.points.length;i+=3){uv[j++]=this.points[i]/9;uv[j++]=this.points[i+2]/9}
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  }else if(this.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  mesh.receiveShadow=true;mesh.castShadow=walls.includes(material)
  parent.add(mesh);return mesh
 }
}
// Keep original polygons for collision, replacing only their meshes.
const publicFootprints=new Set(['6068.7,-1014.4','2793.6,-466.4','2824.3,-445.1','2751.5,-428.9','2977.4,-387.3'])
const size=420
// Retain the detailed coastal polygons at sea level. Only raised grid cells
// need an indexed relief mesh. Sample OSM land cover at shared grid nodes.
function reliefTiles(data,cell){
 const {minX,minZ,maxX,maxZ,step}=bounds
 const cols=(maxX-minX)/step+1,rows=(maxZ-minZ)/step+1
 const cover=new Uint8Array(cols*rows)
 const palette=[0xa6a183,0x63805a,0xe2c59c,0x43839a]
 for(const p of data.green)fillGrid(cover,p,1)
 for(const p of data.beaches||[])fillGrid(cover,p,2)
 for(const p of data.water)fillGrid(cover,p,3)
 for(let z=minZ;z<=maxZ;z+=step)for(let x=minX;x<=maxX;x+=step){
  if(terrainHeight(x,z)<=0)continue
  cell(x,z).relief=true
  if(x%size===0)cell(x-step,z).relief=true
  if(z%size===0)cell(x,z-step).relief=true
  if(x%size===0&&z%size===0)cell(x-step,z-step).relief=true
 }
 return (tile,material)=>{
  const n=size/step+1,positions=[],colors=[],indices=[]
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=tile.i*size+i*step,z=tile.j*size+j*step
   const kind=x<minX||x>maxX||z<minZ||z>maxZ?0:cover[(z-minZ)/step*cols+(x-minX)/step]
   const height=terrainHeight(x,z)
   positions.push(x,height-.32,z)
   // Blend ochre roadside soil into a darker, cooler forest floor.
   const c=rgb(palette[kind]),forest=rgb(0x53643b)
   const coverWeight=kind>1?0:Math.min(.8,height*.024)*(1+.16*Math.sin(x*.053+z*.032))
   for(let k=0;k<3;k++)colors.push(c[k]+(forest[k]-c[k])*coverWeight)
   if(i&&j){
    const k=j*n+i
    const raised=q=>positions[q*3+1]>-.32
    if(raised(k-n-1)||raised(k-1)||raised(k-n))indices.push(k-n-1,k-1,k-n)
    if(raised(k)||raised(k-1)||raised(k-n))indices.push(k-n,k-1,k)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,material)
  m.receiveShadow=true;tile.group.add(m)
 }
}
function pave(e,ground,paving){
 const {a,b}=e
 const width=harborRoad(e)?(Math.min(a.x,b.x)>7180?12.3:15.6):e.width
 ground.strip([a.x,a.z],[b.x,b.z],width+(harborRoad(e)?11:5),-.055,0x96958f,0,1)
 paving.strip([a.x,a.z],[b.x,b.z],width,0,0x383d46,0,Math.min(2,width/5))
}
export function scenery(scene,data,net,quality){
 const cells=new Map(),ground=new Batch(),paving=new Batch(),boards=new Batch()
 paving.section=true
 highlights(scene,ground)
 function cell(x,z){
  const i=Math.floor(x/size),j=Math.floor(z/size),key=i+','+j
  if(!cells.has(key))cells.set(key,{i,j,roads:[],blocks:[],trees:[],group:null})
  return cells.get(key)
 }
 for(const p of data.land)ground.polygon(p,-.32,0xa6a183)
 for(const p of data.green)ground.polygon(p,-.26,0x63805a)
 for(const p of data.beaches||[])ground.polygon(p,-.18,0xe2c59c)
 for(const p of data.water)ground.polygon(p,-.21,0x43839a)
 for(const p of data.runways)for(let i=1;i<p.length;i++)ground.strip(p[i-1],p[i],60,-.12,0x545967)
 const drawRelief=reliefTiles(data,cell)
 for(const e of net.edges){
  const {a,b}=e
  if(a.level||b.level||e.name===trackName)continue
  const tile=cell((a.x+b.x)/2,(a.z+b.z)/2)
  tile.roads.push(e)
  if(!tile.relief&&!cell(a.x,a.z).relief&&!cell(b.x,b.z).relief)pave(e,ground,paving)
  else (tile.graded??=new Set()).add(e)
 }
 const base=ground.build(scene)
 base.material=matte.clone()
 base.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=position;')
  shader.fragmentShader='varying vec3 site;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(site.y<-.04){
    if(site.x>7100.&&site.x<7325.&&site.z< -167.&&site.z> -306.&&site.y<-.24)diffuseColor.rgb=vec3(.39,.38,.37);
    vec2 p=site.xz;
    float grit=fract(sin(dot(floor(p*14.),vec2(5.777,3.813)))*7453.);
    vec2 block=p*vec2(2.,4.);
    vec2 footprint=max(fwidth(block),vec2(.001));
    if(site.y<-.25){
     vec2 q=p*.11;
     q+=vec2(sin(q.y*1.71+q.x),cos(q.x*1.43-q.y));
     float grassTone=.56*sin(q.x+q.y)*cos(q.y*1.37)+.31*sin(q.x*3.27+q.y*1.71)+.13*cos(q.y*7.3-q.x);
     if(p.y< -3310.&&p.x>700.&&p.x<2700.) diffuseColor.rgb=vec3(.21,.26,.12);
     diffuseColor.rgb*=.85+grit*.32+.18*grassTone;
     }else if(site.y<-.16&&site.y>-.19)diffuseColor.rgb*=.85+.23*grit+.034*sin(.5*p.y+sin(.3*p.x));
    else if(abs(site.y+.055)<.001){
     block.x+=.5*mod(floor(block.y),2.);
     vec2 edge=abs(fract(block+.5)-.5);
     vec2 joint=1.-smoothstep(vec2(.0),vec2(.018,.036)+footprint*.55,edge);
     float detail=1.-smoothstep(.18,.85,max(footprint.x,footprint.y));
     float tone=fract(sin(dot(floor(block),vec2(3.93,7.71)))*5312.);
     diffuseColor.rgb*=.98+detail*(.14*(grit-.5)+.17*(tone-.5)-.36*max(joint.x,joint.y));
    }
   }`)
 }
 const asphaltMaterial=streetSurface()
 paving.build(scene,asphaltMaterial)
 function elevatedSurface(y){
  const mat=matte.clone()
  mat.onBeforeCompile=shader=>{
   base.material.onBeforeCompile(shader)
   shader.vertexShader=shader.vertexShader.replace('site=position;',`site=vec3(position.x,${y},position.z);`)
  }
  mat.customProgramCacheKey=()=>String(y)
  return mat
 }
 const landMaterial=elevatedSurface(-.32),walkMaterial=elevatedSurface(-.055)
 for(const block of data.buildings)if(block[2]!=='port-shops'&&block[2]!=='port-entry'&&block[2]!=='park-block'&&block[2]!=='yongyu'&&block[2]!=='bmw'&&block[2]!=='park981'&&block[2]!=='paradise'&&!publicFootprints.has(block[1][0].join(',')))cell(...block[1][0]).blocks.push(block)
 const nature=vegetation(data,net,cell,size)
 const leaf=new T.MeshLambertMaterial()
 const pole=new T.CylinderGeometry(.075,.14,8,7),arm=new T.BoxGeometry(.23,.17,2.8)
 function populate(tile){
  const group=tile.group=new T.Group(),solid=new Batch(),faces=walls.map(()=>new Batch()),boards=new Batch(),trees=[],lights=[]
  if(tile.relief)drawRelief(tile,landMaterial)
  if(tile.graded){
   const shoulder=new Batch(true),pavement=new Batch(true)
   pavement.section=true
   for(const e of tile.graded)pave(e,shoulder,pavement)
   shoulder.build(group,walkMaterial);pavement.build(group,asphaltMaterial)
  }
  tile.facades=new Map()
  const neighborhood=parkFrontages(group,solid,Batch)
  for(let [h,p] of tile.blocks){
   if(p[0][0]===5631.7&&p[0][1]===-490.8)continue // Yeongjong Haneul Library
   if(p[0][0]===1310.6&&p[0][1]===2286.9)continue // Incheon Bridge Memorial Hall
   const verified=verifiedName(p)
   const name=verified||names[p[0].join(',')]
   if(replaces.has(p[0].join(','))||modelled.has(p[0].join(',')))continue
   if(neighborhood.draw(p,h))continue
   if(name==='운서역'||[7277.9,7168.3].includes(p[0][0])&&p[0][1]<0)continue
   // The multipolygon exterior covers the station approach. Preserve the south wing.
   if(name==='버터플라이 시티')p=[[-697,-241],[-719,-208],[-667,-182],[-646,-214]]
   const seed=Math.floor(Math.abs(p[0][0]+p[0][1]*7))
   const type=h>52?0:name?.includes('골든')?1:h<11?3:seed%3===0?1:2
   const color=housingBlock(p[0],h)?.wall??[0xeee3cf,0xcfcdd3,0xe9e2dc,0xccb8a8,0xc9d7da][Math.abs(Math.floor(p[0][0]))%5]
   // A level roof and a skirt down to the lowest corner avoid floating walls.
   const heights=p.map(([x,z])=>terrainHeight(x,z))
   const foundation=Math.max(...heights),bottom=Math.min(...heights)-foundation-.4
   const titles=name&&nameFaces(p)
   solid.base=boards.base=faces[type].base=foundation
   solid.polygon(p,h,0xa3abb0)
   const [cx,cz]=p[0],district=districtAt(cx,cz),leased=tenanted.has(cx+','+cz)
   // Cache by small blocks so approaching a street does not rebuild a 420 m tile.
   const bx=Math.floor(cx/105),bz=Math.floor(cz/105),key=bx+','+bz
   if(!tile.facades.has(key))tile.facades.set(key,{x:(bx+.5)*105,z:(bz+.5)*105,blocks:[]})
   tile.facades.get(key).blocks.push({p,h,name,foundation,seed,district,leased})
   for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    const w=Math.max(1,Math.round(Math.hypot(u-x,v-z)/3.5)),n=Math.max(1,Math.round(h/3.2))
    faces[type].quad([x,bottom,z,0,(bottom+.4)/12.8],[u,bottom,v,w/4,(bottom+.4)/12.8],[u,h,v,w/4,n/4],[x,h,z,0,n/4],color)
    front(boards,solid,name,x,z,u,v,h,seed+i,titles?.has(i),district,verified,leased)
   }
   solid.base=boards.base=faces[type].base=0
  }
  for(const e of tile.roads){
   solid.graded=tile.graded?.has(e)
   const {a,b,width:w,one,length:l,bridge,angle}=e
   const start=[a.x,a.z],end=[b.x,b.z]
   const pt=(d,r=0)=>[a.x+Math.cos(angle)*d-Math.sin(angle)*r,a.z+Math.sin(angle)*d+Math.cos(angle)*r]
   if(w<6||harborRoad(e)||avenue(e)||tollRoad(e))continue
   if(a.x===5306.8&&a.z===-41.8||a.x===5364.3&&a.z===6.2&&b.x===5497.9)continue
   if([a,b].some(q=>q.x>7100&&q.x<7280&&q.z< -145&&q.z> -275))continue
   const beachLane=e.name==='을왕로'&&a.x< -11000&&a.z>4700&&a.z<4950
   if(!one&&!beachLane)for(const r of [-.145,.145])solid.strip(start,end,.125,.018,0xf6b82a,r)
   const customStreet=beachLane||parkStreet(e)||(a.x< -4080&&a.x> -4210&&a.z< -1015&&a.z> -1140)
   if(!customStreet&&!bridge&&l>24){
    for(const d of [a.links.length>=3?9:null,b.links.length>=3?l-9:null]){
     if(d===null||l<38&&d>10)continue
     for(let r=-w/2+.65;r<w/2-.25;r+=.88)solid.strip(pt(d-1.7,r),pt(d+1.7,r),.47,.028,0xf4f0e8)
     solid.strip(pt(d-2.7,-w/2),pt(d-2.7,w/2),.32,.029,0xf4f0e8)
    }
    if(e.type!=='motorway')for(let d=13;d<l-8;d+=33)lights.push([pt(d,w/2+.72),angle])
   }
   for(const s of [-1,1]){
    const r=s*(w/2-.24)
    solid.strip(start,end,.14,.016,one&&s<0?0xffc444:0xf5f1de,r)
    if(bridge){
     if(e.name==="인천국제공항고속도로"&&a.x>5500&&a.z< -5000&&(s<0||w>10))continue
     const [x,z]=pt(0,r+s*.52),[u,v]=pt(l,r+s*.52)
     const wall=[[x,-2,z],[u,-2,v],[u,.8,v],[x,.8,z]]
     if(solid.graded)drape(wall,(a,b,c)=>solid.tri(a,b,c,0xb3bac1))
     else solid.quad(...wall,0xb3bac1)
     solid.strip(start,end,.32,.81,0xf1ead6,r+s*.52)
    }else if(!customStreet&&w>=7&&e.type!=='motorway'&&!(a.x< -570&&a.x> -780&&a.z< -180&&a.z> -420)){
     for(let d=9;d<l-6;d+=22){
      const q=pt(d,s*(w/2+2.6))
      if(Math.hypot(q[0]-5355,q[1]-191)<260)continue
      if(q[0]>7070&&q[0]<7310&&q[1]>-430&&q[1]<-140)continue
      if(q[0]>1660&&q[0]<1730&&q[1]<-3790&&q[1]>-3900)continue
      const [u,v]=stationCoordinates(...q)
      if(u>65&&u<146&&v>25&&v<48)continue
      trees.push(q)
     }
    }
   }
   const lanes=Math.max(1,Math.round((w-1)/3.45))
   for(let j=1;j<lanes;j++){
    const off=w*(j/lanes-.5)
    if(!one&&Math.abs(off)<1)continue
    for(let d=1;d<l;d+=9)solid.strip(pt(d),pt(Math.min(l,d+4)),.14,.014,0xeeeede,off)
   }
  }
  nature.attach(tile,trees)
  streetLights(group,lights.map(([[x,z],angle])=>[
   x+Math.sin(angle)*2.48,terrainHeight(x,z)+7.79,z-Math.cos(angle)*2.48
  ]),terrainHeight)
  if(lights.length)for(const g of [pole,arm]){
   const m=new T.InstancedMesh(g,leaf,lights.length),o=new T.Object3D()
   lights.forEach(([[x,z],angle],i)=>{
    const r=g===arm?1.33:0
    o.position.set(x+Math.sin(angle)*r,terrainHeight(x,z)+(r?7.9:3.95),z-Math.cos(angle)*r)
    o.rotation.y=-angle;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(0x484c52))
   });m.castShadow=true;group.add(m)
  }
  neighborhood.finish()
  faces.forEach((f,i)=>f.build(group,walls[i]));boards.build(group,signs);solid.build(group);scene.add(group)
 }
 let last='',active=new Set(),lastX=Infinity,lastZ=Infinity
 function updateFacades(x,z,changed){
  if(!changed&&(x-lastX)**2+(z-lastZ)**2<24**2)return
  lastX=x;lastZ=z
  const detailRange=285-40*(quality?.level??0)
  for(const tile of active)for(const block of tile.facades.values()){
   const d=(block.x-x)**2+(block.z-z)**2
   if(block.loaded){
    if(d>(detailRange+70)**2){
     if(block.mesh){
      tile.group.remove(block.mesh)
      block.mesh.geometry.dispose()
      block.mesh=null
     }
     block.loaded=false
    }
   }else if(d<detailRange**2){
    const detail=new Batch()
    for(const {p,h,name,foundation,seed,district,leased} of block.blocks){
     detail.base=foundation
     architecture(detail,p,h,name,seed)
     if(leased)continue
     for(let i=0;i<p.length;i++){
      const [a,b]=p[i],[u,v]=p[(i+1)%p.length]
      storefront(detail,name,a,b,u,v,h,seed+i,district)
     }
    }
    block.mesh=detail.build(tile.group)
    if(block.mesh)block.mesh.name='facade-detail'
    block.loaded=true
   }
  }
 }
 return (x,z,time=0)=>{
  const i=Math.floor(x/size),j=Math.floor(z/size),key=i+','+j
  if(last===key){
   updateFacades(x,z,false)
   return nature.update(active,x,z,false,time)
  }
  last=key
  const next=new Set()
  for(let a=i-3;a<=i+3;a++)for(let b=j-3;b<=j+3;b++){
   const t=cells.get(a+','+b);if(!t)continue
   if(!t.group)populate(t)
   next.add(t)
  }
  for(const t of active)if(!next.has(t)){
   nature.detach(t)
   scene.remove(t.group)
   for(const m of t.group.children)if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()
   t.facades=null
   t.group=null
  }
  active=next
  updateFacades(x,z,true)
  nature.update(active,x,z,true,time)
 }
}

// Place local road-name boards on approaches to larger junctions.
export function roadSigns(scene){
 const signs=new Map()
 function make(text){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144
  const c=canvas.getContext('2d')
  c.fillStyle='#16527c';c.fillRect(0,0,768,144)
  c.strokeStyle='white';c.lineWidth=4;c.strokeRect(6,6,756,132)
  c.font='bold 72px sans-serif';c.textAlign='center';c.fillStyle='white'
  c.fillText(text,384,99,710)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const group=new T.Group()
  const board=new T.Mesh(new T.PlaneGeometry(5.6,1.05),new T.MeshBasicMaterial({map}))
  board.position.y=5.5;group.add(board)
  const steel=new T.MeshStandardMaterial({color:0x79838b})
  const post=new T.Mesh(new T.CylinderGeometry(.085,.105,6,8),steel)
  post.position.set(2.7,3,-.14);group.add(post)
  scene.add(group)
  return group
 }
 let last=null
 return e=>{
  if(e===last)return
  last=e
  const keep=new Set()
  let d=0
  for(let i=0;i<40&&d<220;i++){
   d+=e.length
   const crossing=e.b.links.find(q=>q.name&&q.name!==e.name&&q.width>=7)
   if(crossing&&e.width>7&&!e.bridge){
    const g=signs.get(e)||make(crossing.name)
    signs.set(e,g);keep.add(e)
    const x=Math.cos(e.angle),z=Math.sin(e.angle),r=e.width/2-1.5
    g.position.set(e.b.x-10*x-z*r,0,e.b.z-10*z+x*r)
    g.position.y=terrainHeight(g.position.x,g.position.z)
    g.rotation.y=-e.angle-Math.PI/2
   }
   const next=e.b.links.find(q=>q.name===e.name&&q!==e.reverse&&!q.wrong)
   if(!next)break
   e=next
  }
  for(const [key,g] of signs)if(!keep.has(key)){
   scene.remove(g)
   for(const m of g.children){m.material.map?.dispose();m.material.dispose();m.geometry.dispose()}
   signs.delete(key)
  }
 }
}
