const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 async function open(width,height){
  const p=await browser.newPage({viewport:{width,height}})
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    const testRoute=routes[0],index=testRoute.legs.findIndex(l=>l.name==='영종하늘도서관')
    window.airportExits=()=>routes.flatMap(route=>route.legs.filter(l=>l.name.includes('3층')).map(next=>{
     busTrip={route,request:{next}}
     exitBus()
     return [next.name.slice(0,6),platformWalk?.platform.site.key,player.position.y]
    }))
    window.rider=()=>({x:salon.state.x,z:salon.state.z,seated:!!salon.state.seat})
    window.taken=p=>live.occupied(p)
    window.atStop=(offset,seconds)=>{
     const leg=testRoute.legs[index+offset]
     live.now=()=>1000*(leg.start+seconds)
     tick(.05);hud()
     return {mode,room:busTrip?.room,x:player.position.x,z:player.position.z,name:leg.name}
    }
   `})
  })
  await p.goto(BASE+'/?bus')
  await p.waitForFunction(()=>!!window.atStop)
  return p
 }
 try{
  const a=await open(1100,680),b=await open(390,844)
  const step=(p,i,t)=>p.evaluate(([i,t])=>window.atStop(i,t),[i,t])
  for(const p of [a,b]){
   await step(p,0,-1)
   assert.ok(await p.isHidden('#bus205'))
   assert.equal((await step(p,0,2)).mode,'walk')
   await p.click('#bus205')
   await p.waitForSelector('#stopBus')
  }
  await a.waitForFunction(()=>document.getElementById('place').textContent.includes('탑승 2명'))
  await a.keyboard.down('w')
  await a.waitForFunction(()=>window.rider().z>-.7)
  await a.keyboard.up('w')
  await a.click('#busSeat')
  await a.waitForFunction(()=>window.rider().seated)
  const seat=await a.evaluate(()=>window.rider())
  await b.waitForFunction(p=>window.taken(p),seat)
  await step(a,0,17)
  await a.waitForTimeout(300)
  await a.screenshot({path:'/tmp/yj-seated.png'})
  await a.click('#busSeat')
  await a.waitForFunction(()=>!window.rider().seated)
  await a.click('#stopBus')
  assert.ok(await a.isDisabled('#stopBus'))
  assert.ok(await b.isEnabled('#stopBus'))
  assert.deepEqual(await step(a,0,18),await step(b,0,18))
  await b.waitForTimeout(350)
  await b.screenshot({path:'/tmp/yj-bus-ride.png'})
  const out=await step(a,1,1),on=await step(b,1,1)
  assert.equal(out.mode,'walk')
  assert.equal(on.mode,'bus')
  assert.ok(Math.hypot(out.x-on.x,out.z-on.z)<7)
  await b.keyboard.press('e')
  assert.equal((await step(b,2,11)).mode,'walk')
  const exits=await a.evaluate(()=>window.airportExits())
  assert.equal(exits.length,29)
  for(const [name,key,y] of exits){
   assert.equal(key,name.includes('T2')?'t2':'t1')
   assert.equal(y,9.16)
  }
  assert.deepEqual(errors,[])
  console.log('Two riders, shared vehicle, independent bells and exits OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
