import * as T from '../../node_modules/three/build/three.module.js'
import {flatAt} from './flats.js'

// A fluted fan from the hinge to a scalloped rim, or rings of cast mud
// around a dark burrow. Local units are metres.
function relief(shell){
 const pos=[],colors=[],idx=[]
 const steps=shell?18:10
 for(let j=0;j<4;j++){
  for(let i=0;i<=steps;i++){
   const a=shell?(i/steps-.5)*2.48:i/steps*2*Math.PI
   let shade
   if(shell){
    const rib=i%2
    const r=[.04,.43,.81,1][j]*(1-.06*rib)
    pos.push(.066*r*Math.sin(a),[0,.032,.021,-.004][j]*(1-.19*rib)*Math.cos(a),
             .106*r*Math.cos(a)-.043)
    shade=[.44,.77,.94,1][j]*(1-.24*rib)
   }else{
    const r=[0,.024,.048,.104][j]*(1+.14*Math.cos(3*a+j))
    pos.push(r*Math.sin(a),[.001,.036,.043,-.008][j]*(1+.22*Math.sin(4*a+j)),r*Math.cos(a))
    shade=[.055,.23,1,.57][j]
   }
   colors.push(shade,shade,shade)
   const k=pos.length/3-1
   if(i&&j)idx.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx)
 g.computeVertexNormals()
 return g
}

export function createShells(group,sites){
 if(!sites.length)return
 let seed=17431
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const pose=new T.Object3D(),color=new T.Color()
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 for(const shell of [true,false]){
  const palette=shell?[0xeadcc2,0xab8b72,0xc8bca7,0x776b65,0xe6c29d]:[0x624d3f,0x524738,0x746252]
  const mesh=new T.InstancedMesh(relief(shell),mat,sites.length*5)
  mesh.name=shell?'Tidal shells':'Mud casts'
  let count=0
  for(const site of sites){
   if(random()<(shell ? .37 : .52))continue
   const n=1+Math.floor(random()**2*5),angle=random()*Math.PI*2
   for(let i=0;i<n;i++){
    const a=angle+i*2.4,r=.17*i+(shell ? 0 : .15)
    const x=site.x+r*Math.sin(a),z=site.z+r*Math.cos(a)
    const y=flatAt(x,z)?.height ?? (i ? undefined : site.y)
    if(y===undefined)continue
    pose.position.set(x,y,z)
    pose.rotation.set(0,random()*Math.PI*2,shell?(random()-.5)*.53:0,'YXZ')
    pose.scale.setScalar(.52+random()*.71)
    pose.updateMatrix()
    mesh.setMatrixAt(count,pose.matrix)
    mesh.setColorAt(count++,color.setHex(palette[Math.floor(random()*palette.length)]))
   }
  }
  mesh.count=count
  mesh.receiveShadow=mesh.castShadow=true
  group.add(mesh)
 }
}
