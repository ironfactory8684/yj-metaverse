import test from 'node:test'
import assert from 'node:assert/strict'
import {rideAt,total,leg,track,stops} from '../../src/transport/rail.js'
import {readFileSync} from 'node:fs'

test('5.6 km ride follows land continuously and returns on the second track',()=>{
 const {land}=JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url)))
 const island=land.find(r=>r.some(([x,z])=>Math.hypot(x-6785,z-191)<2))
 let prev=rideAt(0),metres=0
 for(let d=0;d<=total;d++){
  const p=rideAt(d)
  let inside=false
  for(let i=0,j=island.length-1;i<island.length;j=i++){
   const [a,b]=island[i],[c,e]=island[j]
   if((b>p.z)!==(e>p.z)&&p.x<(c-a)*(p.z-b)/(e-b)+a)inside=!inside
  }
  assert.ok(inside,'offshore at '+d)
  const step=Math.hypot(p.x-prev.x,p.z-prev.z)
  if(d)assert.ok(step>.9&&step<1.1,'discontinuity at '+d)
  metres+=step;prev=p
 }
 assert.ok(Math.abs(metres-5600)<.1)
 for(const [d] of stops){
  assert.ok(d>=0&&d<=leg)
  const a=rideAt(d),b=rideAt(total-d),m=track(d)
  assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-4)<.001)
  assert.ok(Math.hypot((a.x+b.x)/2-m.x,(a.z+b.z)/2-m.z)<.001)
 }
})

import {reserve,interval,duration,trip} from '../../src/transport/timetable.js'
test('four seats per train, overflow, cancellation and departure boundary',()=>{
 const tickets=[]
 for(let i=0;i<5;i++)tickets.push(reserve(1234,tickets))
 assert.deepEqual(tickets.map(t=>t.seat),[0,1,2,3,0])
 assert.equal(tickets[4].depart,1234+interval)
 const [cancelled]=tickets.splice(1,1)
 assert.deepEqual(reserve(1235,tickets),cancelled)
 assert.equal(tickets[0].depart,1234)
 assert.deepEqual(reserve(9000,tickets,1234),cancelled)
 assert.equal(reserve(9000,tickets,999),null)
 assert.deepEqual(reserve(9000,tickets),{depart:9000,seat:0})
})
test('automatic round trip is continuous and brakes at station',()=>{
 let last=0
 for(let t=0;t<=duration;t+=100){
  const {distance,speed}=trip(t)
  assert.ok(distance>=last&&distance-last<=.901&&speed>=0&&speed<=9)
  last=distance
 }
 assert.equal(trip(duration/2).distance,2800)
 assert.deepEqual(trip(duration),{distance:total,speed:0})
})

import {advanceTrain} from '../../src/transport/timetable.js'
test('rear motor closes the gap and pushes without passing',()=>{
 const a={depart:1000,distance:75,speed:6},b={depart:4000,distance:68,speed:9}
 for(let i=0;i<60;i++){
  advanceTrain([b,a],.1)
  assert.ok(a.distance-b.distance>=3.14999)
 }
 assert.equal(a.pushing,true)
 assert.equal(b.pushing,true)
 assert.ok(a.speed>9)
 assert.equal(a.speed,b.speed)
})
