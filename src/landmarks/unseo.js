import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {cityNight} from '../environment/city-lights.js'
import {terrainHeight} from '../terrain/elevation.js'
import {props} from '../regions/unseo-layout.js'

// Built by scripts/unseo-kit.py. Origins match the footprint() calls there.
const sites=[['megastar',-750,-380],['lottemart',-780,-300],['ptower',-72,-169],['station',-595,-240,1.022]]
export function unseoLandmarks(scene){
 let loading=false,kit
 async function load(){
  kit=(await new GLTFLoader().loadAsync('assets/models/unseo.glb')).scene
  kit.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   for(const map of [o.material.map,o.material.emissiveMap])if(map)map.anisotropy=8
  })
  for(const [name,x,z,yaw=0,,count=1,ring=0] of [...sites,...props])for(let i=0;i<count;i++){
   const o=kit.getObjectByName(name).clone(),a=i*Math.PI*2/count
   o.position.set(x+ring*Math.cos(a),0,z+ring*Math.sin(a));o.position.y=terrainHeight(o.position.x,o.position.z)
   o.rotation.y=yaw
   scene.add(o)
  }
 }
 return (x,z)=>{
  if(!loading&&Math.hypot(x+800,z+450)<2600){
   loading=true
   load().catch(error=>{console.error(error);setTimeout(()=>{loading=false},10000)})
  }
  kit?.traverse(o=>{if(o.isMesh)o.material.emissiveIntensity=1.15*cityNight.value})
 }
}
