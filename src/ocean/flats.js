// Use the same triangles as foreshore(), including its taper and ripples.
// Each vertex carries a landward point on its own beach cross section.
const grids=new Map()
const cell=(x,z)=>Math.floor(x/20)*4096+Math.floor(z/20)
export function registerFlats(pos,idx,n,site){
 const grid=new Map()
 grids.set(site,grid)
 const vertices=[]
 for(let i=0;i<pos.length/3;i++){
  const row=3*(i-i%n),edge=row+3*(n-3),back=row+3*(n-1)
  vertices.push({x:pos[3*i],y:pos[3*i+1],z:pos[3*i+2],
   landX:pos[edge]*.9+pos[back]*.1,landZ:pos[edge+2]*.9+pos[back+2]*.1})
 }
 for(let i=0;i<idx.length;i+=3){
  const a=vertices[idx[i]],b=vertices[idx[i+1]],c=vertices[idx[i+2]]
  // Stop before the back of the beach, where huts and other obstacles stand.
  if(Math.max(idx[i]%n,idx[i+1]%n,idx[i+2]%n)===n-1)continue
  const dx=b.x-a.x,dz=b.z-a.z,ux=c.x-a.x,uz=c.z-a.z
  const det=dx*uz-ux*dz
  if(Math.abs(det)<1e-8)continue
  const tri={a,b,c,dx,dz,ux,uz,det}
  for(let x=Math.floor(Math.min(a.x,b.x,c.x)/20);x<=Math.max(a.x,b.x,c.x)/20;x++){
   for(let z=Math.floor(Math.min(a.z,b.z,c.z)/20);z<=Math.max(a.z,b.z,c.z)/20;z++){
    const id=x*4096+z
    if(!grid.has(id))grid.set(id,[])
    grid.get(id).push(tri)
   }
  }
 }
}
export function flatAt(x,z){
 if(x> -7100||x< -8500)return
 const site=z>=11419&&z<=11759?'hana':z>=6230&&z<=6830?'masian':null
 if(!site)return
 const list=grids.get(site)?.get(cell(x,z))
 if(!list)return
 let top
 for(const {a,b,c,dx,dz,ux,uz,det} of list){
  const u=((x-a.x)*uz-(z-a.z)*ux)/det,v=((z-a.z)*dx-(x-a.x)*dz)/det,w=1-u-v
  if(Math.min(u,v,w)<-1e-6)continue
  const height=w*a.y+u*b.y+v*c.y
  if(!top||height>top.height)top={height,x:w*a.landX+u*b.landX+v*c.landX,z:w*a.landZ+u*b.landZ+v*c.landZ}
 }
 return top
}
