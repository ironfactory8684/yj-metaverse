import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanName,title} from '../../src/network/social.js'
test('nicknames keep plain words and drop markup, controls and excess length',()=>{
 assert.equal(cleanName('  영종   산책_1 '),'영종 산책_1')
 assert.equal(cleanName('<img>\u202e\n가'),'img가')
 assert.equal([...cleanName('가'.repeat(40))].length,10)
 for(const bad of [null,5,{},'🙂'])assert.equal(cleanName(bad),'')
 assert.equal(title({id:7}),'방문객 7')
})
