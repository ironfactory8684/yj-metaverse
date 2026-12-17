import test from 'node:test'
import assert from 'node:assert/strict'
import {reserveSeat,syncCars} from '../../server/car-seats.mjs'

function party(){
 return Array.from({length:5},(_,id)=>({id,state:{mode:id?'walk':'car',room:'world',x:id,y:0,z:0,yaw:0,speed:0}}))
}
test('three distinct passengers follow their driver until the driver exits',()=>{
 const people=party(),driver=people[0].state
 for(let i=1;i<=3;i++)assert.ok(reserveSeat(people[i],people,0,i,1))
 assert.ok(!reserveSeat(people[4],people,0,1,2))
 driver.x=40;driver.speed=11
 syncCars(people,new Set(people))
 for(const p of people.slice(1,4))assert.equal(p.state.x,40)
 driver.mode='walk'
 syncCars(people,new Set(people))
 for(const p of people.slice(1,4))assert.ok(!p.state.carSeat&&!p.state.sitting)
})
test('reject moving, distant, elevated and non-seat targets',()=>{
 const people=party(),driver=people[0].state
 const board=()=>reserveSeat(people[1],people,0,2,1)
 assert.ok(!reserveSeat(people[1],people,0,4,1))
 driver.speed=-3;assert.ok(!board())
 driver.speed=0;driver.y=9;assert.ok(!board())
 driver.y=0;driver.x=13;assert.ok(!board())
})
test('simultaneous reservations on different workers converge',()=>{
 const [d,a,b]=party()
 assert.ok(reserveSeat(a,[d,a],0,3,1))
 assert.ok(reserveSeat(b,[d,b],0,3,1))
 syncCars([b,d,a],new Set([b]))
 assert.ok(!b.state.carSeat)
 assert.equal(a.state.carSeat.seat,3)
})
