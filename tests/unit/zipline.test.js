import test from 'node:test'
import assert from 'node:assert/strict'
import {zipSample,zipAccess,cableY,duration,drop,launch,lineX,span} from '../../src/regions/zipline.js'
import {southern,extendSouth} from '../../src/regions/south.js'
import {walkable} from '../../src/player/walking.js'
import {readFileSync} from 'node:fs'

test('하나개 짚라인 가속, 케이블 높이, 제동과 정지',()=>{
 let last=zipSample(0)
 assert.deepEqual(last,zipSample(-1))
 assert.equal(last.speed,0)
 for(let i=1;i<=duration*60;i++){
  const p=zipSample(i/60)
  assert.ok(p.distance>last.distance&&p.y<last.y&&p.y>0)
  assert.ok(Math.abs(p.y+drop-cableY(p.z-launch))<1e-9)
  assert.ok(Math.abs(p.speed-last.speed)<.06)
  last=p
 }
 assert.equal(last.distance,span)
 assert.equal(last.speed,0)
 assert.deepEqual(last,zipSample(duration+10))
})
test('해변 출발, 착지 후 재탑승과 취소 시 보행 가능',()=>{
 const data=JSON.parse(readFileSync('assets/data/island.json'))
 extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
 const canWalk=walkable(data)
 const hana=southern.find(q=>q.key==='hanagae')
 assert.ok(zipAccess(hana.x,hana.z))
 assert.equal(zipAccess(0,0),undefined)
 for(const z of [launch+2,launch+span+2.4]){
  assert.ok(zipAccess(lineX,z))
  assert.ok(canWalk(lineX,z,0))
  assert.ok(canWalk(lineX-.5,z,0))
 }
})
