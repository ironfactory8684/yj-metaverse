import * as T from '../../node_modules/three/build/three.module.js'

export const rise=7
export const floorName=n=>n===0?'B1':n+'F'
export const flights=[0,1,2].flatMap(lower=>[1,-1].map(dir=>{
 const from=dir>0?lower:lower+1
 const dz=(lower===1?-1:1)*dir
 return {from,to:from+dir,dir,dz,x:(lower===1?-2:2)-dir*.88,z:dz>0?12:24}
}))

export const terminalRoutes=flights.concat(flights.filter(f=>f.from+f.to===1)
 .map(f=>({...f,x:5.6,manual:true})))

export const cornerBanks=[-5.2,-23.8].flatMap(z=>[-1,1].flatMap(side=>[1,-1].map(dir=>({
 from:dir>0?2:3,to:dir>0?3:2,dir,dx:side*dir,dz:0,length:9,
 x:side*(dir>0?2:11),z:z+dir*.88
}))))
// T1 public hall. The lower pair starts by the central passage, then
// doubles back from the outside of the arrivals lobby to the 2F landing.
export const t1Banks=[0,1].flatMap(lower=>[-1,1].map(side=>({
 lower,x:side*6.5,z:lower?-.95:2.95,dx:lower?-side:side,length:9,levels:1
})))
export const t1Flights=t1Banks.flatMap(b=>[1,-1].map(dir=>{
 const from=b.lower+(dir<0?1:0),dx=b.dx*dir
 return {from,to:from+dir,dir,dx,dz:0,length:b.length,x:b.x-dx*b.length/2,z:b.z+dir*.88}
})).concat(cornerBanks)
export const t1Routes=t1Flights.concat(terminalRoutes.filter(f=>f.manual))

export function escalators(scene,routes=flights){
 const frame=new T.Group(),cube=new T.BoxGeometry()
 scene.add(frame)
 const metal=new T.MeshStandardMaterial({color:0x87949c})
 const belt=new T.MeshStandardMaterial({color:0x192733})
 const glass=new T.MeshStandardMaterial({color:0x78bfcb,transparent:true,opacity:.46,depthWrite:false})
 const steps=new T.InstancedMesh(cube,metal,routes.reduce((n,f)=>n+30*Math.abs(f.to-f.from),0))
 const edges=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffc739}),routes.reduce((n,f)=>n+30*Math.abs(f.to-f.from),0))
 const o=new T.Object3D()
 frame.add(steps,edges)
 for(const {x,from,dz,to,z,dx=0,length=12} of routes){
  const dir=to-from
  const bank=new T.Group()
  bank.position.set(x,0,z)
  bank.rotation.y=Math.atan2(dx,dz)
  frame.add(bank)
  const y=(from-1)*rise
  function part(u,v,w,h,material){
   const mesh=new T.Mesh(cube,material)
   mesh.position.set(u,y+dir*rise/2+v,length/2)
   mesh.scale.set(w,h,Math.hypot(length,rise))
   mesh.rotation.x=-Math.atan2(dir*rise,length)
   bank.add(mesh)
  }
  part(0,-.42,1.56,.54,belt)
  for(const side of [-.74,.74]){
   part(side,.5,.07,1,glass)
   part(side,1.04,.13,.09,belt)
   part(side,.05,.12,.26,metal)
  }
  const entry=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x12bc88}))
  entry.position.set(0,y+.025,-.35)
  entry.scale.set(1.36,.04,.18);bank.add(entry)
 }
 return time=>{
  const phase=time*6%1
  let index=0
  routes.forEach(({x,from,dz,to,z,dx=0,length=12})=>{
   const dir=to-from,count=30*Math.abs(dir)
   o.rotation.y=Math.atan2(dx,dz)
   for(let j=0;j<count;j++){
    const t=(j+phase)/count,y=(from-1+dir*t)*rise
    o.position.set(x+dx*length*t,y-.13,z+dz*length*t)
    o.scale.set(1.38,.26,length/count);o.updateMatrix();steps.setMatrixAt(index,o.matrix)
    o.position.y=y+.006;o.position.z+=dz*.13;o.position.x+=dx*.13
    o.scale.set(1.38,.012,.045);o.updateMatrix();edges.setMatrixAt(index++,o.matrix)
   }
  })
  steps.instanceMatrix.needsUpdate=edges.instanceMatrix.needsUpdate=true
 }
}

// T2 general area. The two curbside banks bypass the public service floor.
export const t2Banks=[-1,1].flatMap(side=>[
 ...[0,1,2].map(lower=>({lower,x:side*8,z:2,dx:0,dz:1,length:12,levels:1})),
 {lower:1,x:side*27,z:30,dx:side,dz:0,length:22,levels:2}
])
export const t2Flights=flights.filter(f=>f.from+f.to===1).concat(t2Banks.flatMap(b=>
 [1,-1].map(dir=>{
  const from=b.lower+(dir<0?b.levels:0)
  return {from,to:from+dir*b.levels,dir,dx:b.dx*dir,dz:b.dz*dir,length:b.length,
   x:b.x-dir*(b.dx*b.length/2+b.dz*.88),z:b.z-dir*(b.dz*b.length/2-b.dx*.88)}
 })))
export const t2Routes=t2Flights.concat(terminalRoutes.filter(f=>f.manual))
