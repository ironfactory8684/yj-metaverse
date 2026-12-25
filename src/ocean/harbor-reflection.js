import * as T from 'three'

// Mirror the nearby harbor or Jin shoreline. Transparent texels retain the sea shader's sky.
export function harborReflection(renderer,scene,port,sea,coast){
 const uniforms=sea.material.uniforms
 const camera=new T.PerspectiveCamera(),forward=new T.Vector3()
 const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4()
 const clear=new T.Color(),hidden=[]
 let target,last=-Infinity,previous
 return (eye,now)=>{
  const y=sea.position.y
  const atBeach=coast?.visible&&eye.position.y<30&&Math.hypot(eye.position.x-7075,eye.position.z-94)<174
  const subject=atBeach?coast:port
  if(eye.position.y<=y+.05||(!atBeach&&(!port.visible||(!port.userData.voyage&&Math.hypot(eye.position.x-7230,eye.position.z+270)>208)))){
   uniforms.mirrorOn.value=0
   return
  }
  const small=renderer.domElement.width<800||matchMedia('(pointer:coarse)').matches
  const w=small?384:704,h=Math.min(768,Math.round(w/eye.aspect))
  if(!target)target=new T.WebGLRenderTarget(w,h)
  if(previous===subject&&uniforms.mirrorOn.value&&now-last<(atBeach?75:small?64:32)&&target.width===w&&target.height===h)return
  target.setSize(w,h)
  previous=subject
  last=now
  camera.position.copy(eye.position)
  camera.position.y=2*y-eye.position.y
  eye.getWorldDirection(forward)
  forward.y*=-1
  camera.up.set(0,1,0).applyQuaternion(eye.quaternion)
  camera.up.y*=-1
  camera.lookAt(forward.add(camera.position))
  camera.updateMatrixWorld()
  // Replace the near plane with the tide plane to exclude the submerged hull.
  camera.projectionMatrix.copy(eye.projectionMatrix)
  plane.normal.set(0,1,0)
  plane.constant=-y
  plane.applyMatrix4(camera.matrixWorldInverse)
  clip.set(...plane.normal.toArray(),plane.constant)
  corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(eye.projectionMatrixInverse)
  clip.multiplyScalar(2/clip.dot(corner))
  const p=camera.projectionMatrix.elements
  p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  uniforms.mirrorVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.autoUpdate
  renderer.getClearColor(clear)
  try{
   for(const o of scene.children)if(o.visible&&o!==subject&&!o.isLight){
    hidden.push(o);o.visible=false
   }
   if(atBeach)for(const o of coast.children)if(o.visible&&!o.userData.jinReflection){
    hidden.push(o);o.visible=false
   }
   renderer.shadowMap.autoUpdate=false
   renderer.setClearColor(0,0)
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   uniforms.mirrorMap.value=target.texture
   uniforms.mirrorOn.value=1
  }finally{
   renderer.setRenderTarget(old)
   renderer.setClearColor(clear,alpha)
   renderer.shadowMap.autoUpdate=shadows
   for(const o of hidden)o.visible=true
   hidden.length=0
  }
 }
}
