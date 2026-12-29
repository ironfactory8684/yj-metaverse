const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
  const errors=[]
  async function enter(query,options){
   const p=await (await browser.newContext(options)).newPage()
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>{errors.push(e);console.error(e)})
   await p.route('**/game.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\nwindow.seen=()=>({mode,x:player.position.x,z:player.position.z,roster:live.roster(),signs:scene.children.flatMap(g=>g.children).filter(c=>c.isSprite&&c.visible&&c.material.map?.image?.width===256).length})'})
   })
   await p.goto(BASE+query)
   await p.waitForFunction(()=>window.seen&&document.querySelector('#online').textContent.includes('명'))
   return p
  }
  const a=await enter('/?seaside',{viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const b=await enter('/?library',{viewport:{width:900,height:600}})
  await a.click('#togetherOpen')
  await a.fill('#visitorName','<b>영종이</b>')
  await a.click('#nameForm button')
  assert.equal(await a.inputValue('#visitorName'),'b영종이b')
  await a.fill('#visitorName','영종이')
  await a.click('#nameForm button')
  await a.waitForFunction(()=>document.querySelector('#online').textContent.includes('영종이'))
  await a.screenshot({path:'/tmp/yj-together.png'})
  await a.click('#togetherClose')
  await b.click('#togetherOpen')
  const row=b.locator('#visitors li',{hasText:'영종이'})
  await row.waitFor()
  await row.getByRole('button',{name:'옆으로 가기'}).click()
  const [here,there]=await Promise.all([a,b].map(p=>p.evaluate(()=>seen())))
  assert.equal(there.mode,'walk')
  assert.ok(Math.hypot(here.x-there.x,here.z-there.z)<3)
  await b.waitForFunction(()=>seen().signs===1)
  await a.click('#togetherOpen')
  await a.getByRole('button',{name:'안녕하세요!'}).click()
  await b.waitForFunction(()=>seen().signs===2)
  await b.screenshot({path:'/tmp/yj-greeting.png'})
  await b.waitForFunction(()=>seen().signs===1)
  await a.reload()
  await a.waitForFunction(()=>document.querySelector('#online').textContent.includes('영종이'))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
