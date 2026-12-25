import * as T from '../../node_modules/three/build/three.module.js'
import {flatAt} from './flats.js'

// Bake the coloured shell, each alternating set of legs and the waving claw
// separately so that a whole colony can move in a handful of draw calls.
function anatomy(){
 const ball=new T.SphereGeometry(1,7,5).toNonIndexed()
 const shapes=[]
 function part(build){
  const positions=[],colors=[]
  build((color,x,y,z,w,h,d,roll=0)=>{
   const shape=ball.clone().scale(w,h,d).rotateZ(roll).translate(x,y,z)
   const tint=new T.Color(color)
   positions.push(...shape.attributes.position.array)
   for(let i=0;i<shape.attributes.position.count;i++)colors.push(tint.r,tint.g,tint.b)
   shape.dispose()
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  shapes.push(geometry)
 }
 part(add=>{
  add(0x902f1c,0,.05,0,.075,.035,.052)
  add(0x482528,0,.069,-.008,.065,.022,.044)
  for(const side of [-1,1]){
   add(0xbd6130,side*.028,.088,.033,.006,.026,.006)
   add(0x20191a,side*.028,.112,.033,.009,.011,.009)
  }
  add(0xd65c23,-.054,.043,.048,.017,.015,.03)
  add(0xfbd290,-.045,.038,.076,.018,.008,.012)
 })
 for(const parity of [0,1])part(add=>{
  for(const side of [-1,1])for(let i=0;i<4;i++){
   if((i+(side>0?1:0))%2!==parity)continue
   const z=(i-1.5)*.026
   add(0xb64421,side*.078,.05,z,.04,.009,.008,.31*side)
   add(0x743424,side*.122,.03,z,.008,.038,.006,.46*side)
  }
 })
 // Local origin at the shoulder.
 part(add=>{
  add(0xe7470d,.032,.017,.022,.043,.034,.024,.28)
  add(0xff9550,.069,.042,.022,.045,.014,.013,.3)
  add(0xffdfaa,.081,.015,.022,.041,.009,.012,.06)
 })
 part(add=>add(0x2d2019,0,0,0,.071,.006,.059))
 ball.dispose()
 return shapes
}

export function createCrabs(group,sites){
 const material=new T.MeshLambertMaterial({vertexColors:true})
 const parts=anatomy().map((geometry,i)=>{
  const mesh=new T.InstancedMesh(geometry,material,sites.length)
  mesh.castShadow=i!==4
  mesh.name=['crab-shell','crab-legs-a','crab-legs-b','crab-claw','crab-burrow'][i]
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false // visible instances are compacted every frame
  mesh.count=0
  group.add(mesh)
  return mesh
 })
 const root=new T.Object3D(),joint=new T.Object3D()
 root.add(joint)
 const smooth=T.MathUtils.smoothstep
 const homes=sites.map(({x,y,z},i)=>{
  const yaw=i*2.39996+x*.43+z*.21
  return {x,y,z,yaw,dx:Math.cos(yaw),dz:-Math.sin(yaw),scale:.82+.36*Math.abs(Math.sin(i*3.72))}
 })
 function place(part,x,y,z,roll=0){
  joint.position.set(x,y,z)
  joint.rotation.z=roll
  joint.updateMatrixWorld()
  part.setMatrixAt(part.count++,joint.matrixWorld)
 }
 return (time,x,z,level,camera)=>{
  for(const mesh of parts)mesh.count=0
  for(const home of homes){
   const {x:hx,y:hy,z:hz,yaw,dx,dz,scale}=home
   const distance2=(hx-(camera?.x??x))**2+(hz-(camera?.z??z))**2
   if(distance2>42**2||hy<=level+.01)continue
   root.rotation.y=yaw
   root.position.set(hx,hy+.002,hz)
   root.scale.setScalar(scale)
   root.updateMatrixWorld()
   parts[4].setMatrixAt(parts[4].count++,root.matrixWorld)
   // Scuttle back to the burrow before ducking below the lip.
   const alert=Math.min(smooth(Math.hypot(hx-x,hz-z),.85,2.15),smooth(hy-level,.02,.15))
   const emerge=smooth(alert,0,.42)
   if(!emerge)continue
   const phase=time*(1.4+scale*.5)+yaw
   const run=Math.sin(phase)
   const offset=.68*smooth(alert,.4,1)*run
   const px=hx+dx*offset,pz=hz+dz*offset
   const py=flatAt(px,pz)?.height??hy
   if(py<=level+.01)continue
   const step=Math.sin(phase*11)*Math.abs(Math.cos(phase))
   root.position.set(px,py-.12*(1-emerge),pz)
   root.scale.setScalar(scale*(.48+.52*emerge))
   root.updateMatrixWorld()
   place(parts[0],0,0,0)
   for(const sign of [-1,1])place(parts[sign<0?1:2],.012*step*sign,.013*Math.max(0,step*sign),0)
   place(parts[3],.047,.052,.04,.22+.72*Math.max(0,Math.sin(time*3.3+yaw))**3)
  }
  for(const mesh of parts){
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
}
