import {flatAt} from './flats.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {mergeGeometries} from '../../node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'

// Bake the fins, markings and raised eyes into a single coloured prototype.
// The snout faces +X. Dimensions are in metres.
function skipper(){
 const parts=[]
 function oval(color,x,y,z,a,b,c,tilt=0){
  const g=new T.SphereGeometry(1,8,6)
  g.scale(a,b,c).rotateZ(tilt).translate(x,y,z)
  g.deleteAttribute('uv')
  const tint=new T.Color(color),rgb=[]
  for(let i=0;i<g.attributes.position.count;i++)rgb.push(...tint.toArray())
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  parts.push(g)
 }
 oval(0x485145,.024,.042,0,.105,.039,.045,.09)
 oval(0x697361,-.065,.031,0,.085,.023,.024,.12)
 oval(0x334d47,-.145,.025,0,.032,.023,.006)
 oval(0xc2ae82,.076,.028,0,.052,.022,.041,.03)
 oval(0x363225,.111,.041,0,.019,.003,.03)
 oval(0x265766,-.015,.083,0,.047,.028,.004,-.24)
 oval(0x74c9bf,-.015,.101,0,.035,.004,.004,-.24)
 for(const side of [-1,1]){
  oval(0x9a784b,.045,.021,.048*side,.034,.011,.026,.45)
  oval(0x949867,.087,.079,.021*side,.019,.022,.017)
  oval(0x10171b,.095,.085,.028*side,.012,.014,.012)
  oval(0xffffff,.101,.092,.035*side,.004,.004,.004)
  for(let i=0;i<6;i++){
   const x=.065-i*.022,y=.051+.009*(i%2)
   const z=.045*Math.sqrt(1-((x-.024)/.105)**2-((y-.042-.09*x)/.039)**2)
   oval(0x79dcdf,x,y,z*side,.005,.004,.004)
  }
 }
 return mergeGeometries(parts)
}

export function createMudfish(group,sites){
 const fish=new T.InstancedMesh(skipper(),new T.MeshStandardMaterial({vertexColors:true,roughness:.43}),sites.length)
 fish.castShadow=true
 fish.name='mudskippers'
 fish.instanceMatrix.setUsage(T.DynamicDrawUsage)
 fish.frustumCulled=false // The active subset changes as the player walks.
 fish.visible=false
 group.add(fish)
 const pose=new T.Object3D()
 return (time,x,z,level)=>{
  let count=0
  for(const site of sites){
   const d2=(x-site.x)**2+(z-site.z)**2
   if(d2>36*36||site.y<=level+.015)continue
   // Hop between two nearby rests, turning on the ground before the return.
   const phase=Math.abs(site.x*.37+site.z*.61)
   const period=3.2+phase%2
   const t=(time+phase)%(2*period),leg=t%period
   const sign=t<period?1:-1
   const u=Math.min(leg/.42,1),arc=4*u*(1-u)
   const turn=T.MathUtils.smoothstep(leg,period-.48,period)
   const angle=phase*7
   const offset=(u-.5)*sign*.56
   const px=site.x+Math.cos(angle)*offset,pz=site.z-Math.sin(angle)*offset
   const ground=flatAt(px,pz)?.height??site.y
   if(ground<=level+.015)continue
   pose.position.set(px,ground+.18*arc,pz)
   pose.rotation.set(0,angle+Math.PI*(turn+(sign<0?1:0)),arc*(1-2*u)*1.1+.025*Math.sin(4*time+phase),'YXZ')
   pose.scale.setScalar((.85+phase%.35)*Math.min(1,(1296-d2)/300))
   pose.updateMatrix()
   fish.setMatrixAt(count++,pose.matrix)
  }
  fish.count=count
  fish.visible=count>0
  if(count)fish.instanceMatrix.needsUpdate=true
 }
}
