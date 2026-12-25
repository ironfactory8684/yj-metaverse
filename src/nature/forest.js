import {bounds,fillGrid,terrainHeight} from '../terrain/elevation.js'
import {relief} from '../regions/south.js'

const {minX,maxX,minZ,maxZ,step}=bounds
const cols=(maxX-minX)/step+1,rows=(maxZ-minZ)/step+1
const spacing=step/2,stride=(cols-1)*2+1

// Mark ten-metre cells that could contain the edge of a road, path or shore.
// The extra half-diagonal protects trunks even at the far corner of a cell.
function corridors(data,net){
 const mask=new Uint8Array(stride*(2*rows-1))
 function clear(x,z,u,v,pad){
  const r=pad+spacing*Math.SQRT1_2,dx=u-x,dz=v-z
  const distance2=dx*dx+dz*dz||1
  const left=Math.max(0,Math.ceil((Math.min(x,u)-r-minX)/spacing))
  const right=Math.min(stride-1,Math.floor((Math.max(x,u)+r-minX)/spacing))
  const top=Math.max(0,Math.ceil((Math.min(z,v)-r-minZ)/spacing))
  const bottom=Math.min(2*rows-2,Math.floor((Math.max(z,v)+r-minZ)/spacing))
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const k=j*stride+i
   if(mask[k])continue
   const a=i*spacing+minX-x,b=j*spacing+minZ-z
   const t=Math.max(0,Math.min(1,(dx*a+dz*b)/distance2))
   if((a-dx*t)**2+(b-dz*t)**2<=r*r)mask[k]=1
  }
 }
 function path(points,pad,closed=false){
  for(let k=closed?0:1;k<points.length;k++){
   const [x,z]=points[k]
   const [u,v]=points[k===0?points.length-1:k-1]
   clear(x,z,u,v,pad)
  }
 }
 for(const {a,b,width} of net.edges)clear(a.x,a.z,b.x,b.z,width/2+7)
 for(const p of data.runways)path(p,100)
 for(const p of data.trails||[])path(p,5)
 for(const [p,w] of data.crossings||[])path(p,w/2+6)
 for(const p of [...data.land,...data.water,...(data.beaches||[])])path(p,8,true)
 for(const [,ring] of data.buildings){
  let x=Infinity,z=Infinity,u=-Infinity,v=-Infinity
  for(const [a,b] of ring){
   x=Math.min(x,a);z=Math.min(z,b);u=Math.max(u,a);v=Math.max(v,b)
  }
  const left=Math.max(0,Math.floor((x-minX-6)/spacing)),right=Math.min(stride-1,Math.ceil((u-minX+6)/spacing))
  if(left>right)continue
  const top=Math.max(0,Math.floor((z-minZ-6)/spacing)),bottom=Math.min(2*rows-2,Math.ceil((v-minZ+6)/spacing))
  for(let j=top;j<=bottom;j++)mask.fill(1,j*stride+left,j*stride+right+1)
 }
 return mask
}

export function createForest(data,net){
 const blocked=corridors(data,net),green=new Uint8Array(cols*rows)
 for(const ring of data.green)fillGrid(green,ring,1)
 return function forest(i,j){
  // Seed only from tile coordinates so a return trip and other clients agree.
  let state=(Math.imul(i,73856093)^Math.imul(j,19349663)^0x6e624eb7)>>>0
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const trees=[]
  for(let b=0;b<35;b++)for(let a=0;a<35;a++){
   const x=i*420+12*a+1.5+9*random(),z=j*420+12*b+1.5+9*random()
   // Consume a fixed sequence even on cleared sites. A new building then
   // changes its own clearing without reshuffling the rest of the hillside.
   const chance=random(),species=random(),size=random(),seed=random()
   if(x<minX||x>maxX||z<minZ||z>maxZ)continue
   const u=(x-minX)/step,v=(z-minZ)/step
   if(blocked[Math.round(v*2)*stride+Math.round(u*2)])continue
   const ground=terrainHeight(x,z)
   // The DEM is flattened at custom scenery, runways and coastal facilities.
   if(ground<1.5)continue
   // A sloped triangle can still overlap an airfield boundary. Keep the
   // entire 20 m cell clear wherever one corner meets a level platform.
   const left=minX+Math.floor(u)*step,top=minZ+Math.floor(v)*step
   if(!terrainHeight(left,top)||!terrainHeight(left+step,top)||
      !terrainHeight(left,top+step)||!terrainHeight(left+step,top+step))continue
   const mapped=green[Math.round(v)*cols+Math.round(u)]
   const grove=Math.sin(x*.043+Math.sin(z*.023))*Math.cos(z*.057)+Math.sin((x+z)*.018)
   const density=mapped?.78:Math.min(.72,.08+ground*.021)
   if(chance>density+.17*grove)continue
   const y=Math.max(ground,relief(x,z))
   const pine=species<.38+.18*grove+(x< -9000?.19:0)
   const h=(pine?8:6.5)+size*6+grove*.65
   trees.push({x,y,z,h,kind:pine?'pine':'broadleaf',seed})
  }
  return trees
 }
}
