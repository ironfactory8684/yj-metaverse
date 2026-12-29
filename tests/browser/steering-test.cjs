const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:800,height:520},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    const origin=player.position.clone(),axis=heading
    window.steeringState=()=>({
     lateral:(player.position.z-origin.z)*cos(axis)-(player.position.x-origin.x)*sin(axis),
     wheel:driver.pose?.wheel??0,angle:wrap(-player.rotation.y-PI/2-axis),speed,paused
    })
    window.replay=(seconds)=>{for(let i=0;i<Math.round(seconds*60);i++)tick(1/60)}
   `})
  })
  let resume
  const hold=new Promise(resolve=>{resume=resolve})
  await p.route('**/island.json',async route=>{await hold;await route.continue()})
  await p.goto(BASE+'/?city',{waitUntil:'commit'})
  await p.waitForSelector('#splash:visible')
  await p.screenshot({path:'/tmp/yj-splash.png'})
  resume()
  await p.waitForSelector('#splash',{state:'detached'})
  await p.waitForFunction(()=>window.steeringState!==undefined)
  const state=()=>p.evaluate(()=>window.steeringState())
  const run=seconds=>p.evaluate(t=>window.replay(t),seconds)
  await p.keyboard.down('w')
  await p.waitForFunction(()=>window.steeringState().speed>8)
  await p.keyboard.down('d')
  await p.waitForFunction(()=>window.steeringState().lateral>.32)
  await p.keyboard.up('d')
  await p.keyboard.up('w')
  await p.keyboard.press('p')
  const right=await state()
  assert.ok(right.lateral>0)
  await run(.6)
  const settled=await state()
  assert.ok(Math.abs(settled.wheel)<.002&&settled.lateral>.3)
  await p.keyboard.down('ArrowLeft');await run(.38)
  await p.keyboard.up('ArrowLeft')
  const left=await state()
  assert.ok(left.angle<0&&left.lateral<settled.lateral)
  await p.keyboard.press('r')
  await p.keyboard.press('p')
  await p.keyboard.down('s');await run(.6)
  await p.keyboard.down('d');await run(.35)
  const reverse=await state()
  assert.ok(reverse.speed<0&&reverse.angle<0)
  await p.keyboard.up('s');await p.keyboard.up('d')
  await p.keyboard.press('r')
  await p.setViewportSize({width:390,height:844})
  const cdp=await p.context().newCDPSession(p)
  await p.waitForSelector('body.driving #stick:visible')
  await p.screenshot({path:'/tmp/yj-drivepad.png'})
  const center=async (sel,id)=>{
   const r=await p.locator(sel).boundingBox()
   return {x:r.x+r.width/2,y:r.y+r.height/2,id}
  }
  const stick=await center('#stick',1),brake=await center('#brake',2)
  const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
  const forward={...stick,y:stick.y-46}
  await touch('Start',forward)
  await run(.6)
  assert.ok((await state()).speed>3)
  const diagonal={...forward,x:stick.x-26}
  await touch('Move',diagonal)
  await run(.33)
  assert.ok((await state()).wheel<-.05)
  await touch('Start',diagonal,brake)
  await run(.9)
  assert.equal((await state()).speed,0)
  await touch('End')
  await run(.6)
  assert.ok(Math.abs((await state()).wheel)<.02)
  await touch('Start',{...stick,y:stick.y+45})
  await run(.5)
  assert.ok((await state()).speed<0)
  await touch('End')
  await p.tap('#recover')
  await p.setViewportSize({width:844,height:390})
  await p.waitForTimeout(400)
  await p.screenshot({path:'/tmp/yj-drivewide.png'})
  console.log({right,settled,left,reverse,touch:await state()})
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
