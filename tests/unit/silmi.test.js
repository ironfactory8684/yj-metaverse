import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {extendSouth} from '../../src/regions/south.js'
import {walkable} from '../../src/player/walking.js'
import {tideAt,lowWater,highWater,crossingLevel} from '../../src/ocean/tide.js'
import {silmiPath,silmiWidth,silmiSections,silmiHeight,silmiExit,silmiBands} from '../../src/ocean/silmi.js'

const data=JSON.parse(readFileSync('assets/data/island.json'))
extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
const land=walkable(data)

test('Silmi sand connects both shores with an unbroken walk at low water',()=>{
 const crossing=data.crossings.find(([, ,kind])=>kind==='sand')
 assert.deepEqual(crossing,[silmiPath,silmiWidth,'sand'])
 let previous=0
 for(const {x,z} of silmiSections){
  const h=silmiHeight(x,z)
  if(h===undefined)assert.ok(land(x,z,0))
  else assert.ok(h>lowWater)
  assert.ok(Math.abs((h??0)-previous)<.2)
  previous=h??0
 }
})

test('Silmi mesh and walking height agree inside every walkable triangle',()=>{
 for(let i=1;i<silmiSections.length;i++){
  const a=silmiSections[i-1],b=silmiSections[i]
  const left=silmiBands(a),right=silmiBands(b)
  for(let j=1;j<4;j++){
   for(const tri of [[[a,left[j]],[a,left[j+1]],[b,right[j+1]]],[[a,left[j]],[b,right[j+1]],[b,right[j]]]]){
    const [x,z,y]=tri.reduce(([sx,sz,sy],[s,[v,h]])=>[sx+s.x/3,sz+v/3,sy+h/3],[0,0,0])
    const h=silmiHeight(x,z)
    if(h!==undefined)assert.ok(Math.abs(h-y)<1e-8)
   }
  }
 }
})

test('the crest submerges at closure and the ends remain above water',()=>{
 const lowest=silmiSections.reduce((a,b)=>a.y<b.y?a:b)
 assert.equal(lowest.y,crossingLevel)
 const close=tideAt(0).changeIn
 assert.ok(tideAt(close-1).level<lowest.y&&tideAt(close).level>=lowest.y)
 assert.ok(silmiBands(lowest).every(([,h])=>h<highWater))
 assert.ok(silmiHeight(-9113,9676)>highWater&&silmiHeight(-8863,9795)>highWater)
 assert.equal(silmiHeight(lowest.x,lowest.z+20),undefined)
})

test('retreats lead to opposite dry walkable shores',()=>{
 const island=silmiExit(-9100,9681),main=silmiExit(-8870,9790)
 assert.ok(island.x< -9100&&main.x> -8870)
 for(const {x,z} of [island,main]){
  assert.equal(silmiHeight(x,z),undefined)
  assert.ok(land(x,z,0))
 }
})
