import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {architecture} from '../../src/map/architecture.js'

const square=[[0,0],[0,20],[30,20],[30,0]]
function details(p,h,name){
 const faces=[]
 const batch={base:8,quad(a,b,c,d,color){
  faces.push({points:[a,b,c,d],color})
 }}
 architecture(batch,p,h,name,15)
 assert.equal(batch.base,8)
 return faces
}
test('facades project outwards for either footprint winding, above storefront signs',()=>{
 for(const p of [square,square.toReversed()]){
  const faces=details(p,32,'관광호텔')
  for(const {points} of faces)for(const [x,y,z] of points){
   assert.ok(y>4.03&&x>=-.63&&x<=30.63&&z>=-.63&&z<=20.63)
  }
  for(const [axis,value] of [[0,-.28],[0,30.28],[2,-.28],[2,20.28]]){
   assert.ok(faces.some(({points})=>points.every(q=>Math.abs(q[axis]-value)<1e-6)))
  }
  assert.ok(faces.some(({points})=>points.every(q=>Math.abs(q[2]+.62)<1e-6)))
 }
})

test('rooftop machinery stays within an L-shaped building and avoids narrow roofs',()=>{
 const shape=[[0,0],[0,9],[24,9],[24,25],[33,25],[33,0]]
 for(const p of [shape,shape.toReversed()]){
  const plant=details(p,20,'광장').flatMap(({points})=>points).filter(q=>q[1]>21)
  assert.ok(plant.length)
  for(const [x,,z] of plant)assert.ok(x>0&&x<33&&z>0&&z<25&&(z<9||x>24))
 }
 const narrow=[[0,0],[0,2],[40,2],[40,0]]
 assert.ok(!details(narrow,20).some(({points})=>points.some(q=>q[1]>21)))
 assert.deepEqual(details([[0,0],[1,1],[2,2]],20),[])
})

test('island detail stays within the triangle budget and contains no collapsed faces',()=>{
 const {buildings}=JSON.parse(readFileSync('assets/data/island.json'))
 const names=JSON.parse(readFileSync('assets/data/names.json'))
 let triangles=0
 const batch={quad(a,b,c,d){
  for(const [u,v] of [[b,c],[c,d]]){
   const x=u[0]-a[0],y=u[1]-a[1],z=u[2]-a[2]
   const i=v[0]-a[0],j=v[1]-a[1],k=v[2]-a[2]
   assert.ok(Math.hypot(y*k-z*j,z*i-x*k,x*j-y*i)>1e-8)
   triangles++
  }
 }}
 for(const [h,p] of buildings)architecture(batch,p,h,names[p[0].join(',')],Math.floor(Math.abs(p[0][0]+p[0][1]*7)))
 assert.ok(triangles>0&&triangles/buildings.length<150)
})
