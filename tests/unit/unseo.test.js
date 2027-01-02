import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {extendUnseo,forestTrees,inside,onDeck,pathDistance,deck,props} from '../../src/regions/unseo-layout.js'

const data=JSON.parse(readFileSync('assets/data/island.json')),extra=JSON.parse(readFileSync('assets/data/unseo.json'))
data.trails=[]
extendUnseo(data,extra)
test('every Unseo shop has its own bay on a street wall',()=>{
 const {spots}=extra.placed
 assert.equal(spots.length,extra.shops.length)
 assert.equal(new Set(spots.map(s=>[s.x.toFixed(1),s.z.toFixed(1),s.row].join())).size,spots.length)
 for(const s of spots)assert.ok(!data.buildings.some(([,r])=>inside(s.x+s.nx*1.5,s.z+s.nz*1.5,r)),s.name+' opens into a building')
 const gs=spots.find(s=>s.kind==='market')
 assert.ok(gs.w>15&&gs.row===0&&gs.nz>.8)
})
test('forest trees leave paths and water open',()=>{
 const trees=forestTrees(extra,data.buildings,data.roads)
 assert.ok(trees.length>1500)
 for(const t of trees){
  assert.ok(!data.ponds.some(r=>inside(t.x,t.z,r)))
  assert.ok(extra.paths.every(p=>pathDistance(t.x,t.z,p)>=2.69))
 }
 for(const [name,x,z,,r] of props)assert.ok(extra.paths.every(p=>pathDistance(x,z,p)>r),name+' stands on a path')
 assert.ok(onDeck(deck.x-4,deck.z)&&onDeck(deck.x+8,deck.z)&&!onDeck(deck.x-12,deck.z))
})
