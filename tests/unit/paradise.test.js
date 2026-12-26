import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hotel,inside,lobby,paradiseBlocked,paradiseSite,paradiseViews,parts,place} from '../../src/landmarks/paradise-layout.js'

const data=JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url)))
const before=data.buildings.length
paradiseSite(data)
const rings=data.buildings.filter(b=>b[2]==='paradise')
const blocked=(x,z)=>paradiseBlocked(x,z)||rings.some(([,p])=>inside(x,z,p))

test('every mapped footprint is found and tagged once',()=>{
 assert.equal(Object.keys(parts).length,9)
 assert.equal(rings.length,9+7)
 assert.equal(data.buildings.length,before-4+7)
})
test('street-level cameras stand in the open',()=>{
 for(const [x,h,z,,,name] of paradiseViews.slice(1))if(h<10)assert.ok(!rings.some(([,p])=>inside(x,z,p)),name)
})
test('arrival court, canopy lanes and covered square stay walkable',()=>{
 for(let v=1;v<48;v+=2)assert.ok(!blocked(...place(0,v)),'court '+v)
 for(let i=0;i<=40;i++){
  const t=i/40,path=t<.5?[-3704-6*t*2,5785+55*t*2]:[-3710+34*(t*2-1),5840+68*(t*2-1)]
  assert.ok(!blocked(...path),'square '+path)
 }
 assert.ok(blocked(...place(1,70)));assert.ok(inside(...place(0,-3),lobby));assert.ok(hotel.a<0)
})
