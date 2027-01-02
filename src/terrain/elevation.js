import {rawHeight} from './island-dem.js'

// Local metres, with the same diagonal as the render mesh (SW to NE).
export const bounds={minX:-13000,maxX:7600,minZ:-6800,maxZ:14000,step:20}
const {minX,maxX,minZ,maxZ,step}=bounds
const cols=1+(maxX-minX)/step,rows=1+(maxZ-minZ)/step
let grid
export function terrainHeight(x,z){
 if(!grid||x<=minX||x>=maxX||z<=minZ||z>=maxZ)return 0
 const u=(x-minX)/step,v=(z-minZ)/step,i=Math.floor(u),j=Math.floor(v)
 const a=j*cols+i,b=a+cols,dx=u-i,dz=v-j
 return dx+dz<=1
  ?grid[a]+dx*(grid[a+1]-grid[a])+dz*(grid[b]-grid[a])
  :grid[b+1]+(1-dx)*(grid[b]-grid[b+1])+(1-dz)*(grid[a+1]-grid[b+1])
}

// Scan each polygon only across the rows it intersects.
export function fillGrid(mask,ring,value){
 const cuts=new Map()
 for(let k=0;k<ring.length;k++){
  let [x,z]=ring[k],[u,v]=ring[(k+1)%ring.length]
  if(z>v){[x,u]=[u,x];[z,v]=[v,z]}
  for(let j=Math.max(0,Math.ceil((z-minZ)/step));j<rows&&minZ+j*step<v;j++){
   if(!cuts.has(j))cuts.set(j,[])
   cuts.get(j).push(x+(u-x)*(minZ+j*step-z)/(v-z))
  }
 }
 for(const [j,xs] of cuts){
  xs.sort((a,b)=>a-b)
  for(let k=1;k<xs.length;k+=2){
   const i=Math.max(0,Math.ceil((xs[k-1]-minX)/step)),end=Math.min(cols,Math.ceil((xs[k]-minX)/step))
   if(i<end)mask.fill(value,j*cols+i,j*cols+end)
  }
 }
}

// Existing hand-built platforms, station entrances, parks and Baegun
// have their own vertical datum. Feather the DEM into their boundaries.
function fixed(x,z){
 if(x>=-1600&&x<=-960&&z>=2640&&z<=3520)return true
 if(x>=-40&&x<=3240&&z>=-1540&&z<=840)return true
 if(x>3150&&z> -750&&z<2000||x>850&&z>1200&&z<2800)return true
 if(Math.abs(x+640)<490&&Math.abs(z+270)<460)return true
 if(Math.abs(x-2140)<290&&Math.abs(z+2450)<330)return true
 if(Math.abs(x-1680)<300&&Math.abs(z+3800)<300)return true
 if(Math.abs(x+9833)<430&&Math.abs(z-2879)<460)return true
 if(x>=-11200&&x<=-10900&&z>=4900&&z<=5000)return true
 if(x< -10600&&z>3150&&z<4920||x< -10300&&z>=5200&&z<5700)return true
 if(z>6400&&z<7900&&x> -8050&&x< -6200)return true
 if(z>11000&&z<12300&&x< -7880||z>12700&&x> -5470)return true
 // Public entrances and their paved access streets use local models.
 if(Math.hypot(x-6081,z+1030)<140||Math.hypot(x+8610,z-5120)<170)return true
 if(Math.hypot(x+4168,z+1028)<175)return true
 // Airfield axes are rotated relative to the map.
 const dx=x+5100,dz=z-3500
 return Math.abs(.808*dx+.589*dz)<3100&&Math.abs(-.589*dx+.808*dz)<3450
}
export function initTerrain(data,net){
 const mask=new Uint8Array(cols*rows),road=new Uint8Array(mask.length)
 for(const p of data.land)fillGrid(mask,p,1)
 for(const p of [...data.water,...(data.beaches||[])])fillGrid(mask,p,0)
 function corridor(x,z,u,v,r,value){
  const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/step))
  for(let k=0;k<=n;k++){
   const a=Math.round((x+(u-x)*k/n-minX)/step),b=Math.round((z+(v-z)*k/n-minZ)/step)
   const start=Math.max(0,a-r),end=Math.min(cols,a+r+1)
   if(start>=end)continue
   for(let j=Math.max(0,b-r);j<=Math.min(rows-1,b+r);j++){
    const offset=j*cols
    if(value===2)mask.fill(0,offset+start,offset+end)
    else road.fill(1,offset+start,offset+end)
   }
  }
 }
 for(const {a,b,width,crossing} of net.edges)
  corridor(a.x,a.z,b.x,b.z,Math.ceil(width/(2*step))+1,crossing||a.level||b.level?2:1)
 // Reclaimed flats with ground-level models: clear the area and its rim.
 for(const ring of data.flats||[]){
  fillGrid(mask,ring,0)
  ring.forEach((p,i)=>corridor(...p,...ring[(i+1)%ring.length],1,2))
 }
 for(const path of data.runways)for(let i=1;i<path.length;i++)corridor(...path[i-1],...path[i],5,2)
 const h=new Float32Array(mask.length)
 for(let j=1;j<rows-1;j++)for(let i=1;i<cols-1;i++){
  const k=j*cols+i
  if(!mask[k]||!mask[k-1]||!mask[k+1]||!mask[k-cols]||!mask[k+cols])continue
  const x=minX+i*step,z=minZ+j*step
  // Restore the wooded spur between Eulwang-ro and the inland parking lanes.
  if(z>=4960&&z<=5000&&x>=-11140&&x<=-11080){
   h[k]=Math.max(0,14-((x+11104)/14)**2-((z-4974)/8)**2)
   if(z===5000&&x===-11080)h[k]=0
  }else if(!fixed(x,z))h[k]=Math.max(0,rawHeight(x,z)-4)
 }
 // Cut excessively steep DEM samples around roads. A bound of 8% on
 // each axis gives at most sqrt(2)*8% along any heading in a triangle.
 for(let pass=0;pass<6;pass++){
  let changed=false
  const d=pass%2?-1:1
  for(let k=d>0?cols+1:h.length-cols-2;k>=cols+1&&k<h.length-cols-1;k+=d){
   if(!h[k])continue
   const limit=road[k]?1.6:12
   const y=Math.min(h[k],Math.min(h[k-d],h[k-d*cols])+limit,h[k-d*(cols+1)]+limit*Math.SQRT2)
   if(y<h[k]-.00001){h[k]=y;changed=true}
  }
  if(!changed&&pass>0)break
 }
 grid=h
}
