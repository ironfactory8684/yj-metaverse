import test from 'node:test'
import assert from 'node:assert/strict'
import {tileRoof,brickwork} from '../../src/regions/hotteok.js'
import {hotteokTables,pierSurface,portWorld} from '../../src/regions/port-layout.js'

test('tiled eave keeps its size and faces the sky',()=>{
 const g=tileRoof({width:4.5,run:.9,rise:.4});g.computeBoundingBox()
 const {min,max}=g.boundingBox
 assert.ok(Math.abs(max.x-min.x-4.5)<1e-5&&Math.abs(max.z-.9)<1e-5&&min.y<-.35&&min.y>-.47)
 // Tile tops look up and the lips of each course stand upright; nothing faces down.
 const y=Array.from({length:g.attributes.normal.count},(_,i)=>g.attributes.normal.getY(i))
 assert.ok(y.every(v=>v>-1e-3)&&y.filter(v=>v>.2).length>=y.length*.45)
})
test('bricks stay inside the wall and never overlap in a course',()=>{
 const wall=brickwork(-1,1,0,1),rows=new Map()
 for(const [s,y,w,h] of wall){
  assert.ok(s-w/2>=-1-1e-9&&s+w/2<=1+1e-9&&y-h/2>=0&&y+h/2<=1)
  const k=y.toFixed(4);rows.set(k,[...(rows.get(k)||[]),[s-w/2,s+w/2]])
 }
 assert.ok(rows.size>10)
 for(const r of rows.values())for(let i=1;i<r.length;i++)assert.ok(r[i][0]>r[i-1][1])
})
test('walkers go round the hotteok tables',()=>{
 for(const [u,v] of hotteokTables)assert.equal(pierSurface(...portWorld(u,v)),false)
 assert.notEqual(pierSurface(...portWorld(135.6,7.2)),false)
})
