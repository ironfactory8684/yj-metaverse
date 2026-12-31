import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'

// Built by scripts/taepyeongnu-kit.py. The floor and the openings are described in jin-layout.js.
const kit=(await new GLTFLoader().loadAsync('assets/models/taepyeongnu.glb')).scene
kit.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})

export function taepyeongnu(group){
 const hall=kit.getObjectByName('taepyeongnu'),gun=kit.getObjectByName('cannon')
 hall.position.y+=16.08
 group.add(hall)
 for(const [x,z] of [[-13,7],[-10.9,7],[10.9,5.2],[13,4.6]]){
  const o=gun.clone()
  o.position.x+=x;o.position.y+=16.08;o.position.z+=z
  group.add(o)
 }
}
