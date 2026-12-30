import guestbook from './guestbook.mjs'
import race981 from './race981.mjs'
import {scareDeer} from '../src/regions/deer-motion.js'
import {reserveSeat,syncCars} from './car-seats.mjs'
import {kick} from '../src/regions/football.js'
import {sharedWorld} from './world.mjs'
import {cleanName,phrases,phraseTime} from '../src/network/social.js'
import {randomInt} from 'node:crypto'
import http from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {WebSocketServer,WebSocket} from 'ws'
import {rideAt} from '../src/transport/rail.js'
import {capacity,duration,reserve,trip,advanceTrain} from '../src/transport/timetable.js'

const port=Number(process.env.PORT||8092)
const types={html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',webp:'image/webp',glb:'model/gltf-binary',jpg:'image/jpeg',png:'image/png'}
const assets=/^(?:src\/(?:[a-z]+\/)?[a-z0-9-]+\.js|(?:index|loop|bus)\.html|assets\/(?:data|textures(?:\/[a-z]+)?)\/[a-z0-9_-]+\.(?:json|jpg|webp)|assets\/models\/[a-z-]+\.glb|pedestrian\/(?:actor\.glb|fallback\.js)|node_modules\/three\/(?:build\/three(?:\.core)?\.module\.js|examples\/jsm\/(?:loaders\/GLTFLoader|utils\/(?:BufferGeometryUtils|SkeletonUtils))\.js))$/
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 if(path==='api/race981')return race981(req,res)
 if(path==='api/guestbook')return guestbook(req,res,req.socket.remoteAddress)
 if(!['GET','HEAD'].includes(req.method)||!assets.test(path))return res.writeHead(404).end()
 const file=new URL('../'+path,import.meta.url),stat=statSync(file,{throwIfNoEntry:false})
 if(!stat?.isFile())return res.writeHead(404).end()
 const etag='"'+stat.size+'-'+stat.mtimeMs+'"'
 res.setHeader('Cache-Control','no-cache')
 res.setHeader('ETag',etag)
 if(req.headers['if-none-match']===etag)return res.writeHead(304).end()
 res.writeHead(200,{'Content-Type':types[path.split('.').at(-1)],'Content-Length':stat.size})
 if(req.method==='HEAD')return res.end()
 const stream=createReadStream(file)
 stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res)
})
const wss=new WebSocketServer({server,maxPayload:1024,perMessageDeflate:false,
 verifyClient:({req,origin})=>{
  try{
   const url=new URL(origin)
   return (req.url.split('?')[0]==='/api/live'||req.url==='/live'||req.url==='/api/world')&&(url.host===req.headers.host||url.port==='8091'&&['localhost','127.0.0.1'].includes(url.hostname)&&url.hostname===req.headers.host.split(':')[0])
  }catch{return false}
 }
})
const clients=new Set()
const matches=[null,null],deer={}
const world=sharedWorld(clients,matches,deer),engines=new Map()
let lastStep=Date.now()
function send(c,payload){
 if(c.readyState===WebSocket.OPEN&&c.bufferedAmount<65536)c.send(JSON.stringify(payload))
}
function valid(p){
 return p&&typeof p.room==='string'&&/^[a-z0-9-]{1,40}$/.test(p.room)&&
 ['walk','car','ride'].includes(p.mode)&&[p.x,p.y,p.z,p.yaw,p.speed].every(Number.isFinite)&&
 Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<50000
}
wss.on('connection',c=>{
 c.id=randomInt(100000,999999);c.alive=true;c.rate=0
 c.on('pong',()=>c.alive=true)
 c.on('error',()=>c.terminate())
 c.on('close',()=>clients.delete(c))
 c.on('message',msg=>{
  if(++c.rate>60)return c.close(1008)
  let m
  try{m=JSON.parse(msg)}catch{return c.close(1007)}
  if(!m)return
  if(m.type==='name'){
   c.name=cleanName(m.name)||undefined
   if(c.state)c.state.name=c.name
   return
  }
  if(m.type==='say'){
   const now=Date.now()
   if(Number.isInteger(m.i)&&m.i>=0&&m.i<phrases.length&&now-(c.say?.at||0)>1500){
    c.say={i:m.i,at:now}
    if(c.state)c.state.say=c.say
   }
   return
  }
  if(m.type==='joinCar'){
   if(!reserveSeat(c,world.players(),m.driver,m.seat,Date.now()))send(c,{type:'carDenied'})
   return
  }
  if(c.state?.carSeat){
   if(m.type==='leaveCar'){
    if(Math.abs(c.state.speed)>.35)return send(c,{type:'carMoving'})
    delete c.state.carSeat;c.state.sitting=false
   }
   return
  }
  if(m.type==='position'&&valid(m)){
   const {x,y,z,yaw,speed,room,mode}=m
   c.state={x,y,z,yaw,speed,room,mode,name:c.name,say:Date.now()-c.say?.at<phraseTime?c.say:undefined,wheel:Number.isFinite(m.wheel)?Math.max(-1,Math.min(1,m.wheel)):0,sitting:m.sitting===true,
    gesture:['wave','dance','sit'].includes(m.gesture)?m.gesture:'',
    phase:Number.isFinite(m.phase)?Math.max(0,Math.min(3,m.phase)):0}
   clients.add(c);world.start()
  }else if(m.type==='resume'&&!c.booking&&c.state?.mode==='ride'&&c.state.room==='world'){
   const {depart,seat}=m,elapsed=Date.now()-depart
   if(!Number.isSafeInteger(depart)||elapsed<0||elapsed>=duration||!Number.isInteger(seat)||seat<0||seat>=capacity)return
   const d=Number.isFinite(m.distance)?Math.min(5600,Math.max(0,m.distance)):trip(elapsed).distance
   const p=rideAt(d)
   if(Math.hypot(c.state.x-p.x,c.state.z-p.z)>18)return
   if(!world.players().some(v=>v.booking?.depart===depart&&v.booking.seat===seat)){
    c.booking={depart,seat}
    if(!engines.has(depart))engines.set(depart,{depart,distance:d,speed:Math.min(11,Math.abs(c.state.speed)),at:Date.now()})
   }
  }else if(m.type==='kick'&&c.state&&!c.booking){
   const now=Date.now()
   if(m.kind!=='touch'&&now-(c.lastKick||0)<280)return
   const event=kick(m.pitch,matches[m.pitch],c.state,m.kind,now,c.id)
   if(event){
    matches[m.pitch]=event
    if(m.kind!=='touch')c.lastKick=now
   }
  }else if(m.type==='queue'&&c.state){
   const now=Date.now(),bookings=world.players().map(v=>v.booking)
   if(!c.booking&&c.state.room==='world'&&c.state.mode==='walk'){
    const near=p=>Math.hypot(c.state.x-p.x,c.state.z-p.z)<12
    if(Number.isSafeInteger(m.target)&&m.target<=now&&near(rideAt(engines.get(m.target)?.distance??trip(now-m.target).distance)))
     c.booking=reserve(now,bookings,m.target)
    if(!c.booking&&near(rideAt(0)))c.booking=reserve(now,bookings)
   }
   send(c,{type:'ticket',ticket:c.booking??null})
  }else if(m.type==='cancel')c.booking=null
 })
})
setInterval(()=>{
 const now=Date.now(),dt=Math.min(.5,(now-lastStep)/1000)
 lastStep=now
 const players=world.players()
 syncCars(players,clients)
 scareDeer(deer,clients,now)
 const queued=players.filter(c=>c.booking?.depart>now).sort((a,b)=>a.booking.depart-b.booking.depart||a.booking.seat-b.booking.seat)
 for(const c of queued){
  const next=reserve(now,players.filter(v=>v!==c).map(v=>v.booking))
  if(next.depart<c.booking.depart){
   c.booking=next
   if(clients.has(c))send(c,{type:'ticket',ticket:next})
  }
 }
 const fleet={},motions={}
 // Resolve concurrent reservations in the same order on every node.
 const taken=new Set()
 for(const c of players.sort((a,b)=>a.id-b.id)){
  const b=c.booking
  if(!b||b.depart>now)continue
  if(taken.has(b.depart+'-'+b.seat)){
   c.booking=reserve(now,players.filter(v=>v!==c).map(v=>v.booking))
   if(clients.has(c))send(c,{type:'ticket',ticket:c.booking})
   continue
  }
  taken.add(b.depart+'-'+b.seat)
  fleet[b.depart]=(fleet[b.depart]||0)+1
  const known=engines.get(b.depart)
  if(!known)engines.set(b.depart,{depart:b.depart,...trip(now-b.depart),at:now})
  if(c.motion?.depart===b.depart&&c.motion.at>(known?.at??0))engines.set(b.depart,{...c.motion})
 }
 for(const [d] of engines)if(!fleet[d])engines.delete(d)
 for(const car of advanceTrain(engines.values(),dt)){
  car.at=now;motions[car.depart]=car
  if(car.distance>=5599.98){
   car.distance=5600
   for(const c of clients)if(c.booking?.depart===car.depart){
    c.booking=null;send(c,{type:'arrived'})
   }
  }
 }
 for(const c of clients){
  c.motion=motions[c.booking?.depart]??null
  const peers=[]
  for(const v of players){
   if(c===v||v.state.room!==c.state.room)continue
   if(Math.hypot(c.state.x-v.state.x,c.state.z-v.state.z)>320)continue
   peers.push({id:v.id,...v.state,ticket:v.booking})
  }
  let roster
  if(now-(c.rosterAt||0)>2000){
   c.rosterAt=now
   roster=players.filter(v=>v!==c&&v.state).slice(0,40).map(({id,state:s})=>({id,name:s.name,x:Math.round(s.x*10)/10,z:Math.round(s.z*10)/10,room:s.room,mode:s.mode}))
  }
  send(c,{type:'state',roster,now,id:c.id,carSeat:c.state.carSeat,worker:world.worker,count:players.length,peers,fleet,motions,matches,deer})
 }
},100)
setInterval(()=>{for(const c of wss.clients)c.rate=0},1000)
setInterval(()=>{
 for(const c of wss.clients){
  if(!c.alive){c.terminate();continue}
  c.alive=false;c.ping()
 }
},8000)
export default server
if(!process.env.VERCEL)server.listen(port,process.env.HOST||'0.0.0.0',()=>{
 console.log('영종 산책  http://127.0.0.1:'+port)
 for(const info of Object.values(networkInterfaces()).flat())
  if(info.family==='IPv4'&&!info.internal)console.log('LAN  http://'+info.address+':'+port)
})
