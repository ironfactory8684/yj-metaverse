import test from 'node:test'
import assert from 'node:assert/strict'
import {network} from '../../src/map/graph.js'
import {roadSurface,drive} from '../../src/player/steering.js'

const surface=roadSurface(network([
 ['main','',10,0,0,[[-100,0],[0,0],[100,0]]],
 ['side','',10,0,0,[[0,-100],[0,0],[0,100]]]
]).edges)
for(const sign of [-1,1]){
 test('smooth right-angle turn '+sign,()=>{
  for(const speed of [6,9,12,15]){
   const pose={x:-speed-1,z:2*sign,yaw:0,wheel:0}
   let v=speed
   for(let i=0;i<240;i++){
    const before={...pose}
    v=drive(pose,surface,v,sign*pose.yaw<1.47?sign:0,1/60)
    assert.ok(Math.hypot(pose.x-before.x,pose.z-before.z)<=speed/60+.001)
    assert.ok(Math.abs(pose.yaw-before.yaw)<.05)
   }
   assert.equal(pose.road.e.name,'side')
   assert.ok(sign*pose.z>15)
  }
 })
}
test('steering is stable at different frame rates',()=>{
 const offsets=[20,30,60,120].map(hz=>{
  const p={x:-65,z:0,yaw:0,wheel:0}
  for(let i=0;i<hz*2;i++)drive(p,surface,16,i<hz*.4?1:0,1/hz)
  assert.ok(Math.abs(p.wheel)<.001&&Math.abs(p.yaw)<.001)
  return p.z
 })
 assert.ok(Math.max(...offsets)-Math.min(...offsets)<.01)
})
