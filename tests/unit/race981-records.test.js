import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import proxy from '../../api/race981.js'
import race981 from '../../server/race981.mjs'

test('모든 사용자의 코스별 최고 기록이 한 순위표에 모인다',async t=>{
 const cwd=process.cwd()
 process.chdir(mkdtempSync(join(tmpdir(),'yj-race-')))
 t.after(()=>process.chdir(cwd))
 process.env.YJ_GUESTBOOK_SECRET='test-only'
 const request=global.fetch
 async function listen(handler){
  const server=http.createServer(handler)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  return 'http://127.0.0.1:'+server.address().port+'/api/race981'
 }
 const backend=await listen(race981),url=await listen(proxy)
 t.mock.method(global,'fetch',(target,options)=>{
  assert.equal(target,'https://ironfactory-1.tail9dd850.ts.net/yeongjong/api/race981')
  assert.equal(options.headers.authorization,'Bearer test-only')
  assert.ok(!options.headers.cookie?.includes('other='))
  return request(backend,options)
 })
 const visitor=()=>{
  let cookie='other=private'
  return async(body,headers={'x-yj-write':'1'})=>{
   const r=await request(url,{method:body?'POST':'GET',headers:{...headers,cookie},body:body&&JSON.stringify(body)})
   const set=r.headers.get('set-cookie');if(set)cookie='other=private; '+set.split(';')[0]
   return {status:r.status,...r.status===200?await r.json():{}}
  }
 }
 const lap=(time,name,course=1)=>({course,time,kmh:52.4,g:.831,name}),a=visitor(),b=visitor()
 assert.deepEqual((await a()).courses.map(c=>c.count),[0,0,0,0])
 assert.equal((await a(lap(52000,'하늘'))).courses[1].mine.rank,1)
 const second=await b(lap(50500,''))
 assert.deepEqual(second.courses[1].top.map(l=>[l.rank,l.name,l.time,l.mine]),[[1,'익명',50500,true],[2,'하늘',52000,false]])
 assert.ok(!('owner' in second.courses[1].top[0]))
 assert.equal((await a(lap(55000,'하늘'))).courses[1].mine.time,52000)
 const faster=await a(lap(49000,'하늘'))
 assert.deepEqual([faster.courses[1].count,faster.courses[1].mine.rank,faster.courses[1].mine.time],[2,1,49000])
 assert.equal((await a({name:'바다'})).courses[1].top[0].name,'바다')
 for(const bad of [lap(1000,'x'),lap(50000.5,'x'),lap(50000,'x',4),lap(50000,'열한글자가넘는이름입니다'),{...lap(50000,'x'),kmh:'90'},{...lap(50000,'x'),g:null}])
  assert.equal((await b(bad)).status,400)
 assert.equal((await b(lap(50000,'x'),{})).status,403)
 assert.equal(JSON.parse(readFileSync('.race981.json')).length,2)
})
