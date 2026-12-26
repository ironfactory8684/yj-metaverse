import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bmwSite,courses,lapLength,site,trackName,trackWidth} from '../../src/landmarks/bmw-layout.js'
import {network} from '../../src/map/graph.js'

const data=JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url)))
bmwSite(data)
const net=network(data.roads)
const inside=([x,z],ring)=>ring.reduce((hit,[a,b],i)=>{
 const [c,d]=ring.at(i-1)
 return (b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a?!hit:hit
},false)
test('the lap is closed, about 2.5 km, and stays inside the site',()=>{
 const lap=courses[0]
 assert.equal(lap[0],lap.at(-1))
 assert.ok(lapLength>2400&&lapLength<2600,String(lapLength))
 assert.ok(lap.every(p=>inside(p,site)))
})
test('no course runs through a building',()=>{
 const halls=data.buildings.filter(b=>b[2]==='bmw')
 assert.equal(halls.length,4)
 for(const [x,z] of courses.flat())for(const [,ring] of halls)for(const [a,b] of ring)assert.ok(Math.hypot(a-x,b-z)>trackWidth/2)
})
test('every course and pad is reachable from the visitor entrance and back',()=>{
 const gate=net.nearest(-1375,2990,e=>e.type==='service'&&e.name!==trackName)
 for(const e of net.edges.filter(e=>e.name===trackName)){
  assert.ok(net.route(gate,{e,s:0}));assert.ok(net.route({e,s:0},gate))
 }
})
