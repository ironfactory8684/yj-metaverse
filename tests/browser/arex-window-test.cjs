const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1100,height:680}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.messages=[];window.finished=[]
   const speak=speechSynthesis.speak.bind(speechSynthesis)
   speechSynthesis.speak=message=>{
    messages.push([message.lang,message.text])
    message.addEventListener('end',()=>finished.push(message.text))
    message.addEventListener('error',e=>console.warn(e.error))
    speak(message)
   }
   window.chimes=0;window.motors=0;window.samples=0
   const bufferStart=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){samples++;return bufferStart.apply(this,args)}
   const start=OscillatorNode.prototype.start
   OscillatorNode.prototype.start=function(...args){
    if(this.frequency.value===659.25||this.frequency.value===880)chimes++
    if(this.frequency.value===80)motors++
    return start.apply(this,args)
   }
  })
  page.on('console',m=>{if(m.type()==='warning'&&m.text().length<60)console.log(m.text())})
  await page.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:(await response.text()).replace('frame(last)','tick(0);hud()')+`
    window.view=(seconds=0)=>{
     if(!indoor.cabinSeat){heading=-Math.PI*.4;pitch=-.07}
     for(let i=0;i<Math.round(seconds*10);i++)tick(.1)
     tick(0);hud();renderer.render(indoor.hall.scene,cam)
     return [indoor.n,indoor.travel,renderer.info.render.calls]
    }
   `})
  })
  await page.goto(BASE+'/?arex=yeongjong')
  await page.waitForFunction(()=>!!window.view,null,{timeout:15000})
  const speechDone=()=>page.waitForFunction(()=>finished.length===messages.length,null,{timeout:11000})
  const next=async(name,en)=>{
   const messages=await page.evaluate(()=>window.messages.slice(-2))
   assert.deepEqual(messages,[['ko-KR','다음 역은 '+name+'입니다.'],['en-US','The next stop is '+en+'.']])
   assert.match(await page.locator('#msg').innerText(),/다음 역은 .*Next stop/)
   await speechDone()
  }
  const step=async(seconds,name)=>{
   const state=await page.evaluate(t=>window.view(t),seconds)
   if(name){
    console.log(name,state)
    await page.screenshot({path:'/tmp/arex-'+name+'.png'})
   }
   return state
  }
  await page.click('#inside')
  await step(0)
  await page.click('#seat')
  await step(0)
  await page.click('#lift')
  await step(4.4)
  assert.ok(await page.evaluate(()=>samples>=4))
  await step(4.6,'village')
  await next('운서역','Unseo')
  assert.ok(await page.evaluate(()=>motors>0))
  await step(3,'hills')
  await step(3,'unseo')
  assert.equal((await step(4,'arrival'))[0],1)
  await speechDone()
  assert.match(await page.locator('#msg').innerText(),/운서역/)
  console.log('Korean voices',await page.evaluate(()=>speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ko')).length))
  assert.deepEqual(await page.evaluate(()=>messages.slice(-1)),[['ko-KR','이번 역은 운서역입니다.']])
  assert.equal(await page.evaluate(()=>chimes),2)
  await page.click('#railSound')
  const mutedStart=await page.evaluate(()=>samples)
  await step(15,'highway')
  await step(6,'tunnel')
  await step(4,'cargo')
  assert.match(await page.locator('#msg').innerText(),/공항화물청사역/)
  assert.equal(await page.evaluate(()=>messages.length),3)
  assert.equal(await page.evaluate(()=>samples),mutedStart)
  assert.equal(await page.evaluate(()=>chimes),2)
  await page.setViewportSize({width:390,height:844})
  await page.click('#railSound')
  const t1=['인천공항 제일 터미널역','Incheon Airport Terminal 1']
  const t2=['인천공항 제이 터미널역','Incheon Airport Terminal 2']
  async function leg(seconds,station,shot){
   await step(seconds-9)
   await next(...station)
   await step(9,shot)
   assert.deepEqual(await page.evaluate(()=>messages.at(-1)),['ko-KR','이번 역은 '+station[0]+'입니다.'])
   await speechDone()
  }
  await leg(21,t1,'t1')
  await leg(22,t2,'t2')
  await step(9)
  assert.equal(await page.evaluate(()=>messages.length),9)
  assert.equal(await page.evaluate(()=>chimes),6)
  await page.click('#lift')
  await step(0)
  await page.click('#inside')
  await step(0)
  await page.click('#inside')
  await leg(18,t1)
  await leg(21,['공항화물청사역','Incheon International Airport Cargo Terminal'])
  await leg(25,['운서역','Unseo'])
  await leg(23,['영종역','Yeongjong'])
  assert.equal(await page.evaluate(()=>messages.length),21)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
