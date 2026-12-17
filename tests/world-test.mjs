import WebSocket from 'ws'
import assert from 'node:assert/strict'
const prod=process.env.BASE_URL
const sockets=[]
async function join(i){
 const origin=prod||'http://127.0.0.1:'+(8193+i)
 const ws=new WebSocket(origin.replace('http','ws')+'/api/'+(i?'world':'live'),{origin})
 sockets.push(ws)
 ws.on('error',e=>console.error(e.message))
 ws.on('message',msg=>{
  const m=JSON.parse(msg)
  if(m.type==='state')ws.state=m
 })
 ws.on('open',()=>ws.send(JSON.stringify({type:'position',mode:'walk',room:'world',x:6767+i,y:0,z:182,speed:0,yaw:0})))
 return ws
}
async function until(fn){
 for(let i=0;i<85;i++){
  if(fn())return
  await new Promise(r=>setTimeout(r,180))
 }
 console.log(sockets.map(s=>[s.state?.count,s.state?.id,s.state?.peers.length]))
 assert.fail('cross-instance timeout')
}
try{
 const a=await join(0),b=await join(1)
 const sees=(s,t)=>s.state?.peers.some(p=>p.id===t.state?.id)
 await until(()=>sees(a,b)&&sees(b,a)&&a.state.count===b.state.count)
 const count=a.state.count
 console.log('same world',count,a.state.worker,b.state.worker)
 assert.notEqual(a.state.worker,b.state.worker)
 b.send(JSON.stringify({type:'position',mode:'walk',room:'world',x:6762,y:0,z:182,speed:1,yaw:1}))
 await until(()=>a.state.peers.some(p=>p.id===b.state.id&&p.x===6762))
 b.close()
 await until(()=>a.state.count===count-1)
 console.log('motion and disconnect OK')
}finally{for(const ws of sockets)ws.close()}
