import test from 'node:test'
import assert from 'node:assert/strict'
import {floorAt,walkable} from '../../src/player/walking.js'
import {halls} from '../../src/regions/baegun-layout.js'

const canWalk=walkable({buildings:[]})
test('용궁사 마당에서 미륵불과 대웅보전 양쪽 계단을 왕복한다',()=>{
 for(const [x,end,top] of [[2223.5,-749,46.24],[2243.5,-742.8,45.2],[2254.5,-742.8,45.2]]){
  let y=44
  for(const direction of [-1,1]){
   const start=direction<0?-735:end
   for(let i=0;i<=Math.round((-735-end)*10);i++){
    const z=start+direction*i/10
    assert.ok(canWalk(x,z,y))
    const next=floorAt(x,z,y)
    assert.ok(Math.abs(next-y)<.17)
    y=next
   }
   assert.equal(y,direction<0?top:44)
  }
 }
})
test('전각과 석축을 통과할 수 없다',()=>{
 for(const [x,z] of halls)assert.equal(canWalk(x,z,floorAt(x,z)),false)
 assert.equal(canWalk(2216,-741.1,44),false)
})
