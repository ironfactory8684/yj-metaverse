import test from 'node:test'
import assert from 'node:assert/strict'
import {routes,busAt} from '../../src/transport/bus-service.js'
for(const line of routes)test(line.number+' continuous loop and scheduled stops',()=>{
 const expected=({203:127,204:99,205:84,206:122})[line.number]
 if(expected)assert.equal(line.legs.length,expected)
 assert.ok(line.legs.length>=2)
 for(const leg of line.legs){
  const a=busAt(line,leg.start)
  assert.ok(leg.length>0&&Number.isFinite(a.x+a.z+leg.travel))
  assert.deepEqual(busAt(line,leg.start+7),a)
  assert.ok(!busAt(line,leg.start+9).stopped)
  const b=busAt(line,leg.start+line.duration-.01)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01)
 }
 const landmark=({203:'영종진공원',204:'왕산차고지'})[line.number]??'영종하늘도서관'
 if(expected)assert.ok(line.legs.some(l=>l.name===landmark))
 for(const l of line.legs)if(l.name.includes('3층'))assert.ok(l.points[0].y>8)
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

test('local fleet shares the station platform and skips non-boarding points',()=>{
 assert.equal(new Set(routes.map(r=>r.number)).size,38)
 const station=[]
 for(const route of routes)for(const leg of route.legs){
  assert.ok(!leg.name.includes('미정차'))
  if(leg.name.startsWith('영종역(하늘')){
   const p=busAt(route,leg.start)
   station.push([p.x,p.z])
  }
 }
 assert.equal(station.length,17)
 for(const p of station)assert.deepEqual(p,station[0])
})

import {arrivals} from '../../src/transport/bus-service.js'
test('station sign counts down to boarding and rolls over after departure',()=>{
 const services=routes.flatMap(route=>route.legs.filter(l=>l.name.startsWith('영종역(하늘')).map(leg=>({route,leg})))
 for(const {route,leg} of services){
  const p=busAt(route,leg.start)
  assert.ok(Math.hypot(p.x-2.7*Math.sin(p.angle)-2133,p.z+2.7*Math.cos(p.angle)+2489)<2)
  const at=dt=>(route.duration*10+leg.start+dt)*1000
  const read=dt=>arrivals(services,at(dt)).find(r=>r.number===route.number)
  assert.equal(read(-12.4).wait,13)
  assert.equal(read(1).wait,0)
  assert.ok(boarding(route,leg,at(1)))
  assert.equal(read(8.2).wait,route.duration/route.count-8)
  assert.equal(boarding(route,leg,at(8.2)),undefined)
 }
})
