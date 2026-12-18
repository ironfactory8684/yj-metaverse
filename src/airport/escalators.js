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

export function escalators(scene,routes=flights){
 const frame=new T.Group(),cube=new T.BoxGeometry()
 scene.add(frame)
 const metal=new T.MeshStandardMaterial({color:0x87949c})
 const belt=new T.MeshStandardMaterial({color:0x192733})
 const glass=new T.MeshStandardMaterial({color:0x78bfcb,transparent:true,opacity:.46,depthWrite:false})
 const steps=new T.InstancedMesh(cube,metal,routes.length*30)
 const edges=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffc739}),routes.length*30)
 const o=new T.Object3D()
 frame.add(steps,edges)
 for(const {x,from,dz,dir,z} of routes){
  const y=(from-1)*rise
  function part(u,v,w,h,material){
   const mesh=new T.Mesh(cube,material)
   mesh.position.set(x+u,y+dir*rise/2+v,z+dz*6)
   mesh.scale.set(w,h,Math.hypot(12,rise))
   mesh.rotation.x=-Math.atan2(dir*rise*dz,12)
   frame.add(mesh)
  }
  part(0,-.42,1.56,.54,belt)
  for(const side of [-.74,.74]){
   part(side,.5,.07,1,glass)
   part(side,1.04,.13,.09,belt)
   part(side,.05,.12,.26,metal)
  }
  const entry=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x12bc88}))
  entry.position.set(x,y+.025,z-dz*.35)
  entry.scale.set(1.36,.04,.18);frame.add(entry)
 }
 return time=>{
  const phase=time*6%1
  routes.forEach(({x,from,dz,dir,z},i)=>{
   for(let j=0;j<30;j++){
    const t=(j+phase)/30,y=(from-1+dir*t)*rise
    o.position.set(x,y-.13,z+dz*12*t)
    o.scale.set(1.38,.26,.4);o.updateMatrix();steps.setMatrixAt(i*30+j,o.matrix)
    o.position.y=y+.006;o.position.z+=.16
    o.scale.set(1.38,.012,.045);o.updateMatrix();edges.setMatrixAt(i*30+j,o.matrix)
   }
  })
  steps.instanceMatrix.needsUpdate=edges.instanceMatrix.needsUpdate=true
 }
}
