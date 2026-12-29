const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage()
  page.setDefaultTimeout(25000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e))
  await page.route('**/game.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    const platformStart=player.position.clone(),stationYaw=heading
    window.stationTime=(number,offset)=>{
     if(!offset&&!busTrip)setFoot(platformStart,stationYaw)
     const route=routes.find(r=>r.number===number)
     const i=route.legs.findIndex(l=>l.name.startsWith('영종역(하늘'))
     live.now=()=>1000*(route.legs[i+offset].start+2)
     tick(.05);hud()
     return [mode,busTrip?.route.number,buses.arrival(live.now(),true)]
    }
   `})
  })
  await page.goto(BASE+'/?bus=station')
  await page.waitForFunction(()=>!!window.stationTime)
  for(const number of ['203','204','e음13','영종10']){
   const step=i=>page.evaluate(([n,i])=>stationTime(n,i),[number,i])
   const [,,arrival]=await step(0)
   for(const n of ['203','204','205','206'])assert.ok(arrival.includes(n+'번'),arrival)
   if(number==='203'){
    await page.waitForTimeout(850)
    await page.screenshot({path:'/tmp/yj-station-display.png'})
   }
   await page.click('#busTimes')
   await page.waitForFunction(()=>document.querySelector('#goal').textContent.includes('e음13번'))
   await page.click('#bus'+number)
   assert.deepEqual((await step(0)).slice(0,2),['bus',number])
   await page.click('#stopBus')
   assert.equal((await step(1))[0],'walk')
   console.log(number,'boarding and exit OK')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
