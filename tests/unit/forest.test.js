import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {network} from '../../src/map/graph.js'
import {refineRoads} from '../../src/map/district-roads.js'
import {extendSouth,relief} from '../../src/regions/south.js'
import {initTerrain,terrainHeight} from '../../src/terrain/elevation.js'
import {createForest} from '../../src/nature/forest.js'

const data=JSON.parse(readFileSync('assets/data/island.json'))
extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
refineRoads(data)
const net=network(data.roads)
initTerrain(data,net)
const forest=createForest(data,net)

test('hillside trees remain rooted, deterministic and confined to one tile',()=>{
 const west=forest(-25,11)
 for(const [i,j,min] of [[-25,11,350],[-17,29,600],[4,-9,150]]){
  const trees=forest(i,j)
  assert.ok(trees.length>=min&&trees.length<=1100)
  assert.deepEqual(new Set(trees.map(p=>p.kind)),new Set(['pine','broadleaf']))
  for(const {x,y,z,h,seed} of trees){
   assert.equal(Math.floor(x/420),i)
   assert.equal(Math.floor(z/420),j)
   assert.equal(y,Math.max(terrainHeight(x,z),relief(x,z)))
   assert.ok(h>5&&h<16&&seed>=0&&seed<1)
  }
 }
 assert.deepEqual(forest(-25,11),west)
})

test('bespoke Baegun, terminals, waterfront and open sea remain clear',()=>{
 for(const [i,j] of [[2,-1],[-11,10],[-14,5],[16,-1],[-19,0],[-31,23]]){
  assert.equal(forest(i,j).length,0,`${i},${j}`)
 }
})

test('slopes at the edge of the rotated airfield do not put trunks on the apron',()=>{
 for(let i=-24;i<0;i++)for(let j=-3;j<=19;j++){
  for(const {x,z} of forest(i,j)){
   const dx=x+5100,dz=z-3500
   assert.ok(Math.abs(.808*dx+.589*dz)>=3100||Math.abs(-.589*dx+.808*dz)>=3450)
  }
 }
})

test('a new road, trail and building clear only their immediate surroundings',()=>{
 const before=forest(-17,29)
 const [a,b,c]=[before[65],before[400],before[590]]
 const line=p=>[[p.x-50,p.z],[p.x+50,p.z]]
 const edge={a:{x:a.x-50,z:a.z},b:{x:a.x+50,z:a.z},width:12}
 const box=[[c.x-40,c.z-40],[c.x+40,c.z-40],[c.x+40,c.z+40],[c.x-40,c.z+40]]
 const edited=createForest({...data,trails:[...data.trails,line(b)],buildings:[...data.buildings,[10,box]]},
  {edges:[...net.edges,edge]})(-17,29)
 const remains=new Set(edited.map(p=>p.seed))
 assert.ok(edited.length<before.length&&edited.length>before.length*.75)
 assert.deepEqual(edited,before.filter(p=>remains.has(p.seed)))
 for(const p of edited){
  assert.ok(Math.abs(p.x-a.x)>50||Math.abs(p.z-a.z)>13)
  assert.ok(Math.abs(p.x-b.x)>50||Math.abs(p.z-b.z)>5)
  assert.ok(Math.abs(p.x-c.x)>46||Math.abs(p.z-c.z)>46)
 }
})
