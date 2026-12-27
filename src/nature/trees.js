import * as T from '../../node_modules/three/build/three.module.js'
import {mergeGeometries} from '../../node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'

const {cos,sin,PI}=Math
const up=new T.Vector3(0,1,0)

// Unit-height prototypes. Join tapered branches before instancing so a
// whole stand needs only one bark draw and one foliage draw per species.
function prototype(pine,lod){
 const wood=[],positions=[],uv=[],colors=[],indices=[]
 function limb(a,b,r,tip,sides){
  const d=b.clone().sub(a)
  const g=new T.CylinderGeometry(tip,r,d.length(),sides,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()))
  const center=a.clone().lerp(b,.5)
  wood.push(g.translate(center.x,center.y,center.z))
 }
 // Wrap the upper crown of the existing tree texture around each bough.
 // Inclined panels give volume when seen from the road or from above.
 function leaves(origin,angle,w,h,shade,lean,whole=false){
  const n=whole?1:2,start=positions.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<2;j++){
   const u=i/n,t=u-.5
   const taper=whole&&pine?(j?.32:1.18):1
   const side=t*w*taper,depth=(.5-Math.abs(t))*w*.28+j*lean
   positions.push(origin.x+side*cos(angle)-depth*sin(angle),origin.y+h*j,origin.z+side*sin(angle)+depth*cos(angle))
   uv.push(u,whole?j:.31+.69*j)
   const light=shade*(j?1.06:.67)
   colors.push(light,light,light)
   if(i&&j){
    const a=start+i*2
    indices.push(a-2,a,a-1,a-1,a,a+1)
   }
  }
 }
 const base=new T.Vector3(0,-.063,0)
 if(lod===2){
  for(const angle of [0,PI/2])leaves(base,angle,pine?.77:.91,1.063,1,0,true)
 }else{
  const near=lod===0
  const top=new T.Vector3(pine?.015:-.024,pine?.91:.77,.013)
  limb(base,top,pine?.018:.021,.004,near?7:4)
  const count=near?(pine?11:8):(pine?4:2)
  for(let i=0;i<count;i++){
   const t=i/(count-1),angle=2.4*i
   const fork=base.clone().lerp(top,.42+t*.53)
   const reach=(pine?.222*(1-t):.225*(1-t*t))*(near?1:.19)
   const tip=fork.clone().add(new T.Vector3(cos(angle)*reach,near?(pine?.042:.126):.031,sin(angle)*reach))
   if(near)limb(fork,tip,.009-.004*t,.0025,4)
   const w=near?(pine?.43-.16*t:.5+.055*sin(4*i)):(pine?.72-.33*t:.88-.13*t)
   const h=near?(pine?.19-.03*t:.37):(pine?.25:.46)
   tip.y=Math.min(1-h,tip.y-h*.34)
   const shade=.76+.24*t
   leaves(tip,angle+PI/2,w,h,shade,near?-.07:.04)
   leaves(tip,angle,w*.9,h*.97,shade,.065)
  }
 }
 const crown=new T.BufferGeometry()
 crown.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 crown.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 crown.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 crown.setIndex(indices)
 return {crown,bark:wood.length?mergeGeometries(wood):null}
}

export function createTrees(breeze){
 const map=new T.TextureLoader().load('assets/textures/tree.webp')
 map.colorSpace=T.SRGBColorSpace
 const foliage=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.34,side:T.DoubleSide})
 breeze?.(foliage,.013)
 const bark=new T.MeshLambertMaterial({color:0x685140})
 const models=[false,true].map(pine=>[0,1,2].map(lod=>prototype(pine,lod)))
 const o=new T.Object3D(),color=new T.Color()
 return (group,points,lod)=>{
  const stands=[[],[]]
  for(const p of points)stands[Number(p.kind==='pine')].push(p)
  stands.forEach((stand,pine)=>{
   if(!stand.length)return
   const model=models[pine][lod]
   const canopy=new T.InstancedMesh(model.crown,foliage,stand.length)
   const trunks=model.bark&&new T.InstancedMesh(model.bark,bark,stand.length)
   stand.forEach(({x,y,z,h,kind,seed,scale=1},i)=>{
    const width=h*scale*(kind==='street'?.76:1)*(.88+.22*seed)
    o.position.set(x,y,z)
    o.rotation.y=seed*2*PI
    o.scale.set(width,h,width)
    o.updateMatrix()
    canopy.setMatrixAt(i,o.matrix)
    trunks?.setMatrixAt(i,o.matrix)
    // The source photograph is yellow-green. Cool conifers and vary
    // deciduous leaf colour independently of each instance's rotation.
    const tint=(seed*17)%1
    if(pine)color.setRGB(.27+.15*tint,.58+.19*tint,1.25)
    else color.setRGB(.54+.45*tint,.78+.26*tint,.72+.35*tint)
    canopy.setColorAt(i,color)
   })
   canopy.castShadow=lod===0
   group.add(canopy)
   if(trunks){
    trunks.castShadow=lod===0
    trunks.receiveShadow=true
    group.add(trunks)
   }
  })
 }
}
