import {mergeDeer} from '../src/regions/deer-motion.js'
import {mergeMatches} from '../src/regions/football.js'
import {randomUUID} from 'node:crypto'
import {getCache} from '@vercel/functions'

// Each process owns a short-lived snapshot. Directory merges heal concurrent
// arrivals without letting one writer replace another process's player list.
export function sharedWorld(clients,matches,deer={}){
 const url=process.env.YJ_REDIS_URL||process.env.REDIS_URL||process.env.KV_URL
 const node=randomUUID(),remote=new Map(),directory=new Map()
 const scope='yj-v3-'+(process.env.VERCEL_ENV||'local')
 let cache,redis,running=false,lastRead=0,lastWrite=0,lastBody='',lastDeer='{}',retry=0
 async function init(){
  if(url){
   const {createClient}=await import('redis')
   redis=createClient({url,disableOfflineQueue:true})
   redis.on('error',()=>console.warn('world connection interrupted'))
   await redis.connect()
   cache={get:async k=>JSON.parse(await redis.get(scope+k)),set:(k,v,o)=>redis.set(scope+k,JSON.stringify(v),{EX:o.ttl})}
  }else cache=getCache({namespace:scope})
 }
 async function sync(){
  const now=Date.now()
  if(!cache)await init()
  const players=[...clients].map(({id,state,booking,motion})=>({id,state,booking,motion}))
  const body=JSON.stringify([players,matches,deer])
  const deerBody=JSON.stringify(deer)
  if(deerBody!==lastDeer||(body!==lastBody&&(directory.size>1||!clients.size||!lastWrite))||now-lastWrite>3000){
   await cache.set(node,{at:now,players,matches,deer},{ttl:15})
   lastBody=body;lastDeer=deerBody;lastWrite=now
  }
  if(now-lastRead>1000||!clients.size){
   const known=await cache.get('directory')||{}
   for(const [id,t] of Object.entries(known))directory.set(id,Math.max(t,directory.get(id)||0))
   for(const [id,t] of directory)if(now-t>11000){directory.delete(id);remote.delete(id)}
   const missing=[...directory].some(([id,t])=>!known[id]||t>known[id])
   if(!clients.size||missing||!known[node]||now-known[node]>3500){
    if(clients.size)directory.set(node,now)
    else directory.delete(node)
    await cache.set('directory',Object.fromEntries(directory),{ttl:16})
   }
   lastRead=now
  }
  const others=[...directory.keys()].filter(id=>id!==node)
  await Promise.all(others.map(async id=>{
   const snap=await cache.get(id)
   if(snap&&now-snap.at<10000){
    remote.set(id,snap)
    mergeMatches(matches,snap.matches)
    mergeDeer(deer,snap.deer,Date.now())
   }
   else remote.delete(id)
  }))
 }
 async function loop(){
  try{await sync();retry=0}
  catch(e){if(!retry)console.warn('Shared world unavailable',e.name);retry=1200}
  if(clients.size)setTimeout(loop,retry||190)
  else running=false
 }
 return {
  worker:node.slice(0,8),
  start(){
   if(running||(!url&&!process.env.VERCEL))return
   running=true;loop()
  },
  players(){
   const now=Date.now()
   return [...clients,...[...remote.values()].filter(s=>now-s.at<10000).flatMap(s=>s.players)]
  }
 }
}
