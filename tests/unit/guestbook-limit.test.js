import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import guestbook from '../../server/guestbook.mjs'
import {limiter} from '../../server/guestbook-limit.mjs'

test('a flood without cookies is stopped and never removes older posts',async t=>{
 const cwd=process.cwd()
 process.chdir(mkdtempSync(join(tmpdir(),'yj-flood-')))
 t.after(()=>process.chdir(cwd))
 let address='203.0.113.7'
 const server=http.createServer((req,res)=>guestbook(req,res,address))
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port+'/api/guestbook'
 const post=text=>fetch(url,{method:'POST',headers:{'x-yj-write':'1'},body:JSON.stringify({text})}).then(r=>r.status)
 const old=Array.from({length:100},(_,i)=>({id:'old'+i,created:1000-i,name:'이웃',text:'글 '+i,owner:'x'}))
 writeFileSync('.guestbook.json',JSON.stringify(old))
 const codes=[]
 for(let i=0;i<12;i++)codes.push(await post('도배 '+i))
 assert.deepEqual(codes,[...Array(5).fill(200),...Array(7).fill(429)])
 address='203.0.113.8'
 assert.equal(await post('다른 방문객'),200)
 const stored=JSON.parse(readFileSync('.guestbook.json','utf8'))
 assert.equal(stored.length,106)
 for(const note of old)assert.ok(stored.some(n=>n.id===note.id))
 assert.equal((await (await fetch(url)).json()).length,100)
 assert.equal((await (await fetch(url+'?count=200')).json()).at(-1).id,'old99')
 // A full book refuses the new post and keeps every existing one.
 writeFileSync('.guestbook.json',JSON.stringify(Array.from({length:10000},(_,i)=>({...old[0],id:'n'+i}))))
 assert.equal(await post('가득 찬 뒤'),507)
 assert.equal(JSON.parse(readFileSync('.guestbook.json','utf8')).length,10000)
})
test('limits expire and cover a whole IPv6 network',()=>{
 let time=1e9
 const limits=limiter(()=>time)
 for(let i=0;i<5;i++){assert.ok(limits.allowed('post','2001:db8:1:2::'+i));limits.record('post','2001:db8:1:2::'+i)}
 assert.ok(!limits.allowed('post','2001:db8:1:2:ffff::1'))
 assert.ok(limits.allowed('post','2001:db8:1:3::1'))
 assert.ok(limits.allowed('like','2001:db8:1:2::1'))
 time+=11*60e3
 assert.ok(limits.allowed('post','2001:db8:1:2::1'))
})
