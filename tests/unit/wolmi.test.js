import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {route,voyageAt,duration} from '../../src/transport/ferry-route.js'

test('Ferry stops at both docks and retraces the same route',()=>{
 for(const reverse of [false,true]){
  assert.equal(voyageAt(0,reverse).power,0)
  assert.equal(voyageAt(duration,reverse).power,0)
 }
 for(let s=0;s<=duration;s++){
  assert.ok(voyageAt(s).p.distanceTo(voyageAt(duration-s,true).p)<.001)
 }
 const {p,yaw}=voyageAt(0)
 const x=p.x+33.6*Math.sin(yaw),z=p.z+33.6*Math.cos(yaw)
 assert.ok(Math.hypot(x-100.458,z+216.620)<.1)
 assert.deepEqual(voyageAt(duration).p.toArray(),[1730,0,1160])
})
test('Sampled ferry positions clear the mapped coastline',()=>{
 const {land}=JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url)))
 for(let i=0;i<=400;i++){
  const p=route.getPointAt(i/400)
  const x=7111.3+Math.cos(.136)*p.x-Math.sin(.136)*p.z
  const z=-212.9+Math.sin(.136)*p.x+Math.cos(.136)*p.z
  for(const poly of land){
   let inside=false
   for(let j=0;j<poly.length;j++){
    const [a,b]=poly[j],[u,v]=poly[(j+1)%poly.length]
    if((b<z)!==(v<z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
   }
   assert.equal(inside,false,'grounding at sample '+i)
  }
 }
})
