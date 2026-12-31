const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1024,height:640}})
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('response',r=>{if(r.url().includes('/textures/history/')&&!r.ok())errors.push(r.url())})
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.testApproach=async()=>{
     const {approach,ticketWalk}=await import('./landmarks/history-approach.js')
     for(const route of [approach,ticketWalk]){
      for(let i=1;i<route.length;i++){
       const [x,z]=route[i-1],[u,v]=route[i],n=Math.ceil(Math.hypot(u-x,v-z)/.25)
       for(let j=0;j<=n;j++){
        const a=7102+x+(u-x)*j/n,b=23+z+(v-z)*j/n
        if(blockedByCar(a,b,floorAt(a,b)))return [a,b]
       }
      }
     }
     return null
    }
    window.advance=n=>{
     keys.shift=true
     for(let i=0;i<n;i++){
      const before=mode
      explore(.05,1)
      if(before!==mode||streetViews===jinViews&&player.position.x>=7101)break
     }
     keys.shift=false;tick(0);hud()
     return {mode,y:player.position.y,x:player.position.x,rideDistance}
    }
    window.climb=()=>{
     setFoot({x:7095.95,z:16},Math.PI/2)
     for(let i=0;i<400&&player.position.z<24.8;i++)explore(.05,1)
     tick(0);hud()
     return {y:player.position.y,z:player.position.z}
    }`})
  })
  await p.goto(BASE+'/?jin')
  await p.waitForSelector('#pan:visible',{timeout:18000})
  assert.equal(await p.evaluate(()=>window.testApproach()),null)
  for(let i=0;i<=41;i++){
   if(i)await p.keyboard.press('v')
   await p.waitForTimeout(350)
   await p.screenshot({path:'/tmp/yjjin'+i+'.png'})
   if(i)assert.ok(await p.locator('body.viewing').count())
  }
  await p.keyboard.press('Escape')
  // Walk up to the pavilion, then climb the western stair under its end bay.
  const near=await p.evaluate(()=>window.advance(1400))
  console.log(near)
  assert.ok(near.x>7090&&near.y>16&&near.y<16.2)
  const top=await p.evaluate(()=>window.climb())
  console.log(top)
  assert.ok(Math.abs(top.y-19.2)<.01&&top.z>24)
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
