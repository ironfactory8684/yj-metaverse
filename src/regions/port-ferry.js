import {voyageAt} from '../transport/ferry-route.js'
import * as T from 'three'
import {cityNight} from '../environment/city-lights.js'
import {floatingParts} from '../ocean/floating.js'

// A drive-through car ferry. Dimensions in metres, relative to the low-water deck.
export function carFerry(parent){
 const {group,put,finish}=floatingParts(parent)
 const dock=voyageAt(0)
 group.position.copy(dock.p);group.rotation.y=dock.yaw
 const white=0xe9ede9,blue=0x3482a8,red=0xb84d3d,steel=0x35474c
 // Longitudinal stations taper the hull at both loading ramps.
 const stations=[[-24,6.1],[-20,7.8],[-15,8.1],[15,8.1],[20,7.8],[24,6.1]]
 function strake(bottom,top,lower,upper,color){
  const points=[],indices=[]
  for(const [z,w] of stations){
   const n=points.length/3
   points.push(-w*lower,bottom,z,w*lower,bottom,z,-w*upper,top,z,w*upper,top,z)
   if(n)for(const [a,b] of [[0,2],[3,1],[2,3],[1,0]]){
    indices.push(n+a-4,n+b-4,n+a,n+a,n+b-4,n+b)
   }
  }
  const n=points.length/3-4
  for(const i of [0,n])indices.push(i,i+1,i+2,i+2,i+1,i+3)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(indices)
  const hull=new T.Mesh(g,new T.MeshStandardMaterial({color,flatShading:true,side:T.DoubleSide}))
  hull.castShadow=hull.receiveShadow=true
  group.add(hull)
 }
 strake(-2.8,-.97,.79,.96,0x492f33)
 strake(-.97,.35,.96,1,blue)
 strake(.35,.46,1,1,0x506969)
 const rod=new T.CylinderGeometry(.5,.5,1,7)
 function beam(a,b,w,color=white){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),m=p.lerp(q,.5)
  const o=new T.Mesh(rod,paint(color))
  o.position.copy(m);o.scale.set(w,v.length(),w)
  o.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,v.normalize())
  group.add(o)
 }
 const paints=new Map()
 function paint(c){
  if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c}))
  return paints.get(c)
 }
 const lettering=document.createElement('canvas')
 lettering.width=512;lettering.height=128
 const ctx=lettering.getContext('2d')
 ctx.fillStyle='#e9ede9';ctx.fillRect(0,0,512,128)
 ctx.fillStyle='#182937';ctx.font='bold 78px sans-serif';ctx.textAlign='center'
 ctx.fillText('세 종 1 호',256,94)
 const map=new T.CanvasTexture(lettering)
 map.colorSpace=T.SRGBColorSpace
 const badge=new T.MeshStandardMaterial({map})
 const arch=new T.TorusGeometry(1.57,.15,7,28,Math.PI)
 const fender=new T.TorusGeometry(.44,.14,8,24).rotateY(Math.PI/2)
 const ring=new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2)
 for(const d of [-1,1]){
  const board=new T.Mesh(new T.PlaneGeometry(5.05,1.36),badge)
  board.position.set(d*7.09,1.16,20.65)
  board.rotation.y=d*(Math.PI/2-.22)
  group.add(board)
  beam([d*4.18,5.89,22],[d*1.54,6.34,22],.18)
  beam([d*1.54,6.34,22],[0,7.73,22],.12)
  for(let j=0;j<8;j++){
   const z=6.52+j*.77
   beam([d*8.18,4.57-j*.55,z],[d*8.18,5.57-j*.55,z],.067)
  }
  const x=d*7.45
  put(d*8.12,-.12,0,.24,.21,34,red)
  for(const z of [-14,-9,-4,2,8,13]){
   put(d*8.28,-.24,z,1,1,1,0x202427,0,fender)
   put(d*8.24,.29,z,.07,.62,.07,0x484a4b)
  }
  for(let j=0;j<6;j++)put(d*4.97,.57,24.3+j*.64,.32,.07,.62,j%2?0x252a29:0xf0b429)
  put(x,1,0,.92,1.1,34,white)
  for(const s of [-1,1]){
   put(d*5.28,.49,s*20,.13,.025,7,0xeec43f)
   put(d*7.05,1.14,s*20,.32,1.47,7.2,white,s*d*.22)
  }
  for(let j=-17;j<=17;j+=1.3)put(x,1.94,j,.058,.92,.058,white)
  for(const y of [1.8,2.36])put(x,y,0,.07,.065,34,white)
  // Stair towers and open span over the vehicle lane.
  put(x,2.48,0,1.23,4.12,13,white)
  for(let j=-5;j<=5;j+=2){
   put(d*8.08,2.39,j,.065,1.74,.98,steel)
   put(d*8.13,3.26,j,.08,1,1,steel,0,ring)
  }
  for(let j=0;j<15;j++)put(x,.55+j*.277,12.12-j*.39,1.58,.18,.42,0x46665d)
  beam([d*8.18,1.55,12.35],[d*8.18,5.57,6.55],.085)
  for(const s of [-1,1]){
   beam([x,4.56,s*2.55],[d*3.74,7.85,s*2.55],.62)
   beam([x,5.65,s*2.55],[d*3.74,8.94,s*2.55],.074)
   beam([d*3.7,11.2,s*2.4],[d*1.87,13.28,s*1.2],.22)
  }
  for(let j=0;j<13;j++)put(d*(7.6-j*.31),4.64+j*.255,0,.34,.18,4.99,white)
  beam([d*6,.52,22],[d*4.28,5.89,22],.46)
  beam([d*4.28,5.89,22],[0,6.4,22],.34)
  for(let j=-6;j<=6;j++)put(x,5.02,j,.06,1,.06,white)
  put(x,5.55,0,.07,.068,13,white)
 }
 const crest=new T.Mesh(arch,paint(white))
 crest.position.set(0,6.35,22);group.add(crest)
 put(0,8.03,22,.12,3.52,.12,white)
 for(const d of [-1,1]){
  for(let j=0;j<11;j++)put(d*4.04,8.59,j*.57-2.85,.05,1.1,.05,white)
  for(const y of [8.42,8.75,9.09])put(d*4.04,y,0,.06,.05,6.06,white)
  for(let j=0;j<9;j++)put(d*(7.55-j*.46),5.04+j*.42,2.55,.061,1.11,.061,white)
  for(let j=0;j<9;j++)put(d*7.6,1.77,-7.3-j*1.07,.15,.2,.62,0x205e88)
 }
 put(0,7.86,0,8.4,.48,6.4,white)
 put(0,8.62,0,5.64,1.21,4.25,white)
 put(0,9.91,0,6.31,1.47,4.78,0x183b4b)
 put(0,10.82,0,7.88,.38,5.91,white)
 for(const s of [-1,1]){
  for(let i=-3;i<=3;i++)put(i,9.9,s*2.42,.085,1.53,.095,white)
  for(let i=-2;i<=2;i++)put(s*3.18,9.9,i,.085,1.53,.085,white)
  for(let j=-4;j<=4;j++)put(j,8.53,s*3.14,.06,1,.06,white)
  put(0,9.04,s*3.14,8.38,.06,.065,white)
 }
 put(0,13.57,0,6.24,1.85,5.23,0xf06132,0,new T.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2))
 put(0,15,0,.14,6.2,.14,white)
 put(0,16.2,0,2.8,.1,.12,steel)
 put(0,15.34,0,.39,.22,2.8,white)
 put(0,.42,25.82,10.5,.22,3.9,blue)
 for(let i=-5;i<=5;i++)put(i,.55,25.82,.08,.045,3.85,0xadb8ac)
 // Coach parked in the port lane.
 put(-2.15,1.99,7,2.58,2.68,10.45,0xe5e9d9)
 put(-2.15,2.56,7,2.62,1.21,10.49,0x233741)
 put(-2.15,1.22,7,2.61,.49,10.48,0x39746f)
 const tyre=new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2)
 for(const z of [3.8,10.4])put(-2.15,.95,z,2.67,1,1,0x282929,0,tyre)
 for(let i=0;i<6;i++)put(-2.15,2.55,2.6+i*1.65,2.65,1.24,.065,white)
 // A single emissive batch is also captured by the water mirror.
 const lights=[]
 for(const d of [-1,1]){
  for(let j=-2;j<=2;j++)lights.push([d*3.17,9.9,j+.48,.04,1.14,.77,0xffcc85])
  for(let j=-3;j<3;j++)lights.push([j+.5,9.9,d*2.41,.81,1.14,.04,0xffdc99])
  for(let j=-5;j<=5;j+=2)lights.push([d*8.16,2.77,j,.05,.64,.78,0xffda88])
  for(let j=-16;j<=16;j+=4)lights.push([d*7.45,2.37,j,.18,.12,.19,0xfff2cf])
  lights.push([d*3.81,11.07,0,.29,.29,.29,d>0?0x29fc9c:0xff3228])
 }
 lights.push([0,18.18,0,.24,.33,.24,0xffefda])
 const glow=new T.MeshBasicMaterial({toneMapped:false})
 glow.onBeforeCompile=s=>{
  s.uniforms.cityNight=cityNight
  s.fragmentShader='uniform float cityNight;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb=mix(vec3(.018,.05,.067),diffuseColor.rgb*1.8,cityNight);
  `)
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),glow,lights.length)
 lights.forEach(([x,y,z,w,h,l,c],i)=>{
  batch.setMatrixAt(i,new T.Matrix4().makeScale(w,h,l).setPosition(x,y,z))
  batch.setColorAt(i,new T.Color(c))
 })
 group.add(batch)
 finish(true)
 return group
}
