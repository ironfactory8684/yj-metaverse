import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {network} from '../../src/map/graph.js'
import {refineRoads} from '../../src/map/district-roads.js'
import {seaBridges,crossings} from '../../src/transport/sea-bridges.js'
import {heightAt} from '../../src/airport/airport-roads.js'
import {locations} from '../../src/map/places.js'
const data=JSON.parse(readFileSync('assets/data/island.json'))
refineRoads(data)
const net=network(data.roads)
seaBridges(new T.Scene(),net)
for(const c of crossings)test(c.label+' continuous elevated road in both directions',()=>{
 const edges=net.edges.filter(e=>e.crossing===c)
 for(const dir of [-1,1]){
  const levels=edges.filter(e=>dir*(e.b.x-e.a.x)>0).map(e=>e.a.level)
  assert.ok(Math.max(...levels)>=c.top-1)
  assert.ok(Math.min(...levels)<1)
 }
 for(const e of edges)assert.ok(Math.abs(e.a.level-e.b.level)/e.length<.09)
 const dest=locations(net).find(p=>p.label===c.label)
 assert.ok(heightAt(dest.e,dest.s)>30)
})
