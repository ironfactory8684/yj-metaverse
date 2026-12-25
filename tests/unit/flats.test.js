import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foreshore} from '../../src/regions/beaches.js'
import {hanaShore} from '../../src/regions/south.js'
import {floorAt,walkable} from '../../src/player/walking.js'
import {tideUniform,highWater,lowWater} from '../../src/ocean/tide.js'
import {retreat} from '../../src/ocean/access.js'

const group={add(){}}
foreshore(group,true,()=>.5)
foreshore(group,true,()=>.5,hanaShore,205)
const pass=walkable({buildings:[]})
for(const [name,start,end,z] of [['Masian',-7334,-7440,6595],['Hanagae',-8090,-8210,11518]]){
 test(name+' rendered foreshore opens continuously and retreats to dry ground',t=>{
  t.after(()=>{tideUniform.value=lowWater})
  tideUniform.value=lowWater
  for(let x=start;x>=end;x-=.25)assert.ok(pass(x,z,floorAt(x,z)),String(x))
  tideUniform.value=highWater
  assert.equal(pass(end,z,floorAt(end,z)),false)
  const exit=retreat(end,z)
  const y=floorAt(exit.x,exit.z)
  assert.ok(y>highWater&&pass(exit.x,exit.z,y))
  assert.equal(retreat(exit.x,exit.z),undefined)
 })
}
