import test from 'node:test'
import assert from 'node:assert/strict'
import {pitches,park,pitchPoint,pitchCoords,fieldAt,kick,ballAt,mergeMatches} from '../../src/regions/football.js'
const player=(i,u,v=0)=>({...pitchPoint(i,u,v),yaw:pitches[i].angle-park.r,mode:'walk',room:'world',speed:2})
for(const i of [0,1]){
 test(pitches[i].name+' transforms and scoring',()=>{
  const p=player(i,-1)
  assert.equal(fieldAt(p),i)
  assert.ok(Math.abs(pitchCoords(i,p).u+1)<1e-8)
  assert.equal(kick(1-i,null,p,'shoot',1000,1),undefined)
  const e=kick(i,null,p,'shoot',1000,1)
  const goal=ballAt(i,e,i?3200:5500)
  assert.equal(goal.goal,1)
  assert.deepEqual(goal.score,[1,0])
  const centre=ballAt(i,e,11500)
  assert.equal(centre.u,0)
  const reverse=kick(i,e,{...p,yaw:p.yaw+Math.PI},'shoot',12000,2)
  assert.deepEqual(ballAt(i,reverse,22000).score,[1,1])
  assert.deepEqual(ballAt(i,reverse,350000).score,[0,0])
 })
}
test('pass, follow-up, dribble and validation',()=>{
 const p=player(0,-1),pass=kick(0,null,p,'pass',1000,1)
 const at=ballAt(0,pass,6000)
 assert.ok(at.u>13&&at.u<15)
 assert.equal(kick(0,pass,p,'shoot',6000,2),undefined)
 assert.equal(kick(0,null,{...p,sitting:true},'shoot',1000,2),undefined)
 const shot=kick(0,pass,player(0,at.u),'shoot',6000,2)
 assert.deepEqual(ballAt(0,shot,11000).score,[1,0])
 const dribble=kick(0,null,player(0,-.7),'touch',1000,1)
 assert.ok(ballAt(0,dribble,2000).u>1)
 assert.equal(kick(0,dribble,player(0,-.1),'touch',1100,1),undefined)
 const games=[shot,null]
 mergeMatches(games,[pass,null])
 assert.equal(games[0].id,2)
})
test('touchline rebounds stay playable and misses do not score',()=>{
 const p=player(1,-1)
 const shot=kick(1,null,{...p,yaw:p.yaw+.5},'shoot',1000,1)
 for(let t=1000;t<=9000;t+=50){
  const b=ballAt(1,shot,t)
  assert.ok(Math.abs(b.u)<=20&&Math.abs(b.v)<=10&&b.h>=0)
  assert.equal(b.goal,0)
 }
})
