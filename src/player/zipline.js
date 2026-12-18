import * as T from '../../node_modules/three/build/three.module.js'
import {zipSample,drop,duration,launch,lineX,span} from '../regions/zipline.js'

export function zipRide(scene){
 const rig=new T.Group(),cube=new T.BoxGeometry()
 scene.add(rig);rig.visible=false
 function part(x,y,z,w,h,d,color,angle=0){
  const mesh=new T.Mesh(cube,new T.MeshStandardMaterial({color}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.z=angle;rig.add(mesh)
 }
 const steel=0x363d47,strap=0xf28d24
 part(0,drop,0,.19,.15,.41,steel)
 part(0,drop-.15,0,.074,.22,.082,strap)
 part(0,1.29,.21,.68,.045,.055,steel)
 part(0,1.52,.21,.048,.46,.054,steel)
 part(0,1.75,.105,.06,.06,.26,steel)
 part(0,.45,0,.47,.09,.42,steel)
 part(0,.62,-.15,.45,.31,.078,steel)
 for(const s of [-1,1]){
  part(.14*s,1.1,0,.044,1.29,.046,strap,.167*s)
  part(.22*s,1.29,.21,.135,.063,.062,strap)
  part(.12*s,.52,.17,.16,.094,.14,strap)
 }
 let state='idle',elapsed=0,first=false,sample=zipSample(0)
 function reset(){
  state='idle';rig.visible=false;first=false;elapsed=0
 }
 return {
  get active(){return state!=='idle'},
  get ready(){return state==='ready'},
  get first(){return first},
  get sample(){return sample},
  reset,
  board(){
   reset();state='ready';sample=zipSample(0)
  },
  start(){if(state==='ready')state='flying'},
  toggle(){first=!first},
  step(dt,position){
   if(state==='flying')elapsed+=dt
   sample=zipSample(elapsed)
   position.set(sample.x,sample.y,sample.z)
   rig.position.copy(position);rig.visible=!first
   return elapsed>=duration
  },
  camera(cam){
   const {x,y,z,distance}=sample
   if(first){
    cam.position.set(x,y+1.18,z+.21)
    cam.lookAt(x,y-.66,z+13)
   }else{
    const t=T.MathUtils.smoothstep(distance,0,10)
    const brake=T.MathUtils.smoothstep(distance,span-26,span)
    cam.position.set(x+2.54-.72*t+1.9*brake,y+1.69+.88*t,z-.8-4*t+2.5*brake)
    cam.lookAt(x,y+.96-.71*t,z+.18+2.9*t-2.7*brake)
   }
  },
  landing:{x:lineX,z:launch+span+2.4},
  exit:{x:lineX,z:launch+2}
 }
}
