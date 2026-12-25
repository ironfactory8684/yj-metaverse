import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import proxy from '../../api/guestbook.js'
import guestbook from '../../server/guestbook.mjs'

test('guestbook shares posts and restricts deletion to writer',async t=>{
 const cwd=process.cwd()
 process.chdir(mkdtempSync(join(tmpdir(),'yj-test-')))
 t.after(()=>process.chdir(cwd))
 process.env.YJ_GUESTBOOK_SECRET='test-only'
 const request=global.fetch
 async function listen(handler){
  const server=http.createServer(handler)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  return 'http://127.0.0.1:'+server.address().port+'/api/guestbook'
 }
 const backend=await listen(guestbook)
 const url=await listen(proxy)
 t.mock.method(global,'fetch',(target,options)=>{
  assert.equal(target,'https://ironfactory-1.tail9dd850.ts.net/yeongjong/api/guestbook')
  assert.equal(options.headers.authorization,'Bearer test-only')
  assert.ok(!options.headers.cookie?.includes('other='))
  return request(backend,options)
 })
 const headers={'x-yj-write':'1',cookie:'other=private'}
 const post=await request(url,{method:'POST',headers,body:JSON.stringify({text:'영종도'})})
 assert.equal(post.status,200)
 const [note]=await (await request(url)).json()
 assert.equal(note.mine,false)
 assert.equal(note.text,'영종도')
 const remove=()=>request(url,{method:'DELETE',headers,body:JSON.stringify({id:note.id})})
 assert.equal((await remove()).status,403)
 const comment=async parentId=>request(url,{method:'POST',headers,body:JSON.stringify({parentId,text:'반가워요'})})
 assert.equal((await comment('missing')).status,404)
 const added=await comment(note.id)
 assert.equal(added.status,200)
 const [updated]=await (await request(url)).json()
 const [child]=updated.comments
 assert.equal(child.text,'반가워요')
 assert.equal(child.mine,false)
 assert.ok(!('owner' in child))
 const react=(id,liked,parentId)=>request(url,{method:'POST',headers,body:JSON.stringify({action:'like',id,liked,parentId})})
 const read=async()=> (await (await request(url,{headers})).json())[0]
 headers.cookie=post.headers.get('set-cookie').split(';')[0]
 assert.equal((await react(child.id,true)).status,404)
 assert.equal((await react(note.id,true)).status,200)
 assert.equal((await react(note.id,true)).status,200)
 assert.equal((await read()).likes,1)
 assert.equal((await react(child.id,true,note.id)).status,200)
 assert.equal((await read()).comments[0].liked,true)
 headers.cookie=added.headers.get('set-cookie').split(';')[0]
 const shared=await read()
 assert.equal(shared.liked,false)
 assert.equal(shared.comments[0].likes,1)
 assert.ok(!('likers' in shared.comments[0]))
 await react(note.id,true)
 assert.equal((await read()).likes,2)
 await react(note.id,false)
 assert.equal((await read()).likes,1)
 const erase=()=>request(url,{method:'DELETE',headers,body:JSON.stringify({parentId:note.id,id:child.id})})
 headers.cookie=post.headers.get('set-cookie').split(';')[0]
 assert.equal((await erase()).status,403)
 headers.cookie=added.headers.get('set-cookie').split(';')[0]
 assert.equal((await erase()).status,200)
 assert.equal((await comment(note.id)).status,200)
 headers.cookie=post.headers.get('set-cookie').split(';')[0]
 assert.equal((await remove()).status,200)
 assert.deepEqual(await (await request(url)).json(),[])
})
