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
