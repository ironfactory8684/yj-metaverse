import * as T from '../../node_modules/three/build/three.module.js'
import {scan} from './history-materials.js'
import {nearPath} from './jin-layout.js'
import {museumLocal} from './history-approach.js'

// A crown is made of many small, differently oriented leafy twigs.
// Cutouts are shared by the shadow pass to let sunlight through the gaps.
export function historyGrove(group,ground){
 let seed=7543
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 for(let i=0;i<180;i++){
  const a=random()*Math.PI*2,r=110*Math.sqrt(random())
  const n=162+Math.floor(random()*93)
  ctx.fillStyle='rgb('+n+','+n+','+n+')'
  ctx.beginPath();ctx.ellipse(128+r*Math.cos(a),128+r*Math.sin(a),5+random()*5,11+random()*9,a+random(),0,Math.PI*2);ctx.fill()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const foliage=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.44})
 const wood=new T.MeshStandardMaterial({map:scan('japanese_zelkova_bark'),roughness:1})
 const twigs=[],branches=[],obj=new T.Object3D(),up=new T.Vector3(0,1,0)
 function branch(start,end,radius){
  obj.position.lerpVectors(start,end,.5)
  obj.quaternion.setFromUnitVectors(up,end.clone().sub(start).normalize())
  obj.scale.set(radius,start.distanceTo(end),radius);obj.updateMatrix()
  branches.push([obj.matrix.clone(),0xaba298])
 }
 function crown(x,y,z,r,n){
  for(let i=0;i<n;i++){
   const a=random()*Math.PI*2,b=random()*2-1,d=Math.sqrt(1-b*b)*r*Math.sqrt(random())
   obj.position.set(x+Math.cos(a)*d,y+b*r*.68,z+Math.sin(a)*d)
   obj.rotation.set(-.36-random()*1.6,a,random()*2)
   obj.scale.setScalar(r*(.63+random()*.49));obj.updateMatrix()
   const color=new T.Color().setHSL(.204+random()*.055,.39+random()*.29,.29+random()*.135+.062*b,T.SRGBColorSpace)
   twigs.push([obj.matrix.clone(),color])
  }
 }
 for(const [x,z,h] of [[-286,42,12],[-283,48,9],[-279,55,8],[-231,97,9],[-224,87,8],[-283,94,11],[-288,52,12],[-283,62,11],[-277,68,10],[-268,40,10],[-260,47,10],[-254,54,11],[-249,56,9],[-223,66,10],[-220,78,11],[-220,94,10],[-232,111,9],[-242,124,11],[-263,133,10],[-291,112,12],[-290,98,13],[-283,86,9],[-284,78,11]]){
  const y=ground(x,z),base=new T.Vector3(x,y-.25,z),fork=new T.Vector3(x+.33,y+h*.39,z-.17)
  branch(base,fork,h*.023)
  for(let j=0;j<7;j++){
   const a=j*2.4,d=h*(.11+.12*random())
   const tip=new T.Vector3(x+d*Math.cos(a),y+h*(.56+j*.056),z+d*Math.sin(a))
   branch(fork,tip,h*.011)
   crown(tip.x,tip.y,tip.z,h*(.165+random()*.067),32)
  }
 }
 // Mixed hedge along the road with occasional gaps at the foot of the bank.
 for(let i=0;i<68;i++){
  const z=44+i*.4,x=-286+.67*(z-44)+random()*.96
  crown(x,ground(x,z)+.22,z,.52+random()*.48,24)
 }
 const pos=[],colors=[]
 for(let i=0;i<4200;i++){
  const x=-298+random()*80,z=43+random()*86
  const [u,v]=museumLocal(x,z)
  if(Math.abs(u)<18&&v<24&&v> -30||nearPath(x,z,2.65)||ground(x,z)<.2)continue
  if(Math.abs(x+265)<4&&z<58||Math.abs(x+280-(z-42)*.68)<5.3&&z<73)continue
  if(i%19===0)crown(x,ground(x,z)+.32,z,.68,18)
  for(let j=0;j<9;j++){
   const a=x+random()-.5,b=z+random()-.5,y=ground(a,b)-.025,h=.075+random()*.15
   pos.push(a-.022,y,b,a+.022,y,b+.013,a+.07,y+h,b+random()*.09)
   const t=.45+random()*.55
   colors.push(.04,.056,.012,.045,.06,.01,.22*t,.34*t,.048*t)
  }
 }
 const grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 grass.setAttribute('color',new T.Float32BufferAttribute(colors,3));grass.computeVertexNormals()
 const blades=new T.Mesh(grass,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 blades.receiveShadow=true;group.add(blades)
 for(const [items,geometry,material] of [[branches,new T.CylinderGeometry(.48,1,1,8),wood],[twigs,new T.PlaneGeometry(),foliage]]){
  const mesh=new T.InstancedMesh(geometry,material,items.length)
  items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
}
