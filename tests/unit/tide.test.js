import test from 'node:test'
import assert from 'node:assert/strict'
import {lowWater,highWater,crossingLevel,tideAt,tideUniform} from '../../src/ocean/tide.js'
import * as T from 'three'
import {floatingParts,gangway} from '../../src/ocean/floating.js'

const period=720000
test('each twelve-minute cycle starts at low water and turns after six minutes',()=>{
 const low=tideAt(0),high=tideAt(period/2)
 assert.equal(low.level,lowWater)
 assert.equal(high.level,highWater)
 assert.ok(low.rising&&low.open)
 assert.ok(!high.rising&&!high.open)
 assert.ok(tideAt(period/2-1).rising)
 assert.ok(!tideAt(period-1).rising)
 for(const t of [period/4,period*3/4])assert.ok(Math.abs(tideAt(t).level-(lowWater+highWater)/2)<1e-12)
})

test('Silmi countdown switches on the first millisecond crossing the level in both directions',()=>{
 const close=tideAt(0).changeIn
 const reopen=close+tideAt(close).changeIn
 assert.ok(close>0&&close<period/2&&reopen>period/2&&reopen<period)
 assert.equal(reopen+tideAt(reopen).changeIn,period+close)
 for(const t of [close,reopen]){
  const prev=tideAt(t-1),now=tideAt(t)
  assert.equal(prev.changeIn,1)
  assert.notEqual(prev.open,now.open)
  assert.equal(prev.open,prev.level<crossingLevel)
  assert.equal(now.open,now.level<crossingLevel)
 }
})

test('simulation depends only on shared time and leaves the shader uniform alone',()=>{
 const initial=tideUniform.value
 for(const t of [-1,0,1,174004,177062,542939,period-1]){
  assert.deepEqual(tideAt(t+period*2500000),tideAt(t))
  assert.deepEqual(tideAt(t+.75),tideAt(t))
 }
 for(let t=0;t<period;t+=101){
  const state=tideAt(t)
  assert.ok(state.level>=lowWater&&state.level<=highWater)
  assert.equal(state.open,state.level<crossingLevel)
  assert.ok(state.changeIn>0)
  assert.notEqual(tideAt(t+state.changeIn).open,state.open)
 }
 assert.equal(tideUniform.value,initial)
})

test('pontoon and gangway move together and stay attached to the quay',()=>{
 const scene=new T.Scene(),dock=floatingParts(scene)
 dock.put(3,-.76,4,4,.14,1,0xffffff)
 dock.finish()
 gangway(scene,0,-.1,0,3,-.76,4,2,0xffffff)
 const ramp=scene.children[1],initial=tideUniform.value
 try{
  for(const level of [lowWater,highWater,-1,lowWater]){
   tideUniform.value=level
   scene.updateMatrixWorld()
   const matrix=new T.Matrix4()
   dock.group.children[0].getMatrixAt(0,matrix)
   const deck=new T.Vector3().setFromMatrixPosition(matrix).applyMatrix4(dock.group.matrixWorld)
   const end=x=>new T.Vector3(x,0,0).applyMatrix4(ramp.matrixWorld)
   assert.ok(Math.abs(deck.y-level-.84)<1e-6)
   assert.ok(end(-.5).distanceTo(new T.Vector3(0,-.1,0))<1e-6)
   assert.ok(end(.5).distanceTo(deck)<1e-6)
  }
 }finally{tideUniform.value=initial}
})
