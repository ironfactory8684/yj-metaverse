const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(10000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
   window.testStep=(n=0)=>{
    for(let i=0;i<n;i++)tick(.05)
    hud();renderer.render(indoor?.hall.scene??scene,cam)
    return {platform:!!indoor?.hall.updateRail,power:pad.power,air:pad.air,pose:pad.gesture,speed,...player.position}
   }`})
  })
  await p.goto(BASE+'/?yeongjong-station')
  await p.waitForFunction(()=>!!window.testStep)
  const state=(n=0)=>p.evaluate(n=>window.testStep(n),n)
  const snap=name=>p.screenshot({path:'/tmp/yst-'+name+'.png'})
  const cdp=await p.context().newCDPSession(p)
  const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
  async function center(selector,id){
   const {x,y,width,height}=await p.locator(selector).boundingBox()
   return {x:x+width/2,y:y+height/2,id}
  }
  await snap('start')
  for(const pose of ['wave','dance','sit']){
   await p.tap('[data-pose='+pose+']')
   assert.equal((await state(3)).pose,pose)
   await snap(pose)
  }
  const stick=await center('#stick',1),jump=await center('#leap',2)
  stick.y-=55
  await touch('Start',stick)
  assert.ok((await state(9)).speed>4)
  await touch('Start',stick,jump)
  const air=await state(3)
  console.log(air)
  assert.ok(air.power&&air.air>0&&air.speed>4)
  await snap('air')
  for(let i=0;i<4;i++){
   const s=await state(10)
   if(s.y===8)break
  }
  const hall=await state(121)
  console.log(hall)
  await snap('hall')
  assert.equal(hall.y,8)
  // Past the ticket gates the walk continues inside the station.
  const end=await state(60)
  console.log(end)
  assert.ok(end.platform&&end.power===0)
  await touch('End')
  assert.equal((await state()).power,0)
  // Indoors the same button opens the station plan, so return to the forecourt first.
  await p.goto(BASE+'/?yeongjong-station')
  await p.waitForFunction(()=>!!window.testStep)
  await p.tap('#openMap')
  await snap('map')
  const labels=await p.innerText('#atlas')
  assert.ok(labels.includes('영종역')&&!/[13]F/.test(labels))
  await p.keyboard.press('Escape')
  await p.setViewportSize({width:844,height:390})
  await p.waitForFunction(()=>innerWidth>innerHeight&&document.querySelector('body>canvas').clientWidth===innerWidth)
  await p.waitForTimeout(250)
  await snap('land')
  const side=await center('#stick',1)
  side.x+=16
  await touch('Start',side)
  const slow=await state(14)
  assert.ok(slow.speed>0&&slow.speed<2)
  await touch('End')
  await p.tap('#openMap')
  await p.getByRole('button',{name:'영종역',exact:true}).tap()
  await p.tap('#jump')
  assert.ok((await state()).z< -2470)
  await snap('land-station')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
