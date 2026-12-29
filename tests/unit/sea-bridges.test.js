import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {network} from '../../src/map/graph.js'
import {refineRoads} from '../../src/map/district-roads.js'
import {seaBridges,crossings} from '../../src/transport/sea-bridges.js'
import {heightAt} from '../../src/airport/airport-roads.js'
import {locations} from '../../src/map/places.js'
import {at,gate,hipass,laneCentre,local,tollBodies,tollRoad} from '../../src/transport/toll-plaza.js'
import {skyPass,skyTollX} from '../../src/transport/cheongna-bridge.js'
import {girderDepth,stays} from '../../src/transport/incheon-bridge.js'
import {body,contact,safeSpeed} from '../../src/player/traffic-physics.js'
import {point} from '../../src/map/graph.js'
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

test('toll plaza keeps both roads open and every lane passable',()=>{
 const edges=net.edges.filter(tollRoad)
 assert.ok(Math.max(...edges.map(e=>e.width))>30)
 for(const side of [1,-1]){
  const near=u=>net.nearest(...at(u*side,18*side),e=>e.name==='인천대교고속도로'&&(local(e.b.x,e.b.z).u-local(e.a.x,e.a.z).u)*side>0)
  const path=net.route(near(-120),near(120))
  assert.ok(path?.every(e=>e.name==='인천대교고속도로'))
  // Ambient traffic may slow on the approach bend, but must never stop for an island.
  for(const e of edges)for(let s=0;s<e.length;s+=2){
   const car=body(point({e,s}),e.angle)
   assert.ok(safeSpeed(car,tollBodies,25)>30/3.6)
  }
  for(let lane=1;lane<=7;lane++)for(let u=-26;u<=26;u+=2){
   const [x,z]=at(u,side*laneCentre(lane)),car=body({x,z},gate.angle)
   assert.ok(!tollBodies.some(b=>contact(car,b)))
   const road=net.nearest(x,z,tollRoad),q=point(road)
   assert.ok(Math.hypot(q.x-x,q.z-z)<road.e.width/2-.95,'lane '+lane+' at '+u)
  }
 }
 assert.deepEqual(hipass,[1,2,5,7])
 assert.ok(!data.buildings.some(([,p])=>p.some(([x,z])=>Math.abs(local(x,z).u)<12&&Math.abs(local(x,z).v)<30)))
})
test('Incheon Bridge structure follows the published spans',()=>{
 assert.equal(stays.length*8,208)
 assert.ok(stays.at(-1)[0]<400&&stays.at(-1)[1]<=340)
 assert.ok(girderDepth(967)>7.9&&girderDepth(1039.5)<3)
 assert.equal(girderDepth(-967),girderDepth(967))
})

test('both Yeongjong levels connect the island and airport toll lanes in both directions',()=>{
 const yj=crossings.find(c=>c.key==='yeongjong')
 for(const side of [1,-1]){
  const near=(x,z,w)=>net.nearest(x,z,e=>e.width===w&&e.name===yj.road&&(e.b.x-e.a.x)*side>0)
  const west=near(4000,-3800,14.8),east=near(13600,-8440,21)
  for(const width of [11.4,7.9]){
   const mid=near(7350,-6130,width)
   for(const [a,b] of [[west,mid],[mid,east]]){
    const route=side>0?net.route(a,b):net.route(b,a)
    assert.ok(route?.length&&route.every(e=>e.name===yj.road&&!e.wrong))
   }
  }
  for(let x=6500;x<8530;x+=50){
   const z=-6130-(x-7350)*.4
   const levels=[11.4,7.9].map(w=>{const {e,s}=near(x,z,w);return heightAt(e,s)})
   assert.ok(levels[0]-levels[1]>9,'rail and road clearance at '+x)
  }
 }
})

test('Cheongna smart toll charges once per forward passage on either carriageway',()=>{
 const sky=crossings.find(c=>c.key==='sky')
 for(const sign of [1,-1]){
  const e=net.edges.find(e=>e.crossing===sky&&(e.b.x-e.a.x)*sign>0&&(e.a.x-skyTollX)*(e.b.x-skyTollX)<0)
  const pass=skyPass(),events=[]
  const move=(a,b)=>pass.cross(e,skyTollX+sign*a,skyTollX+sign*b,text=>events.push(text))
  move(2,-2)
  assert.equal(events.length,0)
  move(-2,0);move(0,1);move(1,-1);move(-1,1)
  assert.equal(events.length,1)
  move(1,125);move(-5,2)
  assert.equal(events.length,2)
 }
})
