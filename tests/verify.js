import {readFileSync} from 'node:fs'
import {network,point} from '../src/map/graph.js'
import {locations} from '../src/map/places.js'
const data=JSON.parse(readFileSync('assets/data/island.json'))
import {refineRoads} from '../src/map/district-roads.js'
import {extendSouth} from '../src/regions/south.js'
import {park981Site} from '../src/landmarks/park981-layout.js'
extendSouth(data,JSON.parse(readFileSync('assets/data/south.json')))
refineRoads(data)
park981Site(data)
const net=network(data.roads),places=locations(net)
let failed=0
for(const a of places){
 const p=point(a)
 const row=[]
 for(const b of places){
  const path=net.route(a,b)
  if(!path)failed++
  row.push(path?Math.round((path.length?a.e.length-a.s+path.slice(0,-1).reduce((n,e)=>n+e.length,0)+b.s:0)/100)/10:'X')
 }
 console.log(a.label,a.e.name,a.e.width,Math.round(p.x),Math.round(p.z),row.join(' '))
}
if(places[0].e.name!=='자연대로')throw Error('Unexpected downtown spawn')
for(const name of ['하늘중앙로','하늘중앙로195번길','하늘별빛로65번길']){
 const target=net.nearest(5446,182,e=>e.name===name)
 if(!target||!net.route(places[0],target)||!net.route(target,places[0]))throw Error('Disconnected '+name)
 if(name==='하늘중앙로'&&target.e.width!==20)throw Error('Road width mismatch')
}
console.log('edges',net.edges.length,'missing routes',failed)
process.exitCode=failed?1:0
