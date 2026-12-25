import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Object3D,Vector3} from 'three'
import {network,point} from '../../src/map/graph.js'
import {initTerrain,terrainHeight} from '../../src/terrain/elevation.js'
import {alignVehicle,drive,roadHeight,roadSurface} from '../../src/player/steering.js'
import {floorAt} from '../../src/player/walking.js'

const data=JSON.parse(readFileSync('assets/data/island.json'))
const net=network(data.roads)
initTerrain(data,net)
const {e,s}=net.nearest(-10230,4929,r=>r.name==='용유서로')
const {x,z}=point({e,s})

test('용유서로 driving, reversing and walking use the same hillside surface',()=>{
 const yaw=e.angle,project=roadSurface([e])
 const start=terrainHeight(x,z)
 assert.ok(start>5)
 const pose={x,z,yaw,wheel:0,level:start}
 for(const speed of [10,-10]){
  for(let frame=0;frame<90;frame++){
   drive(pose,project,speed,0,1/30)
   assert.equal(pose.level,terrainHeight(pose.x,pose.z))
   assert.equal(pose.level,floorAt(pose.x,pose.z))
  }
  if(speed>0)assert.ok(pose.level>start+1)
 }
 assert.ok(Math.abs(pose.level-start)<1e-6)
})

test('wheelbase and track follow the slope in both headings',()=>{
 const car=new Object3D()
 car.position.set(x,terrainHeight(x,z),z)
 for(const edge of [e,e.reverse]){
  alignVehicle(car,edge.angle,edge)
  const front=new Vector3(0,0,-1).applyQuaternion(car.quaternion)
  assert.ok(front.y*(edge===e?1:-1)>.02)
  const normal=new Vector3(0,1,0).applyQuaternion(car.quaternion)
  for(const [a,b] of [[1.43,0],[0,.96]]){
   const dx=a*Math.cos(edge.angle)-b*Math.sin(edge.angle)
   const dz=a*Math.sin(edge.angle)+b*Math.cos(edge.angle)
   const dy=(terrainHeight(x+dx,z+dz)-terrainHeight(x-dx,z-dz))/2
   assert.ok(Math.abs(normal.dot(new Vector3(dx,dy,dz)))<1e-6)
  }
 }
})

test('an elevated deck takes precedence over underlying terrain',()=>{
 const ramp={...e,a:{...e.a,level:2},b:{...e.b,level:9}}
 const level=roadHeight(ramp,s,x,z)
 assert.equal(level,2+7*s/ramp.length)
 assert.notEqual(level,terrainHeight(x,z))
 const car=new Object3D()
 car.position.set(x,level,z)
 alignVehicle(car,e.angle,ramp)
 assert.ok(Math.abs(Math.tan(car.rotation.x)-7/e.length)<1e-8)
 assert.equal(car.rotation.z,0)
})
