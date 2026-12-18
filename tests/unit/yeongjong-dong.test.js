import test from 'node:test'
import assert from 'node:assert/strict'
import {yeongjongDongHall} from '../../src/landmarks/yeongjong-dong-hall.js'

test('Yeongjong-dong lobby connects to all rooms and seating',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 const targets=[null,[[0,9],[-6,1],[8,1],[-19,-2],[16,1]],[[-21.5,3],[-11,3],[-.5,3],[12,3]],[[-18.5,4.5],[0,4],[5.5,3],[8.5,3],[14.5,3]]]
 for(const n of [1,2,3]){
  const h=yeongjongDongHall(n)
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
  if(n===3)assert.equal(h.seats.filter(s=>s.x< -10).length,100)
 }
})
