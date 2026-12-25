import {test} from 'node:test'
import assert from 'node:assert/strict'
import {housingBlock} from '../../src/map/architecture.js'
test('Haneul City housing shares a palette within each street block',()=>{
 const first=housingBlock([5000.4,-179.4],102)
 const second=housingBlock([5185.4,-28.9],71)
 const third=housingBlock([4703.2,-27.2],85)
 assert.equal(first,housingBlock([4899,-406],88))
 assert.equal(new Set([first.accent,second.accent,third.accent]).size,3)
 assert.equal(housingBlock([5000.4,-179.4],15),undefined)
 assert.equal(housingBlock([5355.7,170.1],75),undefined)
})
