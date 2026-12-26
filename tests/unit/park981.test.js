import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {access981,advance,courses,bend,classes,deckWidth,height,landing,lane,length,licence,loop,masterTime,outline,raceLength,sectors,park981Site,spawn,start,storey,trackAt} from '../../src/landmarks/park981-layout.js'
import {walkable} from '../../src/player/walking.js'
import {network} from '../../src/map/graph.js'

const lazy=()=>({})
const pilot=s=>{
 const target=-Math.sign(bend(s.course,s.distance+s.speed*.35))*1.7
 return {steer:Math.max(-1,Math.min(1,(s.offset-target)*2)),boost:true}
}
function race(course,drive,dt=1/60){
 let s=start(course)
 while(s.distance<raceLength&&s.elapsed<2000){
  const n=advance(s,dt,drive(s))
  assert.ok(n.distance>s.distance&&n.speed<=classes[course].max/3.6+1e-9&&Math.abs(n.offset)<=lane)
  s=n
 }
 assert.equal(s.distance,raceLength);assert.equal(s.splits.length,sectors)
 return s
}
test('조향하지 않아도 완주하고 레이싱 라인이 훨씬 빠르다',()=>{
 for(let k=0;k<courses;k++){
  const slow=race(k,lazy),fast=race(k,pilot)
  assert.ok(slow.elapsed<150&&fast.elapsed>45&&fast.elapsed<slow.elapsed*.8,`${k} ${slow.elapsed} ${fast.elapsed}`)
 }
 assert.ok(Math.abs(race(1,lazy,.1).elapsed-race(1,lazy).elapsed)<.2)
 assert.ok(race(0,s=>({...pilot(s),brake:true})).elapsed>race(0,pilot).elapsed)
})
test('GR-X만 미션으로 부스터를 얻어 40km/h를 넘는다',()=>{
 const x=race(3,pilot)
 assert.deepEqual([...x.missions].sort(),[1,2]);assert.ok(x.maxSpeed>50/3.6&&x.boost===0)
 assert.deepEqual(race(1,pilot).missions,[])
 assert.equal(advance(start(3),.1,{boost:true}).boosting,false)
})
test('라이선스는 완주, 누적 거리, 2코스 기록 순으로 오른다',()=>{
 assert.equal(licence(),'테스터');assert.equal(licence({runs:1}),'비기너');assert.equal(licence({runs:9,metres:5000}),'베테랑')
 const lap=race(1,pilot)
 assert.equal(licence({runs:1,best:[,lap.elapsed],topSpeed:lap.maxSpeed*3.6}),'마스터')
 assert.equal(licence({runs:1,best:[,masterTime+.1],topSpeed:40}),'비기너')
 assert.ok(race(1,lazy).elapsed>masterTime)
})
test('겹친 나선 사이에 한 층 높이가 유지된다',()=>{
 for(let d=0;d<loop;d+=7){
  const levels=[]
  for(let k=0;k<courses;k++)for(let t=-1;t<3;t++){
   const q=d-k*loop/courses+t*loop
   if(q>=0&&q<length)levels.push(trackAt(k,q).y)
  }
  levels.sort((a,b)=>a-b)
  assert.equal(levels.length,Math.round(height/storey))
  for(let i=1;i<levels.length;i++)assert.ok(Math.abs(levels[i]-levels[i-1]-storey)<.01)
 }
 // Opposite decks stay apart at the waist.
 for(let d=0;d<loop/2;d+=2){const a=outline(d),b=outline(d+loop/2);assert.ok(Math.hypot(a.u-b.u,a.v-b.v)>deckWidth+20)}
})
test('스폰과 하차 지점에서 걸어서 탑승하고 도로가 이어진다',()=>{
 const data=JSON.parse(readFileSync('assets/data/island.json'));park981Site(data)
 const walk=walkable(data)
 for(const p of [spawn,landing]){assert.ok(walk(p.x,p.z,0));assert.ok(access981(p.x,p.z))}
 assert.equal(access981(0,0),undefined)
 const net=network(data.roads),from=net.nearest(spawn.x,spawn.z,e=>e.type==='service'),to=net.nearest(-4005,5700,e=>e.type!=='service')
 assert.ok(net.route(from,to)&&net.route(to,from))
})
