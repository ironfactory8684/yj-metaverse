import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hikes,elevation,hikingInfo,mountainBlocked,summit,lookout,hikingStarts} from '../../src/regions/baegun-layout.js'

test('summit, overlook and temple are level and surrounding streets remain clear',()=>{
 assert.equal(elevation(...summit),255)
 assert.equal(elevation(...lookout),209)
 assert.equal(elevation(2240,-730),44)
 for(const [x,z] of [[1386,-408],[1411,-374],[1390,-375]])assert.equal(elevation(x,z),255)
 const data=JSON.parse(readFileSync(new URL('../../assets/data/island.json',import.meta.url)))
 for(const [,,,,,road] of data.roads)for(const p of road)assert.equal(elevation(...p),0)
 for(const [,ring] of data.buildings){
  if(ring.some(([x,z])=>Math.hypot(x-2240,z+730)<62))continue
  for(const p of ring)assert.equal(elevation(...p),0)
 }
})
test('all branches connect to the summit approach without blocked or abrupt steps',()=>{
 const reachable=new Set([hikes[0][1].at(-1)])
 for(const [name,route] of hikes){
  assert.ok(route.some(p=>reachable.has(p)),name)
  let h=elevation(...route[0])
  for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],[u,v]=route[i],n=Math.ceil(Math.hypot(x-u,z-v)*2)
   for(let j=1;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n,next=elevation(a,b)
    assert.ok(!mountainBlocked(a,b)&&Math.abs(next-h)<.82,name)
    h=next
   }
  }
  for(const p of route){
   reachable.add(p)
   assert.doesNotMatch(hikingInfo(...p)[1],/NaN|Infinity/)
  }
 }
 for(const [key,[p]] of hikingStarts)assert.ok(elevation(...p)>0&&!mountainBlocked(...p),key)
})

import {mountainCameraY} from '../../src/regions/baegun-camera.js'
import {approach} from '../../src/regions/baegun-layout.js'

test('chase camera clears slopes in both directions at the lowest camera angle',()=>{
 let clips=0
 for(const [,path] of hikes)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i],len=Math.hypot(u-a,v-b)
  for(let s=0;s<len;s+=1)for(const dir of [-1,1]){
   const dx=(u-a)/len,dz=(v-b)/len,x=a+s*dx,z=b+s*dz,y=elevation(x,z)
   const cx=x+dir*4.15*dx,cz=z+dir*4.15*dz,low=y+2.18-.32*4.15
   if(low<elevation(cx,cz))clips++
   const cy=mountainCameraY(x,y,z,cx,low,cz)
   for(let k=1;k<=24;k++){
    const t=k/24
    assert.ok(y+1.15+(cy-y-1.15)*t>elevation(x+(cx-x)*t,z+(cz-z)*t)+.34)
   }
  }
 }
 assert.ok(clips>0)
})
test('temple approach climbs from the street without a false summit',()=>{
 let last=0
 for(const p of approach){
  const h=elevation(...p)
  assert.ok(h>=last&&h<=44)
  last=h
 }
 assert.equal(last,44)
})

import {floorAt,walkable} from '../../src/player/walking.js'
import {hermitageHalls} from '../../src/regions/baegun-layout.js'

test('정상 데크 계단과 두 전망 난간의 보행 경계',()=>{
 const walk=walkable({buildings:[]})
 let last=255
 for(let i=0;i<=120;i++){
  const z=-387+i/10
  assert.ok(walk(1400,z,last))
  const next=floorAt(1400,z,last)
  assert.ok(next-last<.16&&next>=last)
  last=next
 }
 assert.equal(last,255.9)
 assert.equal(walk(1400,-374.3,last),false)
 assert.equal(walk(1280,-325.6,209),false)
})

test('백운사 갈림길에서 마당까지 이어지고 전각과 보살상을 통과하지 않는다',()=>{
 const walk=walkable({buildings:[]})
 const route=hikes.find(([name])=>name==='백운사')[1]
 assert.equal(hikingInfo(...route.at(-1))[0],'백운사')
 assert.equal(walk(...route.at(-1),0),true)
 for(const [x,z] of [...hermitageHalls,[1643,338]])assert.equal(walk(x,z,0),false)
})
