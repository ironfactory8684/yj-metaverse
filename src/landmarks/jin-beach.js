import * as T from 'three'
import {beachHeight,beachStart,beachWidth,jinCoast,promenadeHeight,promenadeZ} from './jin-layout.js'
import {coastMap} from '../environment/coast-detail.js'

export function beachDetails({group,box,pole,rand}){
 const stone=new T.MeshStandardMaterial({roughness:.94,map:coastMap('concrete_floor_02'),flatShading:true})
 const temp=new T.Object3D()
 const palette=[0x605953,0xa49381,0x706c69,0xc9b7a1,0x484844,0x908374]
 // Vary the fracture planes between batches, keeping shared corners together.
 for(let k=0;k<5;k++){
  const g=new T.DodecahedronGeometry(1),p=g.attributes.position
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
   const r=.93+.23*Math.sin(17*x+7*y+3*z+k*13)
   p.setXYZ(j,(x+y*.24)*r,y*r,z*r)
  }
  g.computeVertexNormals()
  const rocks=new T.InstancedMesh(g,stone,1800)
  let n=0
  function add(x,y,z,r,flat){
   temp.position.set(x,y,z)
   temp.scale.set(r*(1+rand()*.44),r*flat,r*(.61+rand()*.48))
   temp.rotation.set(rand()*.41,rand()*6.28,rand()*.62-.31);temp.updateMatrix()
   rocks.setMatrixAt(n,temp.matrix)
   rocks.setColorAt(n++,new T.Color(palette[Math.floor(rand()*6)]).multiplyScalar(1.14+rand()*.35))
  }
  // Interlock two courses below the curb, stepping down to the beach.
  for(let i=0;i<125;i++){
   const x=-38+(i*5+k)*.184
   if(Math.abs(x+34)<2.4||Math.abs(x-68)<2.5||x>73)continue
   const z=promenadeZ(x)+2.35+rand()*1.68
   const y=promenadeHeight(x)*Math.max(0,(promenadeZ(x)+4-z)/1.76)
   add(x,y-.09,z,.36+rand()*.3,.72)
  }
  for(let i=0;i<260;i++){
   const x=-161+rand()*234,z=beachStart(x)+rand()**2*4.6
   if(x> -43&&z<promenadeZ(x)+2.22||Math.abs(x+35)<3||Math.abs(x-68)<3)continue
   const r=.09+rand()**2*(x> -30?.55:.38)
   add(x,beachHeight(x,z),z,r,.76)
  }
  for(let i=0;i<1400;i++){
   const x=-161+rand()*234,w=beachWidth(x)
   const t=i%3===0?rand()**2*.31:.38+.11*Math.sin(.14*x)+.38*rand()**2
   const z=beachStart(x)+t*w
   if(x> -43&&z<promenadeZ(x)+3.8)continue
   add(x,beachHeight(x,z)+.004,z,.018+rand()**5*.12,.45)
  }
  rocks.count=n;rocks.receiveShadow=true;rocks.castShadow=k<2
  group.add(rocks)
 }
 for(let i=16;i<=21;i++){
  const [x,z]=jinCoast[i-1],[u,v]=jinCoast[i],d=Math.hypot(u-x,v-z)
  const yaw=Math.atan2(z-v,u-x),c=Math.cos(yaw),s=Math.sin(yaw)
  const count=Math.ceil(d/2.16),len=d/count
  for(let j=0;j<count;j++){
   const a=x+c*j*len,b=z-s*j*len
   if(a< -38||a>78||Math.abs(a+34)<2.3||Math.abs(a-68)<2.25)continue
   const y=promenadeHeight(a)+.115,rise=promenadeHeight(a+c*len)-promenadeHeight(a)
   function part(t,h,off,w,height,depth,color,geo,tilt=0){
    box(a+c*t+s*off,y+h+rise*t/len,b-s*t+c*off,w,height,depth,color,yaw,Math.atan2(rise,len),geo,tilt)
   }
   part(len/2,.032,1.87,len+.03,.18,.36,0xb9b4a9)
   part(0,.16,1.87,.23,.08,.23,0x666763)
   for(let q=0;q<5;q++){
    const t=(q+.5)/5
    part(0,.18+t*.99,1.86+.125*Math.sin(t*Math.PI),.074,.23,.086,0x858886,undefined,.38*Math.cos(t*Math.PI))
   }
   for(let q=0;q<5;q++)part(len/2,.32+q*.211,1.86+.125*Math.sin((.14+q*.211)*Math.PI),len+.03,q===4?.074:.015,q===4?.074:.015,q===4?0xb3b5b2:0x575b5d)
   part(0,1.17,1.86,.13,.12,.13,0x767a7a,pole,Math.PI/2)
  }
 }
}
