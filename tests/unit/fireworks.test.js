import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {LOOP,onSeason,programme,glowAt,viewpoint,distanceTo} from '../../src/landmarks/fireworks.js'
import {floorAt,walkable} from '../../src/player/walking.js'

test('runs from 31 December to the end of 1 January, Korean time',()=>{
 const at=s=>onSeason(Date.parse(s+'+09:00'))
 assert.equal(at('2026-12-30T23:59:59'),false)
 assert.ok(at('2026-12-31T00:00:00'));assert.ok(at('2027-01-01T23:59:59'))
 assert.equal(at('2027-01-02T00:00:00'),false)
})
test('never leaves the sky dark, also where the programme repeats',()=>{
 const bursts=programme(),glow=new T.Color()
 for(const b of bursts)assert.ok(b.t>=0&&b.t<LOOP)
 let dark=0,longest=0
 for(let i=0;i<LOOP*2*10;i++){glowAt(bursts,i/10%LOOP,glow);dark=Math.max(glow.r,glow.g,glow.b)<.02?dark+.1:0;longest=Math.max(longest,dark)}
 assert.ok(longest<3,'dark for '+longest.toFixed(1)+' s')
})
test('the viewpoint is walkable and faces the barges',()=>{
 const walk=walkable(JSON.parse(readFileSync('assets/data/island.json')))
 for(let k=0;k<=1;k+=.05){
  const p=viewpoint(k),d=distanceTo(p.x,p.z)
  assert.ok(walk(p.x,p.z,floorAt(p.x,p.z)),'blocked at '+k.toFixed(2));assert.ok(d>200&&d<450,'distance '+d)
 }
})
