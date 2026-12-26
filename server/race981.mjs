import {randomUUID,createHash} from 'node:crypto'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'

const file='.race981.json',courses=4,keep=1000,shown=10
function load(){
 try{return JSON.parse(readFileSync(file,'utf8'))}
 catch(error){if(error.code==='ENOENT')return []
  throw error}
}
// One best lap per visitor and course, shared by everyone. Times are integer milliseconds.
// ponytail: laps are timed in the browser, so only impossible ones are refused; replay inputs here if cheating matters.
export default async function race981(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const reply=(code,data={})=>res.writeHead(code).end(JSON.stringify(data))
 const cookie=req.headers.cookie?.match(/(?:^|; *)yj_racer=([a-f0-9-]{36})(?:;|$)/)?.[1],token=cookie||randomUUID()
 const owner=createHash('sha256').update(token).digest('hex')
 if(!cookie)res.setHeader('Set-Cookie','yj_racer='+token+'; HttpOnly; SameSite=Strict; Path=/api/race981; Max-Age=31536000'+(process.env.NODE_ENV==='production'?'; Secure':''))
 if(!['GET','POST'].includes(req.method))return reply(405)
 let data
 if(req.method==='POST'){
  if(req.headers['x-yj-write']!=='1')return reply(403)
  try{
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){
    raw+=chunk
    if(raw.length>1024)return reply(413)
   }
   data=JSON.parse(raw)
  }catch{return reply(400)}
 }
 try{
  let laps=load()
  if(data!==undefined){
   const name=typeof data?.name==='string'?data.name.trim():''
   if(name.length>10||/[\u0000-\u001f\u007f]/.test(name))return reply(400)
   const mine=laps.filter(l=>l.owner===owner)
   // Without a lap the request only renames the visitor's records.
   if(data?.time!==undefined){
    const {course,time,kmh,g}=data
    if(!Number.isInteger(course)||course<0||course>=courses||!Number.isInteger(time)||time<30000||time>600000||
     !Number.isFinite(kmh)||kmh<0||kmh>70||!Number.isFinite(g)||g<0||g>5)return reply(400)
    const old=mine.find(l=>l.course===course)
    if(!old||time<old.time){
     laps=laps.filter(l=>l!==old)
     laps.push({owner,course,time,kmh:Math.round(kmh),g:Math.round(g*100)/100,at:Date.now(),name})
    }
   }
   for(const l of laps)if(l.owner===owner)l.name=name||'익명'
   laps=Array.from({length:courses},(_,c)=>ranked(laps,c).slice(0,keep)).flat()
   writeFileSync(file+'.tmp',JSON.stringify(laps))
   renameSync(file+'.tmp',file)
  }
  return reply(200,{courses:Array.from({length:courses},(_,c)=>{
   const list=ranked(laps,c),i=list.findIndex(l=>l.owner===owner)
   const visible=(l,rank)=>({rank:rank+1,name:l.name,time:l.time,kmh:l.kmh,g:l.g,mine:l.owner===owner})
   return {count:list.length,top:list.slice(0,shown).map(visible),mine:i<0?null:visible(list[i],i)}
  })})
 }catch{return reply(503)}
}
const ranked=(laps,course)=>laps.filter(l=>l.course===course).sort((a,b)=>a.time-b.time||a.at-b.at)
