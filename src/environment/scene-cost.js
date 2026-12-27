import * as T from 'three'

// Three.js recomputes every matrix on every render, including hidden districts.
// Skip hidden branches and objects whose own transform and parent did not change.
T.Object3D.prototype.updateMatrixWorld=function(force){
 if(!this.visible&&this.parent){
  if(force)this.matrixWorldNeedsUpdate=true
  return
 }
 if(this.matrixAutoUpdate){
  const {position:p,quaternion:q,scale:s}=this,k=this.lastPose
  if(!k||k[0]!==p.x||k[1]!==p.y||k[2]!==p.z||k[3]!==q.x||k[4]!==q.y||k[5]!==q.z||k[6]!==q.w||k[7]!==s.x||k[8]!==s.y||k[9]!==s.z){
   this.lastPose=[p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z]
   this.updateMatrix()
  }
 }
 if(this.lastParent!==this.parent){this.lastParent=this.parent;this.matrixWorldNeedsUpdate=true}
 if(this.matrixWorldNeedsUpdate||force){
  if(this.matrixWorldAutoUpdate){
   if(this.parent)this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)
   else this.matrixWorld.copy(this.matrix)
  }
  this.matrixWorldNeedsUpdate=false
  force=true
 }
 for(const child of this.children)child.updateMatrixWorld(force)
}

// Lower the resolution and shadow cost when frames stay slow, one level at a time.
export function adaptiveQuality(renderer,sun,resize){
 const touch=matchMedia('(pointer:coarse)').matches
 const levels=touch?[[1.4,1024,2],[1.1,1024,4],[.85,512,8]]:[[1.6,2048,1],[1.25,2048,2],[1,1024,4]]
 let level=0,frames=0,time=0,slow=0
 function apply(){
  const [ratio,shadow]=levels[level]
  renderer.setPixelRatio(Math.min(devicePixelRatio,ratio))
  if(sun.shadow.mapSize.x!==shadow){
   sun.shadow.mapSize.set(shadow,shadow)
   sun.shadow.map?.dispose();sun.shadow.map=null
  }
  resize()
 }
 apply()
 let count=0
 return {
  get level(){return level},
  get cars(){return touch?14:26},
  frame(seconds){
   renderer.shadowMap.autoUpdate=count++%levels[level][2]===0
   // Skip long gaps from loading or a background tab.
   if(seconds<=0||seconds>.25)return
   frames++;time+=seconds
   if(time<2)return
   slow=frames/time<34?slow+1:0
   frames=time=0
   if(slow>=2&&level<levels.length-1){level++;slow=0;apply()}
  }
 }
}
