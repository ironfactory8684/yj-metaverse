const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:680}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    import {routes as testLines} from './transport/bus-service.js'
    const stop=testLines[0].legs.find(l=>l.name==='영종하늘도서관')
    window.advanceBus=n=>{live.now=()=>1000*(stop.start+n);tick(0);hud();return buses.positions[0]}
   `})
  })
  await p.goto(BASE+'/?bus')
  await p.waitForFunction(()=>!!window.advanceBus)
  const advance=n=>p.evaluate(n=>window.advanceBus(n),n)
  assert.deepEqual(await advance(1),await advance(7))
  await p.waitForFunction(()=>document.getElementById('goal').textContent.includes('205번 정차 중'))
  await p.waitForTimeout(450)
  await p.screenshot({path:'/tmp/yj-bus.png'})
  assert.equal((await advance(12)).stopped,false)
  assert.deepEqual(errors,[])
  console.log('205 stop and departure OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
