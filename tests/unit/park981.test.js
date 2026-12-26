import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {access981,advance,courses,classes,gauge,deckWidth,height,landing,lane,length,licence,loop,masterTime,outline,pads,raceLength,roadAt,sectors,park981Site,spawn,start,storey,trackAt} from '../../src/landmarks/park981-layout.js'
import {attitude,bump,drafting,grid,pace,pilot as racer,raceStep,standings} from '../../src/player/gravity-race.js'
import {walkable} from '../../src/player/walking.js'
import {network} from '../../src/map/graph.js'

const lazy=()=>({})
const pilot=s=>racer(s,[s],1)
function race(course,drive,dt=1/60){
 let s=start(course)
 while(s.distance<raceLength&&s.elapsed<2000){
  const n=advance(s,dt,drive(s))
  assert.ok(n.distance>s.distance&&n.speed<=classes[course].boost/3.6+1e-9&&n.boost<=gauge&&Math.abs(n.offset)<=lane)
  s=n
 }
 assert.equal(s.distance,raceLength);assert.equal(s.splits.length,sectors)
 return s
}
test('조향하지 않아도 완주하고 레이싱 라인이 훨씬 빠르다',()=>{
 for(let k=0;k<courses;k++){
  const slow=race(k,lazy),fast=race(k,pilot)
  assert.ok(slow.elapsed<90&&fast.elapsed>40&&fast.elapsed<slow.elapsed*.87,`${k} ${slow.elapsed} ${fast.elapsed}`)
 }
 assert.ok(Math.abs(race(1,lazy,.1).elapsed-race(1,lazy).elapsed)<.2)
 assert.ok(race(0,s=>({...pilot(s),brake:true})).elapsed>race(0,pilot).elapsed)
})
test('GR-X만 미션으로 부스터를 얻고 드리프트와 발판은 모든 카트에 통한다',()=>{
 const x=race(3,pilot)
 assert.deepEqual([...x.missions].sort(),[1,2]);assert.ok(x.maxSpeed>50/3.6)
 assert.deepEqual(race(1,pilot).missions,[])
 assert.equal(advance(start(3),.1,{boost:true}).turbo,0)
 const bendy={...start(0),speed:9,distance:60},slide=advance(bendy,1,{steer:-.4,drift:true}),grip=advance(bendy,1,{steer:-.4})
 assert.ok(slide.boost>0&&grip.boost===0&&slide.drift>0)
 const pad=pads(0)[0],over=offset=>advance({...start(0),speed:9,distance:pad.at-.5,offset},.2).turbo
 assert.ok(over(pad.offset)>0&&over(-pad.offset)===0)
 const lit=advance({...start(0),boost:2,speed:9},.5,{boost:true});assert.ok(lit.boost===0&&lit.turbo>1.4&&lit.speed>11)
})
test('라이선스는 완주, 누적 거리, 2코스 기록 순으로 오른다',()=>{
 assert.equal(licence(),'테스터');assert.equal(licence({runs:1}),'비기너');assert.equal(licence({runs:9,metres:5000}),'베테랑')
 const lap=race(1,pilot)
 assert.equal(licence({runs:1,best:[,lap.elapsed],topSpeed:lap.maxSpeed*3.6}),'마스터')
 assert.equal(licence({runs:1,best:[,masterTime+.1],topSpeed:40}),'비기너')
 assert.ok(race(1,lazy).elapsed>masterTime)
})
test('순위 경쟁은 실력에 따라 갈리고 카트가 서로 겹치지 않는다',()=>{
 const run=(drive,level)=>{
  const karts=grid(1)
  for(let t=0;t<150&&karts.some(s=>s.distance<raceLength);t+=1/60)raceStep(karts,1/60,drive(karts[0],karts),level)
  assert.ok(karts.every(s=>s.distance>=raceLength));return standings(karts).indexOf(0)+1
 }
 assert.equal(run((s,k)=>racer(s,k,1),0),1);assert.equal(run(lazy,0),2)
 const pair=[{...start(0),distance:20,offset:0,speed:9},{...start(0),distance:22,offset:.2,speed:5}]
 assert.ok(drafting(pair[0],[pair[0],{...pair[1],distance:25}])&&bump(pair)>0&&pair[0].speed<9&&pair[1].speed>5&&pair[1].offset>.2)
 assert.ok(pace({distance:0},{distance:50},1,0)>pace({distance:50},{distance:0},1,0))
 const late=[{...start(0),distance:raceLength,elapsed:50,penalty:10},{...start(0),distance:raceLength,elapsed:55}]
 assert.deepEqual(standings(late),[1,0])
})
test('카트의 네 바퀴가 기울어진 노면에 붙어 있다',()=>{
 for(let c=0;c<courses;c++)for(let d=5;d<raceLength;d+=4)for(const offset of [-2,0,2]){
  const {y,pitch,roll}=attitude(c,d,offset)
  for(const a of [-1,1])for(const b of [-1,1]){
   const tyre=y+b*.55*Math.sin(roll)-a*.8*Math.sin(pitch),road=roadAt(c,d+a*.8,offset+b*.55).y
   assert.ok(Math.abs(tyre-road)<.03,`${c} ${d} ${offset} ${tyre-road}`)
  }
 }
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
