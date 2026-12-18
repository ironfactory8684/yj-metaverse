import test from 'node:test'
import assert from 'node:assert/strict'
import {yongyuHall,yongyuCenterHall} from '../../src/landmarks/yongyu-hall.js'
import {yongyuMap} from '../../src/regions/yongyu.js'
import {local} from '../../src/regions/football.js'
import {yongyu} from '../../src/regions/coast-sites.js'

test('Yongyu hall and village kitchen remain clear of the courtyard path',()=>{
 const data={roads:[],buildings:[]}
 yongyuMap(data)
 assert.equal(data.buildings.length,3)
 const entry={x:0,z:14}
 for(const [,p] of data.buildings){
  const corners=p.map(([x,z])=>local(yongyu,{x,z}))
  const xs=corners.map(p=>p.x),zs=corners.map(p=>p.z)
  assert.ok(entry.x<Math.min(...xs)||entry.x>Math.max(...xs)||entry.z<Math.min(...zs)||entry.z>Math.max(...zs))
 }
})
for(const build of [yongyuHall,yongyuCenterHall])test(build.name+' counters and seats are reachable',t=>{
 const previous=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
 for(const n of [1,2]){
  const hall=build(n)
  assert.ok(hall.free(n,0,8.15))
  const queue=[[0,8]],seen=new Set(['0,8'])
  for(const [x,z] of queue){
   for(const [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
    const key=a+','+b
    if(!seen.has(key)&&hall.free(n,a,b)){queue.push([a,b]);seen.add(key)}
   }
  }
  const targets=build===yongyuCenterHall?
   (n===1?[[0,9],[-10,2],[-4,6],[-6,2],[-2,2],[2,2],[6,2],[12,3]]:[[3,0],[15,8]]):
   n===1?[[0,9],[5.25,2.75],[5.25,8.75],[9,2],[15,2],[9,7],[15,7]]:[[4,4],[11,1]]
  for(const target of targets)assert.ok(seen.has(target.join(',')),n+'F '+target)
  for(const s of hall.seats)assert.ok(queue.some(([x,z])=>Math.hypot(x-s.x,z-s.z)<1.4))
 }
})
