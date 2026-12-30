import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerEntrance,portWorld,approach,pier,boardingZone,terminalRoad} from '../../src/regions/port-layout.js'
import {walkable,floorAt} from '../../src/player/walking.js'
import {lowWater,highWater,tideUniform} from '../../src/ocean/tide.js'
import {network} from '../../src/map/graph.js'
const data=JSON.parse(readFileSync('assets/data/island.json'))

registerEntrance(data)
const walk=walkable(data)
test('Both tide extremes allow walking from the street to the ramp',()=>{
 const prev=tideUniform.value
 try{
  for(const level of [lowWater,highWater]){
   tideUniform.value=level
   let y=0
   for(const [a,b,c,d] of [[0,0,...approach.at(approach.length)],[...pier.at(0),...pier.at(pier.length+5.9)]]){
    for(let i=0;i<=300;i++){
     const p=portWorld(a+(c-a)*i/300,b+(d-b)*i/300)
     assert.ok(walk(...p,y),p.join(','))
     const h=floorAt(...p,y)
     assert.ok(Math.abs(h-y)<.15)
     y=h
    }
   }
   assert.ok(Math.abs(y-(.555+level-lowWater))<.05)
  }
 }finally{tideUniform.value=prev}
})
test('Quay has one opening and a real boarding pad',()=>{
 for(const p of [approach.at(27,-10),pier.at(67,6.2),pier.at(154,4),pier.at(160)])assert.equal(walk(...portWorld(...p),0),false,p.join(','))
 assert.equal(boardingZone(...portWorld(78,-63)),false)
 assert.equal(boardingZone(7240.2,-413.9),true)
 const edges=network(data.roads).edges.filter(terminalRoad)
 assert.ok(edges.length>0)
 assert.ok(edges.every(e=>!e.name))
})
test('Ticket counters and alley stay accessible while interiors and tanks block walking',()=>{
 const clear=(t,r)=>walk(...portWorld(...approach.at(t,r)),0)
 for(let r=0;r>=-14;r-=.25)assert.equal(clear(35,r),true)
 for(let r=0;r<=23;r+=.25)assert.equal(clear(50,r),true)
 for(const [t,r] of [[27,-10],[31,7],[31,15],[62,17],[47,-6.2]])assert.equal(clear(t,r),false)
 assert.equal(data.buildings.filter(b=>b[2]==='port-entry').length,3)
})
test('Ferry approach gates and the separate plaza retail block',()=>{
 const clear=(x,z)=>walk(...portWorld(x,z),0)
 for(const d of [59.9,73.1]){
  for(let r=0;r<=14;r+=.2)assert.ok(clear(...approach.at(d,r)))
  assert.equal(clear(...approach.at(d+1,11)),false)
 }
 for(const p of [[66.5,9],[66.5,13]])assert.equal(clear(...approach.at(...p)),false)
 for(const x of [85,99,118,137,150,180])assert.equal(clear(x,14),false)
 for(const x of [110,155,160,168])assert.equal(clear(x,14),true)
 for(let x=100;x<170;x+=.5)assert.ok(clear(x,7.5))
 assert.equal(clear(164.6,-5),false)
 assert.equal(clear(70,-20),false)
})
import {weekend,fairBlocked} from '../../src/regions/port-layout.js'
test('The fair opens at Korean Saturday midnight and closes on Monday',()=>{
 const start=Date.parse('2026-12-25T15:00Z'),end=start+48*3600000
 assert.equal(weekend(start-1),false)
 assert.equal(weekend(start),true)
 assert.equal(weekend(end-1),true)
 assert.equal(weekend(end),false)
 assert.equal(fairBlocked(95,-16,start),true)
 assert.equal(fairBlocked(95,-16,end),false)
 for(let x=88;x<=116;x++)assert.equal(fairBlocked(x,-19,start),false)
 for(let z=-12;z>=-25;z--)assert.equal(fairBlocked(102,z,start),false)
})
import {vacantLot,craneBase,slipways,shops} from '../../src/regions/port-layout.js'
test('The 7-Eleven tower stands on its mapped plot beside a fenced lot',()=>{
 const clear=(u,v)=>walk(...portWorld(u,v),0)
 const [a,b,l]=shops.seven
 assert.equal(clear((a+b)/2,l+5),false)
 assert.equal(clear((vacantLot[0]+vacantLot[1])/2,25),false)
 for(let u=8;u<66;u+=.5)assert.ok(clear(u,9.8),'pavement at '+u)
 assert.equal(clear(...craneBase),false)
 // Slipways are scenery below the quay railing.
 for(const [,end] of slipways)assert.equal(clear(...end),false)
 assert.equal(data.buildings.filter(([,[[x,z]]])=>x===7168.3&&z===-183.7).length,0)
})
import {cornerArc} from '../../src/regions/port-layout.js'
test('The Del Mar corner is round for walkers too',()=>{
 const clear=(t,w)=>walk(...portWorld(...approach.at(t,w)),0)
 for(let f=.4;f<1.2;f+=.1){
  assert.equal(clear(...cornerArc(f,-.4)),false)
  assert.ok(clear(...cornerArc(f,.8)))
 }
 assert.ok(clear(20.3,8.3))
})
