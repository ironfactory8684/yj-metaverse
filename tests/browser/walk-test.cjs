const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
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
    let sim=0
    live.now=()=>sim
    live.queue=()=>false
    window.inspectRail=(d,a)=>{
     let lo=0,hi=duration
     for(let i=0;i<32;i++){
      const mid=(lo+hi)/2
      if(bikeMotion(0,mid,{}).distance<d)lo=mid
      else hi=mid
     }
     sim=ticket.depart+hi;look=a;pitch=0;speed=0;tick(0);hud()
    }
    window.advance=n=>{
     keys.shift=true
     for(let i=0;i<n;i++){
      const before=mode
      if(waiting)sim=ticket.depart
      else if(mode==="ride")sim+=50
      explore(.05,1)
      if(before!==mode||streetViews===jinViews&&player.position.x>=7101)break
     }
     keys.shift=false
     // Boarding continues after the approach, in the regular frame loop.
     for(let frame=0;accessMotion&&frame<240;frame++)tick(.05)
     tick(0);hud()
     return {mode,y:player.position.y,x:player.position.x,rideDistance}
    }`})
  })
  await p.goto(BASE+'/?seaside')
  await p.waitForFunction(()=>window.advance!==undefined,null,{timeout:10000})
  const run=n=>p.evaluate(n=>window.advance(n),n)
  const snap=async name=>p.screenshot({path:'/tmp/walk-'+name+'.png'})
  assert.equal((await run(0)).mode,'walk')
  await snap('start')
  for(let i=1;i<=9;i++){
   await p.keyboard.press('v')
   await p.waitForFunction(()=>document.body.classList.contains('viewing'))
   if(i>=4)await snap('view'+i)
  }
  await p.keyboard.press('Escape')
  assert.equal((await run(18)).mode,'walk')
  await p.click('#ride')
  assert.equal((await run(1)).mode,'ride')
  await run(240)
  await snap('bike')
  assert.ok((await run(1600)).rideDistance>650)
  const resume=await run(0)
  for(const [d,a,name] of [[465,0,'tunnel'],[835,-.47,'ring'],[996,.79,'cafe'],[1040,1.2,'pool'],[1190,0,'falls'],[1212,0,'water'],[1650,0,'coast'],[2500,.9,'court'],[2770,0,'end'],[4410,0,'back']]){
   await p.evaluate(([d,a])=>window.inspectRail(d,a),[d,a])
   await snap(name)
  }
  await p.evaluate(d=>window.inspectRail(d,0),resume.rideDistance)
  assert.equal((await run(4900)).mode,'ride')
  const back=await run(2700)
  assert.ok(back.rideDistance>2800)
  assert.equal((await run(4100)).mode,'walk')
  await p.click('#tour')
  await snap('hill')
  const top=await run(1400)
  console.log(top)
  // The hill top in front of the pavilion. jin-test climbs its stair.
  assert.ok(top.y>16&&top.x>7090)
  await snap('top')
  await p.goto(BASE+'/?walk')
  await p.waitForFunction(()=>window.advance!==undefined)
  assert.equal((await run(40)).mode,'walk')
  await p.keyboard.press('c')
  assert.equal((await run(0)).mode,'car')
  await p.keyboard.press('c')
  await p.setViewportSize({width:390,height:844})
  await p.goto(BASE+'/?seaside')
  await p.waitForFunction(()=>window.advance!==undefined)
  assert.equal((await run(18)).mode,'walk')
  await p.click('#ride')
  assert.equal((await run(1)).mode,'ride')
  await snap('mobile')
  await p.click('#ride')
  assert.equal((await run(0)).mode,'walk')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
