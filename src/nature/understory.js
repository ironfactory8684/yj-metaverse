import * as T from '../../node_modules/three/build/three.module.js'
import {terrainHeight} from '../terrain/elevation.js'
import {relief} from '../regions/south.js'

// One open tuft of blades or a rosette of folded, overhanging fronds.
// The vertex tint bakes shade into the roots without another shadow pass.
function plant(fern){
 const positions=[],colors=[]
 function vertex(a,r,y,w,tone){
  const c=Math.cos(a),s=Math.sin(a)
  positions.push(c*r-s*w,y,s*r+c*w)
  colors.push(tone,tone,.8*tone)
 }
 for(let i=0;i<(fern?7:16);i++){
  const a=i*2.39996,h=.56+.19*Math.sin(i*13)+.18*Math.cos(i*7)
  const r=.09+.14*(1+Math.sin(4*i))
  if(fern){
   for(const side of [-1,1]){
    vertex(a,0,-.12,0,.14)
    vertex(a,.32,h*.83,side*.094,.68)
    vertex(a,.29,h,0,1)
    vertex(a,.29,h,0,1)
    vertex(a,.32,h*.83,side*.094,.68)
    vertex(a,.74-.24*h,.49*h,0,.85)
   }
  }else{
   vertex(a,r,-.17,-.036,.21)
   vertex(a,r,-.17,.036,.23)
   vertex(a,r+.06+r*.53,h,-.08,1.16)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

export function createUnderstory(breeze){
 const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 breeze?.(leaves,.115)
 const stone=new T.MeshLambertMaterial({flatShading:true})
 const shapes=[plant(false),plant(true),new T.IcosahedronGeometry(1,0)]
 const object=new T.Object3D(),color=new T.Color()
 return (group,points)=>{
  const batches=[[],[],[]]
  for(const p of points){
   if(p.kind==='street')continue
   // Keep each cluster fixed as the surrounding tile list changes.
   let state=(p.seed*4294967296)>>>0
   const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
   const angle=random()*2*Math.PI
   function scatter(kind,a,r,size,tint){
    const x=p.x+r*Math.cos(a),z=p.z+r*Math.sin(a)
    // Match the offset of each visible mesh rather than the walking surface.
    const ridge=relief(x,z)
    const ground=Math.max(terrainHeight(x,z)-.32,ridge>.01?ridge-.19:-.32)
    object.position.set(x,ground-.035,z)
    object.rotation.y=random()*2*Math.PI
    object.scale.set(size,size*(kind===2?.38:.72+random()*.5),size*(.6+random()*.4))
    object.updateMatrix()
    batches[kind].push([object.matrix.clone(),tint])
   }
   const grass=p.kind==='pine'?0xa3a25d:0x8ea858
   const count=2+(random()>.45)
   for(let i=0;i<count;i++){
    scatter(0,angle+i*.82,.65+random()*1.25,.44+random()*.55,random()<.25?0xb0a769:grass)
   }
   if(random()<.64)scatter(1,angle-.68,.8+random()*.96,.72+random()*.56,random()<.5?0x629443:0x749647)
   if(random()<.23)scatter(2,angle+3,.84+random()*.88,.3+random()*.56,random()<.5?0x817c6c:0x77776e)
  }
  batches.forEach((items,k)=>{
   if(!items.length)return
   const mesh=new T.InstancedMesh(shapes[k],k===2?stone:leaves,items.length)
   items.forEach(([matrix,tint],i)=>{
    mesh.setMatrixAt(i,matrix)
    mesh.setColorAt(i,color.setHex(tint))
   })
   mesh.receiveShadow=true
   group.add(mesh)
  })
 }
}
