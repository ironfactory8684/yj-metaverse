import * as T from '../../node_modules/three/build/three.module.js'
import {lowWater,tideUniform} from './tide.js'

// Assets are authored at low water. Move whole batches before Three.js
// updates world matrices, keeping shadows, signs and hulls together.
class FloatGroup extends T.Group{
 updateMatrix(){
  this.position.y=tideUniform.value-lowWater
  super.updateMatrix()
 }
}

export function floatingParts(parent,block=new T.BoxGeometry()){
 const group=new FloatGroup(),part=new T.Object3D(),batches=new Map()
 parent.add(group)
 function put(x,y,z,w,h,d,color,angle=0,shape=block,roll=0){
  part.position.set(x,y,z);part.rotation.set(0,-angle,roll,'YXZ')
  part.scale.set(w,h,d);part.updateMatrix()
  if(!batches.has(shape))batches.set(shape,[])
  batches.get(shape).push([part.matrix.clone(),new T.Color(color)])
 }
 function finish(shadows=false){
  const material=new T.MeshLambertMaterial()
  for(const [shape,parts] of batches){
   const mesh=new T.InstancedMesh(shape,material,parts.length)
   parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   mesh.castShadow=mesh.receiveShadow=shadows
   group.add(mesh)
  }
  batches.clear()
 }
 return {group,put,finish}
}

// The landward end remains on the quay as the floating end rises.
export function gangway(parent,x,y,z,u,h,v,width,color){
 const dx=u-x,dz=v-z,span=Math.hypot(dx,dz)
 class Gangway extends T.Mesh{
  updateMatrix(){
   const rise=h+tideUniform.value-lowWater-y
   this.position.y=y+rise/2
   this.rotation.z=Math.atan2(rise,span)
   this.scale.x=Math.hypot(span,rise)
   super.updateMatrix()
  }
 }
 const ramp=new Gangway(new T.BoxGeometry(1,.15,width),new T.MeshLambertMaterial({color}))
 ramp.position.set((x+u)/2,y,(z+v)/2)
 ramp.rotation.set(0,-Math.atan2(dz,dx),0,'YXZ')
 parent.add(ramp)
}
