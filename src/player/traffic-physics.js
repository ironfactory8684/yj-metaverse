// Oriented footprints in metres. Vertical clearance keeps overpasses independent.
export function body({x,y=0,z},angle,length=4.88,width=2.16){
 return {x,y,z,c:Math.cos(angle),s:Math.sin(angle),l:length/2,w:width/2}
}
function radius(a,x,z){
 return a.l*Math.abs(x*a.c+z*a.s)+a.w*Math.abs(x*a.s-z*a.c)
}
// Separating axis test and minimum translation normal pointing out of b.
export function contact(a,b){
 const dx=a.x-b.x,dz=a.z-b.z
 if(Math.abs(a.y-b.y)>1.65||dx*dx+dz*dz>(a.l+a.w+b.l+b.w)**2)return
 let depth=Infinity,nx,nz
 for(const axis of [a,b]){
  for(let i=0;i<2;i++){
   const x=i?-axis.s:axis.c,z=i?axis.c:axis.s
   const projection=x*dx+z*dz
   const overlap=radius(a,x,z)+radius(b,x,z)-Math.abs(projection)
   if(overlap<=0)return
   if(overlap<depth){
    depth=overlap
    nx=projection<0?-x:x;nz=projection<0?-z:z
   }
  }
 }
 return {depth,nx,nz}
}
export function blocks(before,after,others){
 for(const obstacle of others){
  const hit=contact(after,obstacle)
  if(hit&&hit.depth>=(contact(before,obstacle)?.depth??0))return true
 }
 return false
}
// Brake for the nearest obstacle in this lane, using v² = 2as.
export function safeSpeed(a,others,limit){
 for(const b of others){
  const x=b.x-a.x,z=b.z-a.z,d=x*a.c+z*a.s
  if(d<0||d>42||Math.abs(a.y-b.y)>1.65)continue
  if(Math.abs(x*a.s-z*a.c)>=a.w+radius(b,-a.s,a.c))continue
  const gap=d-a.l-radius(b,a.c,a.s)-1.25
  limit=Math.min(limit,Math.sqrt(10*Math.max(0,gap)))
 }
 return limit
}

// Correct penetrations introduced by network snapshots or a moving obstacle.
// The candidate retains its heading. Resolve the smallest overlap on each pass.
export function separate(a,others){
 const p={...a}
 for(let iteration=0;iteration<5;iteration++){
  let changed=false
  for(const b of others){
   const hit=contact(p,b)
   if(!hit)continue
   p.x+=hit.nx*(hit.depth+.015)
   p.z+=hit.nz*(hit.depth+.015)
   changed=true
  }
  if(!changed)break
 }
 return p
}
