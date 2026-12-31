import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jinPaths,theatreLine} from '../../src/landmarks/jin-layout.js'
import {jinViews} from '../../src/landmarks/jin-park.js'
import {walkable,floorAt} from '../../src/player/walking.js'

const canWalk=walkable(JSON.parse(readFileSync('assets/data/island.json')))
test('all branches of the Jin park walk are traversable',()=>{
 for(const line of jinPaths){
  let y=floorAt(7102+line[0][0],23+line[0][1])
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(x-u,z-v)/.32)
   for(let j=1;j<=n;j++){
    const a=7102+x+(u-x)*j/n,b=23+z+(v-z)*j/n
    assert.ok(canWalk(a,b,y),[a,b,y].join())
    y=floorAt(a,b,y)
   }
  }
 }
})
test('both pavilion stairs lead up to the deck and back, and the rails hold',()=>{
 const walk=(points,y)=>{
  let [x,z]=points[0]
  for(const [u,v] of points.slice(1)){
   const n=Math.ceil(Math.hypot(u-x,v-z)/.1),dx=(u-x)/n,dz=(v-z)/n
   for(let i=0;i<n;i++){
    if(!canWalk(7102+x+dx,23+z+dz,y))return {x,z,y,stopped:true}
    x+=dx;z+=dz;y=floorAt(7102+x,23+z,y)
   }
  }
  return {x,z,y}
 }
 for(const s of [-1,1]){
  const up=[[s*6.05,-7],[s*6.05,3],[0,3],[0,-4.8]]
  assert.equal(walk(up,16.08).y,19.2)
  const down=walk(up.slice().reverse(),19.2)
  assert.ok(!down.stopped&&Math.abs(down.y-16.08)<.02,JSON.stringify(down))
  // Rails around the deck and the stair opening, and the closed back of the stair.
  for(const line of [[[0,3],[0,7]],[[0,3.2],[s*10,3.2]],[[s*3,-1],[s*7,-1]],[[s*6.05,-3.2],[s*6.05,0]]])
   assert.ok(walk(line,19.2).stopped,JSON.stringify(line))
  assert.ok(walk([[s*6.05,4],[s*6.05,0]],16.08).stopped)
 }
 assert.ok(!walk([[0,-8],[0,8]],16.08).stopped)
})
test('ground and upper deck are separate walk surfaces',()=>{
 assert.equal(floorAt(7102,23,16),16.08)
 assert.equal(floorAt(7102,23,19),19.2)
 for(const [x,,z] of [...jinViews.slice(1,21),jinViews[30]])assert.ok(canWalk(x,z,floorAt(x,z)),[x,z].join())
})

import {beachStart} from '../../src/landmarks/jin-layout.js'
import {lowWater,highWater,tideUniform} from '../../src/ocean/tide.js'
import {approach,ticketWalk,museumPoint,museumRise,approachingDoor} from '../../src/landmarks/history-approach.js'
test('the uphill approach reaches the northeast entrance',()=>{
 const [x,z]=approach[0]
 assert.equal(floorAt(7102+x,23+z),0)
 const point=d=>{const [x,z]=museumPoint(0,d);return {x:7102+x,z:23+z}}
 const door=point(11.6)
 assert.equal(floorAt(door.x,door.z),museumRise)
 assert.ok(approachingDoor(door,point(13)))
 assert.ok(!approachingDoor(point(13),door))
 assert.ok(!canWalk(point(10).x,point(10).z,museumRise))
})
test('Jin beach opens more wet sand at ebb and stops at the water',()=>{
 const previous=tideUniform.value
 try{
  for(const level of [lowWater,highWater]){
   tideUniform.value=level
   const z=23+beachStart(12)
   for(const d of [4,20,39]){
    const y=floorAt(7114,z+d)
    assert.equal(canWalk(7114,z+d,y),d===4||d===20&&level===lowWater)
   }
  }
 }finally{tideUniform.value=previous}
})

import {parkingLink,jinCoast,forestLoop,parkSteps,aisle,northWalk,upperWalk,nearPath} from '../../src/landmarks/jin-layout.js'
test('493.8 m coast and signed return via the stage steps and forest',()=>{
 const length=jinCoast.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-jinCoast[i][0],z-jinCoast[i][1]),0)
 assert.equal(length.toFixed(1),'493.8')
 const from=point=>jinPaths.find(line=>line[0].every((v,i)=>v===point[i]))
 const reverse=line=>line.slice().reverse()
 const hubLink=jinPaths.find(l=>l[0]===northWalk[0]&&l.at(-1)===aisle[0])
 const westLink=jinPaths.find(l=>l[0]===forestLoop[0]&&l.at(-1)===northWalk[0])
 const route=[...jinCoast,...reverse(jinCoast).slice(1).filter(([x])=>x>=-166),...parkSteps,
  ...reverse(aisle),...reverse(hubLink),
  ...northWalk,[-59,-32],[-44,-32],...reverse(upperWalk),...reverse(aisle.slice(0,3)),...reverse(hubLink),
  ...reverse(westLink),
  ...forestLoop,...reverse(forestLoop),...reverse(from([-273,25])),[-283,32],[-316,-16],[-329.6,-12.8],[-321,5],parkingLink[0],...ticketWalk.slice(0,5),...from([-323,141])]
 assert.deepEqual(route[0],route.at(-1))
 for(const line of [route,route.slice().reverse()]){
  let x=7102+line[0][0],z=23+line[0][1],y=floorAt(x,z)
  for(const [a,b] of line.slice(1)){
   const dx=7102+a-x,dz=23+b-z,n=Math.ceil(Math.hypot(dx,dz)/.3)
   for(let i=0;i<n;i++){
    x+=dx/n
    assert.ok(canWalk(x,z,y),[x,z].join())
    z+=dz/n
    assert.ok(canWalk(x,z,y),[x,z].join())
    y=floorAt(x,z,y)
   }
  }
 }
})

test('the old plaza and shore shortcuts stop at the retaining wall',()=>{
 for(const [[x,z],[a,b]] of [
  [[-314,144],[-284,124]], [[-259,164],[-242,127]], [[-216,113],[-215,94]],
  [[-320,110],[-258,98]]
 ]){
  let blocked=false
  for(let i=0;i<=200;i++){
   const u=7102+x+(a-x)*i/200,v=23+z+(b-z)*i/200
   if(!canWalk(u,v,floorAt(u,v))){blocked=true;break}
  }
  assert.ok(blocked,[x,z].join())
 }
})

test('rail entrance sign stays on the right of the inbound driveway and off the plaza',()=>{
 for(let i=0;i<=48;i++){
  const x=7102-354+i/2,z=23-6-7*i/48
  assert.ok(canWalk(x,z,floorAt(x,z)))
 }
 assert.ok(!canWalk(7102-340,23+1.5,0))
 assert.ok(canWalk(7102-333,23+115,0))
})

test('museum forecourt to upper theatre aisle stays nearly level over 95.3 m',()=>{
 const [[x,z],[u,v]]=theatreLine
 assert.ok(Math.abs(Math.hypot(u-x,v-z)-95.3)<.05)
 const heights=Array.from({length:401},(_,i)=>floorAt(7102+x+(u-x)*i/400,23+z+(v-z)*i/400))
 assert.ok(Math.max(...heights)-Math.min(...heights)<.2)
})

test('no former straight deck, coastal bypass or east shortcut',()=>{
 for(const point of [[-245,0],[-215,94],[-94,63],[39,16]])assert.equal(nearPath(...point,2),false)
})

import {entryPaths,entryHeight} from '../../src/landmarks/monument-entry.js'
test('monument stairs and sloping boardwalk share level landings',()=>{
 for(const [[x]] of entryPaths.slice(0,2)){
  assert.equal(entryHeight(x,-75),.12)
  assert.equal(entryHeight(x,-65),7.6)
  assert.equal(entryHeight(x,-55),15.14)
  assert.equal(entryHeight(x,-71),entryHeight(x,-70.99))
 }
 for(const [x,z,h] of [[-22.5,-70,3.86],[-69.5,-60,11.37],[-48,-65,7.6]]){
  assert.ok(Math.abs(floorAt(7102+x,23+z)-h)<.01)
 }
})

import {plazaDeck} from '../../src/landmarks/plaza-deck.js'
test('both garden walks and the zigzag climb from the sea to the plaza',()=>{
 for(const path of plazaDeck){
  const line=path.slice().reverse()
  let height=floorAt(7102+line[0][0],23+line[0][1])
  assert.equal(height,11.14)
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i]
   for(let j=1;j<=100;j++){
    const next=floorAt(7102+x+(u-x)*j/100,23+z+(v-z)*j/100,height)
    assert.ok(next>=height&&next-height<.02)
    height=next
   }
  }
  assert.ok(Math.abs(height-15.14)<1e-6)
 }
})

test('both stage side paths rise from the apron without a hollow',()=>{
 const east=jinPaths.find(line=>line[0][0]===-157&&line[0][1]===44)
 const west=aisle.slice().reverse().filter(([,z])=>z>=49)
 for(const [line,rise] of [[west,2.5],[east,5.4]]){
  const height=(x,z)=>floorAt(7102+x,23+z)
  const foot=height(...line[0])
  let highest=foot
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i]
   for(let j=1;j<=50;j++){
    const h=height(x+(u-x)*j/50,z+(v-z)*j/50)
    assert.ok(h>=highest-.15,[x,z,h,highest].join())
    highest=Math.max(highest,h)
   }
  }
  assert.ok(height(...line.at(-1))-foot>rise)
 }
})

import {stageBase,stageLip,tierRise} from '../../src/landmarks/jin-layout.js'
test('theatre apron, terraces and rear bank follow the new profile',()=>{
 const at=(x,z)=>floorAt(7102+x,23+z)
 assert.equal(at(-157,52),stageBase+stageLip)
 const seat=r=>at(-157-r*Math.cos(.68),52-r*Math.sin(.68))
 for(let i=1;i<10;i++)assert.ok(Math.abs(seat(11.9+i*1.8)-seat(11.9+(i-1)*1.8)-tierRise)<.001)
 assert.ok(Math.abs(seat(28.1)-museumRise)<.2)
 for(let z=65;z<=84;z++)assert.ok(at(-151,z)>at(-151,z+1))
})

import {promenadeZ,jinHill,beachHeight} from '../../src/landmarks/jin-layout.js'
test('Jin promenade is level across its width and the bank ends beneath the beach',()=>{
 for(let x=-40;x<=73;x++){
  const z=promenadeZ(x)
  assert.ok(Math.abs(jinHill(x,z-1.4)-jinHill(x,z+1.4))<.01)
  for(const d of [6,10,16]){
   const v=beachStart(x)+d,h=beachHeight(x,v)
   if(h!==undefined)assert.ok(jinHill(x,v)*7<h)
  }
 }
})
