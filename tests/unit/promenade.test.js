import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {coastPoint,trailLength,benchSeats,restStops} from '../../src/regions/coast-trail.js'
import {herd,habitats} from '../../src/regions/water-deer.js'
import {walkable} from '../../src/player/walking.js'

test('three walking lines clear land and buildings throughout the promenade',()=>{
 const canWalk=walkable(JSON.parse(readFileSync('assets/data/island.json')))
 for(const b of [-1.7,0,1.7]){
  let prev=coastPoint(0,b)
  for(let d=0;d<trailLength;d++){
   const p=coastPoint(d,b)
   assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<1.5 && canWalk(p.x,p.z,0),d+'m offset '+b)
   prev=p
  }
 }
 for(const {p} of restStops)assert.equal(benchSeats(p.x,p.z).length,2)
})
test('nearby deer retreat and are hidden at distance',()=>{
 const group=new Group(),update=herd(group)
 const {x,z}=coastPoint(...habitats[0])
 for(let i=0;i<=60;i++)update(x,z,i/30)
 const pos=group.children[0].position
 assert.ok(Math.hypot(pos.x-x,pos.z-z)>7)
 update(0,0,3)
 assert.ok(group.children.every(o=>!o.visible))
})

import {syncDeer} from '../../src/regions/water-deer.js'
import {deerAt,mergeDeer,scareDeer} from '../../src/regions/deer-motion.js'
test('remote and late observers see identical poses despite different frame histories',()=>{
 let now=1780000000000
 const events={},p=deerAt(1,now).point
 scareDeer(events,[{state:{...p,room:'library'}}],now)
 assert.deepEqual(events,{})
 scareDeer(events,[{state:{...p,room:'world'}}],now)
 assert.ok(events[1])
 syncDeer(events,()=>now)
 try{
  const a=new Group(),b=new Group(),first=herd(a)
  first(p.x,p.z,120)
  now+=1600
  first(p.x,p.z,121.6)
  herd(b)(p.x+8,p.z,.01)
  a.updateMatrixWorld();b.updateMatrixWorld()
  const poses=g=>{const out=[];g.traverse(o=>out.push(o.matrixWorld.elements));return out}
  assert.deepEqual(poses(a),poses(b))
  const old={1:{...events[1],at:now-2000}}
  mergeDeer(old,events,now)
  assert.deepEqual(old[1],events[1])
  scareDeer(events,[],now+16000)
  assert.deepEqual(events,{})
 }finally{syncDeer(null)}
})

import {track} from '../../src/transport/rail.js'
import {floorAt} from '../../src/player/walking.js'
import {bankHeight,wallHeight} from '../../src/regions/seawall.js'
test('stone bank slopes down from wall to sea on straight and curved sections',()=>{
 assert.ok(wallHeight>1.3)
 for(const d of [320,850,1100,1960,2720]){
  let prev=wallHeight
  for(let b=12.1;b<=16.25;b+=.25){
   const p=track(d,b),y=floorAt(p.x,p.z)
   assert.ok(y<prev&&Math.abs(y-bankHeight(b))<.03)
   prev=y
  }
 }
})
