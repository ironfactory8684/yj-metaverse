import test from 'node:test'
import assert from 'node:assert/strict'
import {body,blocks,contact,safeSpeed,separate} from '../../src/player/traffic-physics.js'

const car=(x,z=0,a=0,y=0)=>body({x,y,z},a)
test('oriented car bounds include corners but exclude adjacent lanes and upper decks',()=>{
 const a=car(0)
 assert.ok(contact(a,car(4.8)))
 assert.ok(contact(a,car(3.4,3.4,Math.PI/2)))
 assert.ok(!contact(a,car(3.7,0,Math.PI/2)))
 assert.ok(!contact(a,car(0,2.3)))
 assert.ok(!contact(a,car(0,0,0,9)))
})
test('brake for slower traffic and permit reversing out of a contact',()=>{
 assert.equal(safeSpeed(car(0),[car(5)],15),0)
 assert.equal(safeSpeed(car(0),[car(-5),car(5,3)],15),15)
 assert.ok(blocks(car(0),car(.2),[car(5)]))
 assert.ok(!blocks(car(.2),car(.1),[car(5)]))
})

test('newly received car positions separate without shifting cars on other levels',()=>{
 const here=car(0),incoming=car(4.5)
 const next=separate(here,[incoming,car(0,0,0,9)])
 assert.ok(!contact(next,incoming))
 assert.ok(next.x<0&&next.x>-.5)
 assert.equal(next.z,0)
})
