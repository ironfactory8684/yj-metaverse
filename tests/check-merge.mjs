import {gradeAirport,raised,bridges,heightAt} from '../src/airport/airport-roads.js'
import {network} from '../src/map/graph.js'
import {refineRoads} from '../src/map/district-roads.js'
import fs from 'node:fs'
import * as T from '../node_modules/three/build/three.module.js'
const d=JSON.parse(fs.readFileSync('assets/data/island.json'))
refineRoads(d)
const {edges}=network(d.roads)
gradeAirport(edges)
const scene=new T.Scene()
bridges(scene,edges)
scene.updateMatrixWorld(true)
let count=0,bad=0
for(const e of edges.filter(raised)){
 for(const l of e.a.links.filter(t=>!raised(t)&&t.a.level===9)){
 let cur=l
 for(let dist=0;dist<15;){
  for(let s=0;s<cur.length;s+=.6){
   for(const off of [-.95,0,.95]){
    const ray=new T.Raycaster(new T.Vector3(cur.a.x+s*Math.cos(cur.angle)-off*Math.sin(cur.angle),heightAt(cur,s)+.18,cur.a.z+s*Math.sin(cur.angle)+off*Math.cos(cur.angle)),new T.Vector3(0,1,0),0,1.6)
    count++
    const hit=ray.intersectObjects(scene.children)[0];if(hit){if(bad%4===0)console.log(l.a.x,l.a.z,Math.round(dist+s),off,hit.instanceId,hit.distance.toFixed(2));bad++}
   }
  }
  dist+=cur.length
  const next=cur.b.links.find(q=>q!==cur.reverse&&!raised(q))
  if(!next)break
  cur=next
 }
 }
}
console.log({count,bad})
if(!count||bad)throw Error('Obstructed terminal merge')
