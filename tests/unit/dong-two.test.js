import test from 'node:test'
import assert from 'node:assert/strict'
import {dongTwoHall} from '../../src/landmarks/dong-two-hall.js'

test('Yeongjong 2-dong lobby connects to all rooms and seating',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 const targets=[
  [[0,0],[-12,-3],[12,-3]],
  [[0,9],[-8,1],[-4,1],[0,1],[4,1],[8.5,6]],
  [[-3,1],[7.75,1],[-3,-6.5]],
  [[-6.5,1],[4.5,2]],
  [[-7.25,2.5],[0,2.5],[7.25,2.5]],
  [[0,-5],[-10,2],[10,2]]
 ]
 for(const n of [0,1,2,3,4,5]){
  const h=dongTwoHall(n)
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
