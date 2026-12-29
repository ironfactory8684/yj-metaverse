import test from 'node:test'
import assert from 'node:assert/strict'
import {guidance} from '../../src/player/guidance.js'
import {body} from '../../src/player/traffic-physics.js'
import {network} from '../../src/map/graph.js'

function setup(){
 const net=network([['본길','primary',10,false,false,[[0,0],[200,0],[200,200]]],['샛길','primary',10,false,false,[[0,0],[0,200],[200,200]]]])
 const driver={e:net.edges[0],s:20,path:[],target:{e:net.edges[1],s:150}}
 return {net,driver,guide:guidance({net,driver,laneOffset:()=>2})}
}
const car=(x,z=2)=>body({x,z},0)

test('guided car slows behind traffic instead of losing its route',()=>{
 const {guide}=setup()
 let speed=30
 for(let i=0;i<40;i++)speed=guide.limit(speed,car(20),[car(28)],.05)
 assert.ok(speed<5)
 assert.equal(guide.limit(-4,car(20),[car(25)],.05),-4)
})
test('a lasting obstruction is passed on the left, then the lane is resumed',()=>{
 const {guide,driver}=setup(),blocker=[car(25)]
 let started=0
 for(let i=0;i<70;i++)started+=guide.step(.05,0,1,blocker,0)
 assert.equal(started,1)
 assert.ok(guide.passing)
 for(let i=0;i<60;i++)guide.step(.05,8,1,blocker,0)
 assert.ok(guide.offset< -2.5)
 driver.s=60
 for(let i=0;i<80;i++)guide.step(.05,8,1,blocker,0)
 assert.ok(!guide.passing&&Math.abs(guide.offset)<.1)
})
test('waiting without the accelerator never starts a pass',()=>{
 const {guide}=setup()
 for(let i=0;i<200;i++)assert.ok(!guide.step(.05,0,0,[car(25)],0))
})
test('guidance plans again after manual steering and starts from the actual position',()=>{
 const {guide,driver}=setup(),pose={yaw:0,x:20,z:-1}
 assert.equal(guide.resume(.5,1,8,pose,pose),null)
 let path=null
 for(let i=0;i<4&&path===null;i++)path=guide.resume(.5,0,8,pose,pose)
 assert.equal(path.at(-1),driver.target.e)
 assert.ok(Math.abs(guide.offset+3)<1e-9)
})
