import test from 'node:test'
import assert from 'node:assert/strict'
import {routes,busAt} from '../../src/transport/bus-service.js'
for(const line of routes)test(line.number+' continuous loop and scheduled stops',()=>{
 assert.equal(line.legs.length,line.number==='205'?84:122)
 for(const leg of line.legs){
  const a=busAt(line,leg.start)
  assert.deepEqual(busAt(line,leg.start+7),a)
  assert.ok(!busAt(line,leg.start+9).stopped)
  const b=busAt(line,leg.start+line.duration-.01)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01)
 }
 assert.ok(line.legs.some(l=>l.name==='영종하늘도서관'))
 assert.ok(line.legs.some(l=>l.name.includes('인천공항T')&&l.points[0].y>8))
})

import {boarding,journeyAt} from '../../src/transport/bus-service.js'
for(const line of routes)test(line.number+' boarding windows and next arrivals including route wrap',()=>{
 for(const [i,leg] of line.legs.entries()){
  const now=(line.duration*200000+leg.start+3)*1000
  const trip=boarding(line,leg,now)
  assert.ok(trip)
  assert.equal(boarding(line,leg,now-4000),undefined)
  assert.equal(boarding(line,leg,now+6000),undefined)
  const p=journeyAt(trip,now)
  assert.equal(p.next,line.legs[(i+1)%line.legs.length])
  assert.ok(p.arrival>now)
  assert.equal(journeyAt(trip,p.arrival+10).i,(i+1)%line.legs.length)
  assert.notEqual(boarding(line,leg,now+1000*line.duration/line.count).room,trip.room)
 }
})
