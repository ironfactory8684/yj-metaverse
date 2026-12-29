const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await b.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e))
  await page.route('**/game.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    import {contact} from './player/traffic-physics.js'
    window.crashTest=()=>{
     const e=net.edges.find(e=>e.length>120&&!e.bridge&&e.width>=7)
     jump({e,s:30},true)
     const t=traffic[0]
     t.e=e;t.s=41;t.o.visible=true;place(t.o,t)
     speed=49
     for(let i=0;i<5;i++)driveSafely(.1)
     const result={speed,gap:41-driver.s,overlap:!!contact(carBody(player),carBody(t.o))}
     speed=-4;driveSafely(.1)
     result.backedOut=41-driver.s>result.gap
     const follower=traffic[5]
     Object.assign(follower,{e,s:14,velocity:15})
     place(follower.o,follower);follower.o.visible=true
     for(let i=0;i<70;i++)advanceTraffic(.05,false)
     result.following=driver.s-follower.s
     return result
    }`})
  })
  await page.goto(BASE+'/?city')
  await page.waitForFunction(()=>window.crashTest)
  const result=await page.evaluate(()=>window.crashTest())
  console.log(result)
  assert.equal(result.speed,0)
  assert.ok(result.gap>=4.88&&result.gap<5.21)
  assert.ok(result.backedOut&&!result.overlap&&result.following>=4.88)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
