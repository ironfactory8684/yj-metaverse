import test from 'node:test'
import assert from 'node:assert/strict'
import {healthHall} from '../../src/landmarks/health-hall.js'
import {health,annex} from '../../src/regions/coast-sites.js'
import {closestSeat} from '../../src/player/seats.js'

test('health centre entrances, consultation rooms and waiting seats are reachable',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 for(const site of [health,annex])for(let floor=0;floor<=site.levels;floor++){
  const hall=healthHall(site,floor)
  const free=(x,z)=>hall.free(floor,x,z)
  assert.ok(free(0,8.15))
  assert.ok(free(0,9.04))
  const queue=[[0,8]],seen=new Set(['0,8'])
  for(const [x,z] of queue){
   for(const [a,b] of [[x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]]){
    const key=a+','+b
    if(!seen.has(key)&&free(a,b)){queue.push([a,b]);seen.add(key)}
   }
  }
  if(!floor)continue
  const count=hall.title.split(' · ').length,width=site===health?33:44
  for(let i=0;i<count;i++){
   const center=width*((i+.5)/count-.5)
   assert.ok(queue.some(([x,z])=>Math.abs(x-center)<.6&&z===-3))
  }
  assert.ok(hall.seats.length)
  for(const seat of hall.seats){
   assert.ok(queue.some(([x,z])=>Math.hypot(x-seat.x,z-seat.z)<1.4&&closestSeat({hall},{x,z},()=>false)===seat))
  }
 }
})
