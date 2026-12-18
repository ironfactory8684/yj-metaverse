import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {southern,extendSouth,onCrossing,relief,ridges} from '../../src/regions/south.js'
import {walkable,floorAt} from '../../src/player/walking.js'
const data=JSON.parse(readFileSync('assets/data/island.json'))
extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
const canWalk=walkable(data)
test('all southern destinations allow forward movement',()=>{
 for(const {spawn:[x,,z,a],label} of southern){
  for(let s=0;s<=5;s+=.25){
   const u=x+s*Math.cos(a),v=z+s*Math.sin(a)
   assert.ok(canWalk(u,v,floorAt(u,v))||onCrossing(data,u,v),label)
  }
 }
})
test('both island walks meet land at both ends',()=>{
 for(const [path,,kind] of data.crossings.slice(0,2)){
  for(const [x,z] of [path[0],path.at(-1)])assert.ok(canWalk(x,z,0),kind)
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i]
   for(let j=0;j<=100;j++)assert.ok(onCrossing(data,x+(u-x)*j/100,z+(v-z)*j/100))
  }
 }
})
test('island trail elevations match terrain and roads stay clear',()=>{
 for(const [x,z,,,h] of ridges)assert.equal(floorAt(x,z),h)
 for(const [name,,,,,path] of data.roads){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i]
   if(x> -4750||z<5150)continue
   const steps=Math.ceil(Math.hypot(x-u,z-v)/3)
   for(let j=0;j<=steps;j++)assert.equal(relief(x+(u-x)*j/steps,z+(v-z)*j/steps),0,name)
  }
 }
})

import {seaWalk,huts,southAt} from '../../src/regions/south.js'
test('하나개 산책로 양쪽 진입부와 모든 꺾임을 통과하고 난간에서 멈춘다',()=>{
 for(const xz of [[-8036,11868],[-8098,12168]])assert.ok(canWalk(...xz,0))
 for(let i=1;i<seaWalk.length;i++){
  const [a,b]=seaWalk[i-1],[u,v]=seaWalk[i]
  for(let j=0;j<=160;j++){
   const x=a+(u-a)*j/160,z=b+(v-b)*j/160
   assert.equal(southAt(x,z)?.key,'hanagae')
   assert.ok(canWalk(x,z,0))
   assert.equal(floorAt(x,z),0)
  }
 }
 assert.equal(canWalk(-8094.5,11923,0),false)
})
test('하나개 갯벌에서 백사장까지 걸을 수 있고 방갈로와 선녀바위는 막힌다',()=>{
 let h=floorAt(-8210,11518)
 assert.ok(h<-.5)
 for(let x=-8210;x< -8020;x+=.5){
  assert.ok(canWalk(x,11518,h))
  h=floorAt(x,11518)
 }
 assert.equal(h,0)
 for(const p of huts)assert.equal(canWalk(...p,0),false)
 assert.equal(canWalk(-10877,5473,0),false)
})
