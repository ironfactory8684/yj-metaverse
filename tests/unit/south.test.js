import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {southern,extendSouth,onCrossing,relief,ridges} from '../../src/regions/south.js'
import {walkable,floorAt} from '../../src/player/walking.js'
const data=JSON.parse(readFileSync('assets/data/island.json'))
extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
const canWalk=walkable(data)
test('all five starts are on land and allow forward movement',()=>{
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
