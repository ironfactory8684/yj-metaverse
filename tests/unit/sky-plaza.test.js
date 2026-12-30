import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {floorAt,walkable} from '../../src/player/walking.js'
import {fallsLocal} from '../../src/regions/falls-layout.js'
import {rideAt,shore,total} from '../../src/transport/rail.js'
import {breakwater,crossing,plazaBlocked,plazaTrees,roadside,spots} from '../../src/regions/sky-plaza-layout.js'
const canWalk=walkable(JSON.parse(readFileSync('assets/data/island.json')))

function walk(points){
 let y=floorAt(points[0].x,points[0].z)
 for(let i=1;i<points.length;i++){
  const [a,b]=[points[i-1],points[i]],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2)
  for(let j=0;j<=n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   assert.ok(canWalk(x,z,y),`blocked on leg ${i} at ${j}/${n}`)
   y=floorAt(x,z,y)
  }
 }
}
test('path from the square over the rails to the end of the breakwater and back',()=>{
 const way=[shore(950,-50),shore(1040,-44),shore(crossing,-30),shore(crossing+1,8),...breakwater.slice(0,-1),breakwater.at(-1)]
 walk(way);walk(way.reverse())
 const p=shore(1040,40)
 assert.equal(canWalk(p.x,p.z,.04),false,'harbour basin is water')
})
test('buildings and both cliffs are solid, their surroundings are not',()=>{
 for(const name of ['stage','lookout','cafe','theatre','pavilion','hut']){
  const s=spots[name],dz=name==='lookout'?-5:0
  assert.ok(plazaBlocked(s.x+dz*Math.sin(s.r),s.z+dz*Math.cos(s.r)),name)
 }
 for(const [d,b] of [[1252,-30],[1252,-56]]){const p=shore(d,b);assert.equal(canWalk(p.x,p.z,0),false)}
 for(const [d,b] of [[950,-50],[1140,-49],[1228,-50],[1101,-24]]){const p=shore(d,b);assert.ok(canWalk(p.x,p.z,0),d+','+b)}
})
test('rail bikes pass between the cliffs and clear every building and tree',()=>{
 const trees=plazaTrees()
 assert.ok(trees.length>250)
 for(let d=700;d<1400;d++)for(const at of [d,total-d]){
  const p=rideAt(at),f=fallsLocal(p.x,p.z)
  assert.equal(plazaBlocked(p.x,p.z),false)
  if(f&&Math.abs(f[0])<12)assert.ok(Math.abs(f[1])<3.2,'rail meets rock')
  for(const t of trees)assert.ok(Math.hypot(t.x-p.x,t.z-p.z)>2,'tree on the rails at '+d)
 }
 for(let d=725;d<1340;d+=5)assert.ok(roadside(d)<-15)
})
test('model kit holds every part and material the scene asks for',()=>{
 const file=readFileSync('assets/models/sky-plaza.glb')
 const kit=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
 const nodes=new Set(kit.nodes.map(n=>n.name)),source=readFileSync('src/regions/sky-plaza.js','utf8')
 for(const name of [...Object.keys(spots).filter(n=>n!=='pool'),'cliff-park','cliff-sea','boulder-0','boulder-1','boulder-2','signal','gate','arm','boat'])assert.ok(nodes.has(name),name)
 for(const {name} of kit.materials)assert.ok(new RegExp(`[ {,]${name}:`).test(source),name)
})
