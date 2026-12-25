import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {addresses,districtAt,nameFaces,verifiedName} from '../../src/map/commerce.js'

test('verified names remain on their source footprints and districts',()=>{
 const names=JSON.parse(readFileSync('assets/data/names.json'))
 const {buildings}=JSON.parse(readFileSync('assets/data/island.json'))
 const found=new Set()
 for(const [,p] of buildings){
  const title=verifiedName(p)
  if(!title)continue
  assert.equal(title,names[p[0].join(',')])
  assert.equal(districtAt(...p[0]),p[0][0]<0?'unseo':'city')
  assert.ok(addresses.has(title))
  found.add(title)
 }
 assert.equal(found.size,7)
 assert.equal(verifiedName([[-697,-241]]),'버터플라이 시티')
 assert.equal(verifiedName([[-696,-241]]),undefined)
 assert.equal(districtAt(7220,-190),'port')
 assert.equal(districtAt(1400,-400),'')
})
test('faceted corners do not repeat a sign on every short panel',()=>{
 const ring=[[0,0],[0,30],[8,31],[22,31],[31,30],[31,0]]
 assert.deepEqual([...nameFaces(ring)],[0,2,4,5])
})
