import * as T from 'three'
import {lowWater} from './tide.js'

export function seaLife(ship){
 const flock=new T.Group()
 ship.add(flock)
 const birdCount=16,tmp=new T.Object3D()
 const plumage=new T.MeshLambertMaterial({side:T.DoubleSide})
 const bodies=new T.InstancedMesh(new T.SphereGeometry(1,9,6),plumage,birdCount*3)
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.1,.37,.06,-.13,.78,-.025,.14,.5,.02,.115,0,0,.14
 ],3))
 wing.setAttribute('color',new T.Float32BufferAttribute([1,1,1,.8,.84,.85,.02,.03,.045,.47,.51,.56,.96,.97,.97],3))
 wing.setIndex([0,1,4,1,3,4,1,2,3]);wing.computeVertexNormals()
 const wings=new T.InstancedMesh(wing,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),birdCount*2)
 bodies.frustumCulled=wings.frustumCulled=false
 flock.add(bodies,wings)
 const pivot=new T.Object3D()
 for(let i=0;i<birdCount*3;i++)bodies.setColorAt(i,new T.Color(i%3===2?0xe59424:0xfaf9f3))
 const points=new Float32Array(540*3),g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(points,3))
 const spray=new T.Points(g,new T.PointsMaterial({size:.095,color:0xe4faff,opacity:.72,transparent:true,depthWrite:false}))
 spray.frustumCulled=false;ship.add(spray)
 function update(time,power,back){
  const dir=back?-1:1
  for(let i=0;i<birdCount;i++){
   const a=i*2.4+time*(.32+.015*(i%6)),r=9+i%7*2.9
   pivot.position.set(Math.sin(a)*r,5.2+i%6*1.47+Math.sin(time*.9+i),Math.cos(a)*r+dir*(i%3-1)*15)
   // A pair glide alongside the bridge and bank away before reaching the bow.
   if(i<2)pivot.position.set((i?1:-1)*(5.2+Math.sin(a)*3),10.2+Math.sin(a*2)*2,dir*(-10+Math.cos(a)*7))
   pivot.rotation.set(.08*Math.sin(a),-a-Math.PI/2,.24*Math.sin(a),'YXZ')
   if(i<2)pivot.rotation.y=(back?Math.PI:0)+Math.sin(a)*.45
   pivot.updateMatrix()
   for(let j=0;j<3;j++){
    tmp.position.set(0,j?.065:0,[0,-.21,-.3][j]);tmp.rotation.set(0,0,0)
    tmp.scale.setScalar([.083,.066,.027][j]);tmp.scale.z=[.25,.078,.065][j]
    tmp.updateMatrix();bodies.setMatrixAt(i*3+j,tmp.matrix.premultiply(pivot.matrix))
   }
   const flap=.12+Math.sin(time*7.8+i)*(.34+.33*Math.sin(a*1.8))
   for(let j=0;j<2;j++){
    const side=j?1:-1
    tmp.position.set(0,.04,-.04);tmp.rotation.z=side*flap;tmp.scale.set(side,1,1)
    tmp.updateMatrix();wings.setMatrixAt(i*2+j,tmp.matrix.premultiply(pivot.matrix))
   }
  }
  wings.instanceMatrix.needsUpdate=bodies.instanceMatrix.needsUpdate=true
  spray.visible=power>.035
  if(!spray.visible)return
  for(let i=0;i<540;i++){
   const age=(time*(1.25+i%7*.08)+i*.618)%1
   const bow=i%3!==0
   const side=i%2?1:-1
   points[3*i]=side*((bow?7.6:4.3)+age*power*(2+i%9*.42))
   points[3*i+1]=lowWater+.12+power*age*(1-age)*(2+i%13*.51)
   points[3*i+2]=dir*((bow?-18:23)+age*(7+power*10)+Math.sin(i*7)*2)
  }
  g.attributes.position.needsUpdate=true
 }
 return {update,reset(){spray.visible=false}}
}
