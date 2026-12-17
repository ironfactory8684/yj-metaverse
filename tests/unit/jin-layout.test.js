import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jinPaths} from '../../src/landmarks/jin-layout.js'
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
test('ground and upper deck are separate walk surfaces',()=>{
 assert.equal(floorAt(7102,23,16),16.08)
 assert.equal(floorAt(7102,23,19),19.2)
 for(const [x,,z] of jinViews.slice(1,-1))assert.ok(canWalk(x,z,floorAt(x,z)),[x,z].join())
})
