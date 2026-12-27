const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  // Run fixed simulation steps between UI frames for the 100 m walk.
  await p.route('**/src/game.js*',async r=>{
   const res=await r.fetch()
   await r.fulfill({response:res,body:(await res.text()).replace('if(!paused&&!$("journal").open)tick(dt)','if(!paused&&!$("journal").open)for(let j=0;j<12;j++)tick(.05)')})
  })
  await p.goto(BASE+'/'+'?pier&winter')
  await p.waitForSelector('#splash',{state:'hidden'})
  for(const name of ['선착장 주차하기','차에서 내리기','해맞이 장소까지 걷기','매도랑 일출 보기']){
   await p.getByRole('button',{name,exact:true}).tap()
   console.log(name)
  }
  for(const name of ['주차장으로 돌아가기','차 타고 마시안 해물칼국수로']){
   await p.getByRole('button',{name,exact:true}).tap()
  }
  await p.waitForFunction(()=>document.querySelector('#goal').textContent.includes('마시안 해물칼국수'))
  await p.keyboard.down('w')
  await p.waitForFunction(()=>+document.querySelector('#speed').textContent>0,{},{timeout:6000})
  await p.getByRole('button',{name:'식당 앞 주차하기'}).waitFor({timeout:24000}).catch(async e=>{
   console.log(await p.locator('#goal').textContent(),await p.locator('#speed').textContent())
   await p.screenshot({path:'/tmp/blocked.jpg'})
   throw e
  })
  await p.keyboard.up('w')
  for(const name of ['식당 앞 주차하기','차에서 내리기','해물칼국수집 들어가기']){
   await p.getByRole('button',{name,exact:true}).tap()
   console.log(name)
  }
  await p.waitForSelector('#mealControls')
  assert.equal(await p.locator('#dishName').textContent(),'마시안 해물칼국수')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
