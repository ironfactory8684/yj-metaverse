import {randomUUID,createHash} from 'node:crypto'
import {limiter} from './guestbook-limit.mjs'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'

const file='.guestbook.json'
// Older posts stay on disk. A full book refuses new posts instead of dropping old ones.
const capacity=10000
const page=100
const limits=limiter()
function localNotes(){
 try{return JSON.parse(readFileSync(file,'utf8'))}
 catch(error){if(error.code==='ENOENT')return []
  throw error}
}
export default async function guestbook(req,res,address){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const reply=(code,data={})=>res.writeHead(code).end(JSON.stringify(data))
 const cookie=req.headers.cookie?.match(/(?:^|; *)yj_writer=([a-f0-9-]{36})(?:;|$)/)?.[1]
 const token=cookie||randomUUID()
 const hash=value=>createHash('sha256').update(value).digest('hex')
 const owner=hash(token)
 if(!cookie)res.setHeader('Set-Cookie','yj_writer='+token+'; HttpOnly; SameSite=Strict; Path=/api/guestbook; Max-Age=31536000'+(process.env.NODE_ENV==="production"?'; Secure':''))
 const method=req.method
 if(!['GET','POST','DELETE'].includes(method))return reply(405)
 let data
 if(method!=='GET'){
  if(req.headers['x-yj-write']!=='1')return reply(403)
  try{
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){
    raw+=chunk
    if(raw.length>8192)return reply(413)
   }
   data=JSON.parse(raw)
  }catch{return reply(400)}
 }
 try{
  const notes=localNotes()
  const visible=({id,created,name,text,owner:author,likers=[]})=>({
   id,created,name,text,mine:author===owner,likes:likers.length,liked:likers.includes(owner)
  })
  const asked=Number(new URL(req.url,'http://localhost').searchParams.get('count'))
  const count=Number.isInteger(asked)&&asked>page?Math.min(asked,1000):page
  if(method==='GET')return reply(200,notes.slice(0,count).map(note=>({
   ...visible(note),comments:(note.comments||[]).map(visible)
  })))
  let parent
  if(data?.parentId!==undefined){
   parent=notes.find(note=>note.id===data.parentId)
   if(!parent)return reply(404)
  }
  const list=parent?(parent.comments??=[]):notes
  if(method==='POST'&&data?.action==='like'){
   if(typeof data.liked!=='boolean')return reply(400)
   const target=list.find(item=>item.id===data.id)
   if(!target)return reply(404)
   if(!limits.allowed('like',address))return reply(429)
   limits.record('like',address)
   const likers=new Set(target.likers)
   if(data.liked)likers.add(owner)
   else likers.delete(owner)
   target.likers=[...likers]
  }else if(method==='POST'){
   const text=typeof data?.text==='string'&&data.text.trim()
   const name=typeof data?.name==='string'?data.name.trim():''
   if(!text||text.length>(parent?300:1000)||name.length>16||/[\r\n]/.test(name))return reply(400)
   const note={id:randomUUID(),created:Date.now(),name:name||'익명',text,owner}
   if(parent&&list.length>=20)return reply(409)
   const recent=n=>n.owner===owner&&note.created-n.created<3000
   if(list.some(recent)||!limits.allowed('post',address))return reply(429)
   if(!parent&&notes.length>=capacity)return reply(507)
   limits.record('post',address)
   if(parent)list.push(note)
   else list.unshift(note)
  }else{
   const i=list.findIndex(note=>note.id===data?.id&&note.owner===owner)
   if(i<0)return reply(403)
   list.splice(i,1)
  }
  writeFileSync(file+'.tmp',JSON.stringify(notes))
  renameSync(file+'.tmp',file)
  return reply(200)
 }catch{return reply(503)}
}
