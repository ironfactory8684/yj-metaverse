import test from 'node:test'
import assert from 'node:assert/strict'
import {park,point} from '../../src/regions/football.js'
import {approach,green,stopDistance,streets,cycle,busLength,clearance} from '../../src/regions/park-signals.js'
import {routes,busAt,journeyAt} from '../../src/transport/bus-service.js'

test('each approach holds the bumper before the stripe until green',()=>{
 for(const {axis,origin,slope,lines} of streets)for(const pair of lines)for(const dir of [1,-1]){
  const u=pair[dir===1?0:1]-dir*9,v=origin+slope*u
  const car={...point(park,axis?v:u,axis?u:v),l:2.44}
  const yaw=axis*Math.PI/2-park.r+(dir<0?Math.PI:0)
  assert.equal(stopDistance(car,yaw,axis*24),Infinity)
  for(const t of [20,23,24,47.99])assert.ok(Math.abs(stopDistance(car,yaw,t+axis*24)-(9-car.l-clearance))<1e-6)
 }
})

test('fleet waits at red, resumes on green, and keeps cabin and street in sync',()=>{
 let crossings=0
 for(const route of routes){
  assert.equal(route.duration/route.count%cycle,0)
  let waits=0
  for(const leg of route.legs){
   if(!leg.points.some(p=>Math.hypot(p.x-park.x,p.z-park.z)<300))continue
   let last
   for(let t=leg.start;t<leg.start+leg.travel+8;t+=.02){
    const p=busAt(route,t),light=approach(p,p.angle,busLength/2)
    if(last&&last.gap<.25&&last.line!==light?.line){
     assert.ok(green(last.axis,t),route.number+' crosses '+last.line+' at '+t)
     crossings++
    }
    last=light
   }
   for(const [j,run] of leg.runs.entries()){
    const departure=leg.runs[j+1]?.start
    if(!departure||departure-run.end<.1)continue
    const t=(run.end+departure)/2,p=busAt(route,t)
    const light=approach(p,p.angle,busLength/2)
    assert.ok(p.waitingForSignal&&!p.stopped)
    assert.ok(Math.abs(light.gap-clearance)<.01)
    assert.equal(green(light.axis,t),false)
    assert.deepEqual(p,busAt(route,departure-.01))
    assert.equal(green(light.axis,departure),true)
    const moving=busAt(route,departure+.5)
    assert.ok(Math.hypot(moving.x-p.x,moving.z-p.z)>.2)
    const ride=journeyAt({route,phase:96},(t-96)*1000)
    assert.ok(ride.waitingForSignal&&Math.hypot(ride.x-p.x,ride.z-p.z)<.001)
    waits++
   }
  }
  if(route.number==='204')assert.equal(waits,0)
  if(['203','205','206'].includes(route.number))assert.ok(waits>0)
 }
 assert.ok(crossings>14)
})
