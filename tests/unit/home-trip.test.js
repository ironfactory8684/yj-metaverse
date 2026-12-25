import test from 'node:test'
import assert from 'node:assert/strict'
import {bus,taxi,fare,skyCity} from '../../src/transport/home-trip.js'
test('T1 homecoming uses two distinct destinations and the scheduled 223 travel time',()=>{
 assert.equal(bus.name,'운서역')
 assert.equal(Math.round(bus.seconds/60),28)
 assert.equal(taxi.name,'국제업무단지(공항청사)')
 assert.equal(fare(taxi.meters),5200)
 assert.ok(taxi.meters<bus.meters)
})
test('daytime distance estimate changes at 135 m after the base distance',()=>{
 assert.equal(fare(1600),4800)
 assert.equal(fare(1735),4900)
 assert.equal(fare(1736),5000)
})
test('202 reaches Sky City across the timetable boundary',async()=>{
 const {busAt}=await import('../../src/transport/bus-service.js')
 const {line,start,seconds,meters}=skyCity
 assert.equal(line.number,'202')
 assert.equal(line.legs[busAt(line,start).i].name,'인천공항T1(1층13B)')
 assert.equal(line.legs[busAt(line,start+seconds+.01).i].name,'한라비발디')
 assert.equal(Math.round(seconds/60),30)
 assert.equal(fare(meters),14800)
})
