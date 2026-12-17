import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gradeAirport,raised,section,heightAt} from '../../src/airport/airport-roads.js'
import {refineRoads} from '../../src/map/district-roads.js'
import {network} from '../../src/map/graph.js'
import {locations} from '../../src/map/places.js'
const data=JSON.parse(fs.readFileSync('assets/data/island.json'))
refineRoads(data)
const net=network(data.roads)
gradeAirport(net.edges)
for(const id of [1,2])test('Terminal '+id+' deck seams, approach grade and levels',()=>{
 const deck=net.edges.filter(e=>raised(e)&&e.name.includes('제'+id))
 assert.ok(deck.length>100)
 for(const e of deck){
  assert.ok(Math.abs(e.a.level-e.b.level)/e.length<.065)
  const next=e.b.links.find(l=>raised(l)&&!l.wrong)
  if(!next)continue
  const a=section(e.reverse),b=section(next)
  assert.ok(Math.hypot(a[0]+b[0],a[1]+b[1])<1e-7)
 }
 const places=locations(net).filter(p=>p.label.includes('제'+id+'터미널'))
 assert.deepEqual(places.map(p=>heightAt(p.e,p.s)),[0,9])
})
import {departures,world} from '../../src/airport/departure.js'
test('flat merge aprons and clear pedestrian routes on both decks',()=>{
 const ramps=net.edges.filter(raised).flatMap(e=>e.a.links.filter(l=>!raised(l)&&e.a.level===9))
 assert.ok(ramps.length>=8)
 for(const ramp of ramps)assert.equal(ramp.b.level,9)
 for(const p of departures(net.edges)){
  for(const u of [-120,-60,0,60,120]){
   const {a,b,right,facade}=p.bounds(u)
   assert.equal(a.e.platform,'inside')
   assert.equal(b.e.platform,'taxi')
   for(let v=right-1;v>facade+2;v-=.2){
    const {x,z}=world(p.site,u,v)
    assert.ok(p.floor(x,z)>=9)
   }
  }
 }
})
