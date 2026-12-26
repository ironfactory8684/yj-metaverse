import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inside,paradiseBlocked,paradiseSite} from '../../src/landmarks/paradise-layout.js'
import {entryNear,exitFrom,free,roomAt,rooms,seats} from '../../src/landmarks/paradise-interior-layout.js'

const reached=new Set(),queue=[[0,16]] // half-metre grid, from the lobby doors
while(queue.length){
 const [i,j]=queue.pop(),key=i+','+j
 if(reached.has(key)||!free(i/2,j/2))continue
 reached.add(key);queue.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])
}
const near=(x,z,r)=>[...reached].some(k=>{const [i,j]=k.split(',');return Math.hypot(i/2-x,j/2-z)<r})

test('every room can be walked to from the lobby',()=>{
 rooms.forEach((r,i)=>{assert.ok(free(r.x,r.z),r.label);assert.ok(near(r.x,r.z,.8),r.label);assert.equal(roomAt(r.x,r.z),i)})
})
test('every seat is within reach of the walkway',()=>{
 for(const s of seats)assert.ok(near(s.x,s.z,1.8),`${s.x},${s.z}`)
})
test('walls close the rooms',()=>{
 for(const [x,z] of [[0,13],[32,0],[-6,-40],[-32,-120],[32,-90],[0,-153],[75,-130]])assert.ok(!free(x,z),`${x},${z}`)
})
test('each room leads out to open ground beside its own building',()=>{
 const data=JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url)))
 paradiseSite(data)
 const rings=data.buildings.filter(b=>b[2]==='paradise')
 for(const r of rooms){
  const {x,z}=exitFrom(r.x,r.z)
  assert.ok(!paradiseBlocked(x,z)&&!rings.some(([,p])=>inside(x,z,p)),r.label)
 }
 for(const i of [0,3,5])assert.equal(entryNear(exitFrom(rooms[i].x,rooms[i].z)),rooms[i])
})
