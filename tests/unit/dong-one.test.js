import test from 'node:test'
import assert from 'node:assert/strict'
import {dongOneHall} from '../../src/landmarks/dong-one-hall.js'

test('Yeongjong 1-dong lobby connects to all rooms and seating',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 const targets=[
  [[-6.25,-1],[0,-.25],[6.25,-1],[-6.25,5]],
  [[0,9],[-4.25,6],[4,4]],
  [[-6,1],[-2,1],[2,1],[6,1]],
  [[-6.25,-1],[0,-1],[6.25,-1],[-3.75,5],[3.75,5]],
  [[-4.75,3.25],[4.75,3.25]],
  [[-3,0],[6.5,3.5]]
 ]
 for(const n of [0,1,2,3,4,5]){
  const h=dongOneHall(n)
  assert.ok(h.free(n,0,8.15))
  const queue=[[0,8]],seen=new Set(['0,8'])
  for(const [x,z] of queue){
   for(const [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
    const key=a+','+b
    if(!seen.has(key)&&h.free(n,a,b)){queue.push([a,b]);seen.add(key)}
   }
  }
  for(const target of targets[n])assert.ok(seen.has(target.join(',')),n+'F '+target)
  for(const s of h.seats)assert.ok(queue.some(([x,z])=>Math.hypot(x-s.x,z-s.z)<1.4),n+'F '+s.x+','+s.z)
  if(n===1)assert.ok(h.free(n,0,9))
 }
})
