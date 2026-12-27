import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {walkable,floorAt} from '../../src/player/walking.js'
import {track} from '../../src/transport/rail.js'
import {fallsDistance,fallsEntrance,fallsYaw,summit} from '../../src/regions/falls-layout.js'

test('walk from the park through the cliff to the sea rail and back',()=>{
 const canWalk=walkable(JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url))))
 const p=track(fallsDistance),c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 const point=(u,v)=>[p.x-u*c+v*s,p.z-u*s-v*c]
 let {x,z}=fallsEntrance
 assert.deepEqual([x,z],point(16,-12))
 assert.equal(fallsYaw,p.yaw)
 let y=floorAt(x,z)
 assert.ok(canWalk(x,z,y))
 function walk(u,v){
  const [a,b]=point(u,v),n=Math.ceil(Math.hypot(a-x,b-z)/.18)
  const dx=(a-x)/n,dz=(b-z)/n
  for(let i=0;i<n;i++){
   assert.ok(canWalk(x+dx,z,y))
   x+=dx
   assert.ok(canWalk(x,z+dz,y))
   z+=dz
   y=floorAt(x,z,y)
  }
 }
 walk(7,-12)
 assert.equal(canWalk(...point(7,-10.6),y),false)
 walk(-8,-12)
 assert.equal(y,summit)
 walk(-8,-8)
 walk(0,-8)
 walk(0,-6.2)
 assert.equal(canWalk(...point(0,-5.9),y),false)
 walk(0,-8)
 walk(-8,-8)
 walk(-8,-12)
 walk(16,-12)
 assert.ok(Math.abs(y)<.2)
})
