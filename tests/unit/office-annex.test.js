import test from 'node:test'
import assert from 'node:assert/strict'
import {officeAnnexHall} from '../../src/landmarks/office-annex-hall.js'

test('annex corridor reaches both openings, counters, seats and street exit',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 for(let n=1;n<=3;n++){
  const hall=officeAnnexHall(n)
  assert.ok(hall.free(n,0,8.15))
  const queue=[[0,8]],seen=new Set(['0,8'])
  for(const [x,z] of queue){
   for(const [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
    const key=a+','+b
    if(!seen.has(key)&&hall.free(n,a,b)){queue.push([a,b]);seen.add(key)}
   }
  }
  const targets=n===1?[[0,9],[0,-2]]:[[-1.5,-2.75],[-2,-5],[1,0],[5.5,0]]
  for(const target of targets)assert.ok(seen.has(target.join(',')),n+'F '+target)
  for(const s of hall.seats)assert.ok(queue.some(([x,z])=>Math.hypot(x-s.x,z-s.z)<1.4))
  if(n>1)assert.ok(!hall.free(n,4,7))
 }
})
