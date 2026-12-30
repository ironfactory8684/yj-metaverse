import * as T from 'three'
import {tideUniform} from '../ocean/tide.js'
import {floatingParts} from '../ocean/floating.js'
import {shoreMaterial} from '../ocean/shore-material.js'
import {approach,pier,craneBase,slipways} from './port-layout.js'

// Street metres. The cove dries between the ferry pier and the quay at low
// water. The far edge stays below the lowest tide, so no mesh border shows.
export const mudHeight=(u,v)=>-.5-.013*(Math.max(0,-62-v)+1.2*Math.max(0,u-92))
function mudflat(group){
 const nu=66,nv=44,pos=[],color=[],index=[]
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const u=-62+i*3,v=-22-j*4
  pos.push(u,mudHeight(u,v),v)
  color.push(.43,.40,.35)
  if(i<nu&&j<nv){
   const a=j*(nu+1)+i,b=a+nu+1
   index.push(a,a+1,b,b,a+1,b+1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 const mud=new T.Mesh(g,shoreMaterial())
 mud.receiveShadow=true;group.add(mud)
}

// Pale blue arched panels under a green wave rail, March 2026 street view.
function railing(box,frame,r,start,end){
 const blue=0x86b9dc,white=0xe4ecee,mint=0x8fcbb0
 const put=(d,y,w,h,t,c,roll=0)=>{
  const [x,z]=frame.at(start+d,r)
  box(x,y,z,w,h,t,c,frame.yaw,roll)
 }
 const count=Math.round((end-start)/3.8),step=(end-start)/count
 for(let i=0;i<=count;i++){
  put(i*step,.6,.13,1.2,.13,white)
  put(i*step,1.23,.2,.09,.2,white)
 }
 for(let i=0;i<count;i++){
  const d=i*step
  for(const y of [.17,.8])put(d+step/2,y,step,.055,.06,blue)
  const arch=t=>.24+.5*Math.sin(Math.PI*t),wave=t=>1.05+.09*Math.sin(2*Math.PI*t)
  for(const [f,n,h,c] of [[arch,6,.05,blue],[wave,6,.075,mint]])for(let k=0;k<n;k++){
   const a=f(k/n),b=f((k+1)/n),run=step/n
   put(d+(k+.5)*run,(a+b)/2,Math.hypot(run,b-a)+.02,h,h,c,Math.atan2(b-a,run))
  }
  for(let k=1;k<9;k++)put(d+step*k/9,(.17+arch(k/9))/2,.025,arch(k/9)-.17,.025,blue)
 }
}

function slips(group){
 const mat=new T.MeshStandardMaterial({color:0x6c6961,roughness:.95})
 for(const [[x,z],[u,v],width] of slipways){
  const span=Math.hypot(u-x,v-z),drop=2.1
  const ramp=new T.Mesh(new T.BoxGeometry(Math.hypot(span,drop),1.4,width),mat)
  ramp.rotation.set(0,-Math.atan2(v-z,u-x),-Math.atan2(drop,span),'YXZ')
  ramp.position.set((x+u)/2,-.72-drop/2,(z+v)/2)
  ramp.receiveShadow=true;group.add(ramp)
 }
}

function crane(box){
 const [x,z]=craneBase,blue=0x2c6eb0,dark=0x22476f
 box(x,.25,z,2.4,.5,2.4,0x969790)
 box(x,3.6,z,1.05,6.6,1.05,blue)
 box(x,7.1,z,1.7,.7,1.7,dark)
 // The jib points along the quay and carries a hoist under its tip.
 box(x+2.2,7.9,z,8.4,.95,.85,blue,-.32)
 box(x-1.5,8,z-.5,1.9,1.5,1.5,dark,-.32)
 box(x+5.5,7.2,z+1.1,.75,.6,.75,dark,-.32)
 box(x+5.5,5.7,z+1.1,.05,2.6,.05,0x2b2d30)
 box(x+5.5,4.35,z+1.1,.28,.36,.2,0xe5b63a)
}

const hull=new T.BoxGeometry()
for(let i=0,p=hull.attributes.position;i<p.count;i++){
 const bow=p.getX(i)>0,low=p.getY(i)<0
 p.setZ(i,p.getZ(i)*(bow?.16:1)*(low?.62:1))
 if(bow)p.setXYZ(i,low?.32:.5,low?-.5:.72,p.getZ(i))
}
hull.computeVertexNormals()
// [u, v, heading, hull colour, length]
export const moored=[
 [22,-88,.5,0xdb5c2c,7.4],[36,-110,-1.9,0xe9ecea,6.6],[8,-101,2.6,0x2d6f9e,6],
 [56,-151,1.2,0xe9ecea,8.2],[70,-181,-1.95,0x2d6f9e,7.4],[112,-142,.4,0xe9ecea,8],
 [128,-108,-.7,0xdb5c2c,7],[146,-88,-.7,0x2d6f9e,9]
]
class Grounded extends T.Group{
 // Low tide leaves the keel on the mud; the flood lifts it.
 updateMatrix(){
  this.position.y=Math.max(tideUniform.value,this.userData.bed+.45)
  super.updateMatrix()
 }
}
function boats(group){
 for(const [u,v,yaw,color,l] of moored){
  const holder=new Grounded()
  holder.userData.bed=mudHeight(u,v)
  holder.position.set(u,0,v);holder.rotation.y=yaw
  group.add(holder)
  const {group:body,put,finish}=floatingParts(holder)
  // The holder already follows the tide.
  body.updateMatrix=T.Object3D.prototype.updateMatrix
  const w=l*.3
  put(0,.12,0,l,1.05,w,color,0,hull)
  put(-l*.06,.62,0,l*.84,.09,w*.9,0xd8d5c7)
  for(const s of [-1,1])put(-l*.13,.76,s*w*.47,l*.72,.24,.09,0xf4f2e8)
  put(-l*.22,1.35,0,l*.25,1.45,w*.62,0xf4f2e8)
  put(-l*.22,1.65,0,l*.256,.5,w*.64,0x29404e)
  put(-l*.22,2.12,0,l*.31,.1,w*.76,color)
  put(-l*.3,3,0,.07,1.8,.07,0x6a7073)
  put(-l*.3,3.4,0,.07,.07,w*.7,0x6a7073)
  put(l*.2,.82,0,.7,.35,.8,0x3a6e8a)
  put(-l*.51,.55,0,.4,.9,.45,0x2b2f33)
  finish(true)
 }
}

export function portShore(group,box){
 mudflat(group);slips(group);crane(box);boats(group)
 for(const r of [-6.2,6.2])railing(box,pier,r,0,pier.length)
 railing(box,approach,-6.2,39,approach.length)
}
