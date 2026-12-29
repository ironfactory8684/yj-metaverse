const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:720}})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.checkRoom=()=>[indoor?.floor,indoor?.x,indoor?.z,sitting,pad.gesture,mode]
    window.byDesk=()=>{indoor.x=-12.81;indoor.z=7.85;hud()}
    window.byDoor=()=>{indoor.x=0;indoor.z=8;hud()}
    window.byCar=()=>{
     const t=lotCars.find(c=>c.position.x< -10800)
     setFoot({x:t.position.x+2,z:t.position.z-2},0)
     tick(0);hud()
     return nearbyCar()?.lot
    }`})
  })
  await p.goto(BASE+'/?library&inside')
  await p.waitForSelector('body.indoors #map')
  const check=()=>p.evaluate(()=>window.checkRoom())
  await p.click('#openMap')
  await p.waitForSelector('.map-large #map')
  await p.screenshot({path:'/tmp/interior-large.png'})
  await p.keyboard.press('Escape')
  await p.keyboard.press('f')
  await p.keyboard.press('e')
  await p.keyboard.press('Escape')
  assert.equal((await check())[0],2)
  await p.keyboard.press('g')
  await p.evaluate(()=>window.byDesk())
  await p.keyboard.press('e')
  assert.equal((await check())[0],1)
  await p.keyboard.press('2')
  assert.deepEqual((await check()).slice(3,5),[false,'sit'])
  await p.click('#seat')
  assert.deepEqual((await check()).slice(1,5),[-12.81,6.87,true,''])
  await p.keyboard.press('x')
  assert.equal((await check())[2],7.85)
  await p.evaluate(()=>window.byDoor())
  await p.click('#inside')
  await p.waitForSelector('body:not(.indoors)')
  await p.keyboard.press('2')
  await p.waitForTimeout(500)
  await p.screenshot({path:'/tmp/interior-ground.png'})
  assert.equal(await p.evaluate(()=>window.byCar()),true)
  await p.click('#mode')
  await p.waitForFunction(()=>window.checkRoom()[5]==='car')
  assert.deepEqual(errors,[])
  console.log('Floor plan, exit restrictions, ground, chair and parking lot boarding OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
