import test from 'node:test'
import assert from 'node:assert/strict'
import {terraceShops,shopAt,shopPlan} from '../../src/regions/shop-layout.js'
test('Each terrace entrance targets only its own store from the pavement',()=>{
 assert.deepEqual(terraceShops.map(s=>s.name),['CU','자연도소금빵','달임빵'])
 for(const s of terraceShops){
  assert.equal(shopAt(s.x,-8.6),s)
  assert.equal(shopAt(s.x,-4),undefined)
  assert.equal(shopAt(s.x,-13),undefined)
 }
})
for(const {key} of terraceShops)test(key+' has a clear entrance and solid fixtures',()=>{
 const {depth,fixtures,clear}=shopPlan(key)
 assert.ok(clear(0,depth-.65))
 for(const [x,z] of fixtures)assert.equal(clear(x,z),false)
 for(let z=depth-.65;z>0;z-=.1)assert.ok(clear(key==='dalim'?1.4:0,z))
 assert.equal(clear(0,-depth),false)
 assert.equal(clear(3.4,0),false)
})
