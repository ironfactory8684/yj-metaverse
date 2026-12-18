import test from 'node:test'
import assert from 'node:assert/strict'
import {officeHall,officePlans} from '../../src/landmarks/office-hall.js'

test('office visitors can reach all service desks, seating and the street exit',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 for(let n=0;n<=10;n++){
  const hall=officeHall(n)
  assert.ok(hall.free(n,0,8.15))
  if(n===1)assert.ok(hall.free(n,0,9.04))
  const queue=[[0,8]],seen=new Set(['0,8'])
  for(const [x,z] of queue){
   for(const [a,b] of [[x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]]){
    const key=a+','+b
    if(!seen.has(key)&&hall.free(n,a,b)){queue.push([a,b]);seen.add(key)}
   }
  }
  for(const seat of hall.seats){
   assert.ok(queue.some(([x,z])=>Math.hypot(x-seat.x,z-seat.z)<1.6),n+'F seat '+JSON.stringify(seat))
  }
  if(!officePlans[n])continue
  for(const name of officePlans[n].flat())assert.ok(hall.title.includes(name))
  const left=n===3?-16:-13,right=n===3?15:12.5
  const desks=[[right,n===4?-1:-2],[right,n===4?7:5.5]]
  if(n===4)desks.push([-1,-4])
  else if(n===5||n===7)desks.push([left,-3],[left,2.5],[left,7.5])
  else desks.push([left,-2],[left,5.5])
  for(const [x,z] of desks)assert.ok(seen.has(x+','+z),n+'F desk '+x+','+z)
 }
})
