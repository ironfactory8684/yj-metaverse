const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1024,height:640}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.advance=n=>{
     keys.shift=true
     for(let i=0;i<n;i++){
      const before=mode
      explore(.05,1)
      if(before!==mode||streetViews===jinViews&&player.position.x>=7101)break
     }
     keys.shift=false;tick(0);hud()
     return {mode,y:player.position.y,x:player.position.x,rideDistance}
    }`})
  })
  await p.goto('http://127.0.0.1:8092/?jin')
  await p.waitForSelector('#pan:visible',{timeout:18000})
  for(let i=0;i<=8;i++){
   if(i)await p.keyboard.press('v')
   await p.waitForTimeout(350)
   await p.screenshot({path:'/tmp/yjjin'+i+'.png'})
   if(i)assert.ok(await p.locator('body.viewing').count())
  }
  await p.keyboard.press('Escape')
  const top=await p.evaluate(()=>window.advance(1400))
  console.log(top)
  assert.ok(top.x>7100&&top.y>=19)
  await p.screenshot({path:'/tmp/yjjintop.png'})
  await p.setViewportSize({width:390,height:844})
  await p.click('#pan')
  await p.waitForSelector('body.viewing')
  await p.screenshot({path:'/tmp/yjjin-mobile.png'})
  await p.click('#jinWalk')
  await p.waitForSelector('body:not(.viewing)')
  assert.ok(Math.abs((await p.evaluate(()=>window.advance(0))).x-7085)<.1)
  await p.click('#pan')
  await p.click('#pan')
  await p.keyboard.press('e')
  await p.waitForSelector('body:not(.viewing)')
  assert.ok(Math.abs((await p.evaluate(()=>window.advance(0))).x-7053)<.1)
  await p.click('#pan')
  await p.click('#w')
  await p.waitForSelector('body:not(.viewing)')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
