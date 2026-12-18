import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'
const white=0xf6f5ed,oak=0xc49363,steel=0x8896a1,ink=0x253449,navy=0x29587d,teal=0x287972
export function civicRoom(accent){
 const scene=new T.Scene(),items=[],blocks=[],seats=[],labels=[],o=new T.Object3D()
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,24)
 scene.add(new T.HemisphereLight(0xfffaf4,0xe7efff,2.05))
 const light=new T.DirectionalLight(0xfff4df,1.22)
 light.position.set(-4,9,7);scene.add(light)
 function part(x,y,z,w,h,d,c,solid=false,angle=0,g=cube){
  o.position.set(x,y,z);o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix()
  items.push([g,o.matrix.clone(),new T.Color(c)])
  if(solid)blocks.push([x,z,w/2,d/2])
 }
 function sign(label,x,y,z,w,h,bg=accent,a=0){
  panel(scene,label,x,y,z,w,h,bg,'#fff',a)
 }
 function wall(x,z,w,d){
  part(x,1.8,z,w,3.6,d,white,true)
  part(x,.14,z,w+.04,.28,d+.04,steel)
 }
 function chair(x,z,yaw=-Math.PI/2,c=navy){
  part(x,.43,z,.54,.14,.54,c,true)
  part(x-.24*Math.cos(yaw),.74,z-.24*Math.sin(yaw),.53,.56,.09,c,false,-yaw-Math.PI/2)
  part(x,.2,z,.17,.4,.4,steel)
  seats.push({x,z,yaw})
 }
 function desk(x,z,w,d=.7,g=cube){
  part(x,.75,z,w,.09,d,oak,true,0,g)
  for(const i of [-1,1])part(x+i*w*.37,.35,z,.08,.7,d*.68,steel)
 }
 function pc(x,z,base=.8){
  part(x,base+.19,z,.09,.38,.11,ink)
  part(x,base+.44,z,.7,.43,.08,ink)
  part(x,base+.44,z+.05,.61,.34,.03,0x78aece)
  part(x,base+.02,z+.23,.42,.03,.14,ink)
 }
 function finish(){
  for(const g of [cube,round]){
   const batch=items.filter(([geo])=>geo===g)
   if(!batch.length)continue
   const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),batch.length)
   batch.forEach(([,m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   scene.add(mesh)
  }
 }
 return {scene,blocks,seats,labels,part,sign,wall,chair,desk,pc,round,finish}
}
