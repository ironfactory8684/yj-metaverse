import {WebSocket} from 'ws'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {deerAt} from '../../src/regions/deer-motion.js'

const sockets=[]
async function join(port,x,z){
 const host='127.0.0.1:'+port
 const ws=new WebSocket('ws://'+host+'/api/live',{origin:'http://'+host})
 sockets.push(ws)
 await once(ws,'open')
 ws.send(JSON.stringify({type:'position',x,z,y:0,yaw:0,speed:0,room:'world',mode:'walk'}))
 return ws
}
async function snapshot(ws,accept){
 const signal=AbortSignal.timeout(8000)
 while(true){
  const [raw]=await once(ws,'message',{signal})
  const m=JSON.parse(raw)
  if(m.type==='state'&&accept(m))return m
 }
}
const [one,two=one]=process.argv.slice(2)
try{
 const {x,z}=deerAt(1,Date.now()).point
 const observer=await join(two,x+22,z)
 const visitor=await join(one,x,z)
 const a=await snapshot(visitor,m=>m.deer[1])
 const b=await snapshot(observer,m=>m.deer[1])
 if(one!==two)assert.notEqual(a.worker,b.worker)
 const late=await join(two,x+18,z)
 const c=await snapshot(late,m=>m.deer[1])
 for(const m of [b,c]){
  assert.deepEqual(m.deer[1],a.deer[1])
  assert.deepEqual(deerAt(1,c.now,m.deer[1]),deerAt(1,c.now,a.deer[1]))
 }
 console.log('Shared escape event and late join OK',a.worker,b.worker,c.now-a.now)
}finally{for(const ws of sockets)ws.close()}
