import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {network,project} from '../../src/map/graph.js'
import {refineRoads} from '../../src/map/district-roads.js'
import {extendSouth} from '../../src/regions/south.js'
import {gradeAirport,raised} from '../../src/airport/airport-roads.js'
import {rawHeight} from '../../src/terrain/island-dem.js'
import {initTerrain,terrainHeight} from '../../src/terrain/elevation.js'

const data=JSON.parse(readFileSync('assets/data/island.json'))
extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
refineRoads(data)
const net=network(data.roads)
gradeAirport(net.edges)
initTerrain(data,net)

test('N37E126 matches original HGT samples and interpolates across a Muui cell',()=>{
 // HGT columns start at 126°E, rows run south from 38°N.
 const sample=(col,row)=>rawHeight(...project(126+col/3600,38-row/3600))
 for(const [i,j,h] of [[1856,1823,237],[1518,2239,235],[1519,2239,234],[1518,2240,232],[1519,2240,231],[1518.5,2239.5,233]]){
  assert.ok(Math.abs(sample(i,j)-h)<1e-6)
 }
 assert.equal(sample(1604,2153),0) // offshore, -5 m in the source
 assert.equal(rawHeight(25000,20000),0)
})

test('airport, waterfront and custom Baegun geometry keep their own reference levels',()=>{
 for(const [x,z] of [[-4299,4584],[-5860,2415],[7111,-213],[1400,-400]]){
  assert.equal(terrainHeight(x,z),0,`unexpected relief at ${x},${z}`)
 }
 assert.ok(rawHeight(-4299,4584)>20)
 assert.ok(rawHeight(1400,-400)>230)
 assert.ok(net.edges.some(e=>raised(e)&&e.a.level===9))
})

test('public entrances and ferry boarding area stay on their model datum',()=>{
 for(const [x,z] of [[6080.9,-1030.4],[-8610,5094],[-8605,5140],[-4168,-1028]]){
  for(const dx of [-30,0,30])for(const dz of [-30,0,30])assert.equal(terrainHeight(x+dx,z+dz),0)
 }
})

test('southern extension retains Muui mountain relief',()=>{
 assert.ok(terrainHeight(-6924,12436)>100)
})

test('Yeongjong and southern roads have grades, including between distant graph nodes',()=>{
 const lengths=[0,0]
 let max=0,steepest
 for(const {a,b,length,bridge,name} of net.edges){
  if(bridge||a.level||b.level)continue
  const steps=Math.ceil(length/5),ds=length/steps
  let prev=terrainHeight(a.x,a.z)
  for(let i=1;i<=steps;i++){
   const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
   const h=terrainHeight(x,z),grade=Math.abs(h-prev)/ds
   assert.ok(Number.isFinite(grade))
   if(grade>.01)lengths[Number(z>8400)]+=ds
   if(grade>max){max=grade;steepest={name,x,z,grade}}
   prev=h
  }
 }
 assert.ok(lengths.every(m=>m>1000),JSON.stringify(lengths))
 assert.ok(max<=.1132,JSON.stringify(steepest))
})
