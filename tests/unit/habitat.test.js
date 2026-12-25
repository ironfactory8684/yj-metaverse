import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {foreshore} from '../../src/regions/beaches.js'
import {hanaShore} from '../../src/regions/south.js'
import {habitats,masianHabitat,hanaHabitat} from '../../src/ocean/habitat.js'
import {lowWater,highWater} from '../../src/ocean/tide.js'

for(const view of [masianHabitat,hanaHabitat]){
 test(view[5]+' follows tide and camera range',()=>{
  const scene=new Group(),update=habitats(scene)
  const [x,,z]=view,eye={x,z},player={x:x+50,z}
  const hana=view===hanaHabitat
  foreshore(scene,true,()=>.5,hana?hanaShore:undefined,hana?205:0)
  update(1,player,eye,lowWater)
  const animals=['crab-shell','mudskippers'].map(name=>scene.getObjectByName(name))
  for(const mesh of animals)assert.ok(mesh.visible&&mesh.count>0)
  update(2,player,eye,highWater)
  for(const mesh of animals)assert.equal(mesh.visible,false)
  update(3,player,eye,lowWater)
  for(const mesh of animals)assert.ok(mesh.visible)
  update(4,player,{x:0,z:0},lowWater)
  for(const mesh of animals)assert.equal(mesh.parent.visible,false)
 })
}
