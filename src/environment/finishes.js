import * as T from 'three'

// Linear, tileable data maps. Derive both gloss loss and slope from the same pits.
const tiles=new Map()
function tile(kind){
 if(tiles.has(kind))return tiles.get(kind)
 const n=256,height=new Float32Array(n*n),wear=new Float32Array(n*n)
 let seed=173
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const at=(x,y)=>(x&255)+n*(y&255)
 const stone=kind==='stone',rubber=kind==='rubber'
 for(let i=0;i<height.length;i++)height[i]=(random()-.5)*(stone?.65:.16)
 for(let j=0;j<(stone?1200:rubber?300:65);j++){
  const x=random()*n,y=random()*n,a=random()*Math.PI
  const len=stone||rubber?1+random()*3:6+random()*46
  const depth=.25+.75*random()
  for(let k=0;k<len;k++){
   const i=at(Math.floor(x+k*Math.cos(a)),Math.floor(y+k*Math.sin(a)))
   wear[i]=Math.max(wear[i],depth*Math.sin(Math.PI*(k+.5)/Math.ceil(len)))
  }
 }
 for(let i=0;i<height.length;i++)height[i]-=wear[i]*.8
 const normals=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=at(x,y),dx=height[at(x-1,y)]-height[at(x+1,y)],dy=height[at(x,y-1)]-height[at(x,y+1)]
  const scale=127/Math.hypot(dx,dy,1)
  normals.set([128+dx*scale,128+dy*scale,128+scale,255],4*i)
  rough[4*i+1]=Math.min(255,(stone||rubber?215:135)+random()*32+wear[i]*115)
 }
 function map(bytes){
  const t=new T.DataTexture(bytes,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.needsUpdate=true
  return t
 }
 const maps={normalMap:map(normals),roughnessMap:map(rough)}
 tiles.set(kind,maps)
 return maps
}

export function finish(kind,strength){
 return {...tile(kind),normalScale:new T.Vector2(strength,strength)}
}
