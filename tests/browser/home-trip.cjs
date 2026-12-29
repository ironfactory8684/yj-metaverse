const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.goto(BASE+'/?homecoming')
  p.setDefaultTimeout(10000)
  const click=name=>p.getByRole('button',{name}).click()
  const snap=async name=>p.screenshot({path:'/tmp/home-'+name+'.jpg'})
  await p.waitForSelector('#homeTrip')
  await p.waitForSelector('#splash',{state:'detached'});await snap('start')
  for(const choice of [/202번/,/택시 · 하늘도시/]){
   await click(choice)
   await click('바로 도착')
   await p.getByText('하늘도시 · 한라비발디 도착').waitFor()
   await click('다시 타기')
  }
  await click(/223번/)
  await snap('bus')
  await click('외부 보기')
  await click('바로 도착')
  await p.getByText('운서역 도착').waitFor()
  await snap('end')
  await click('다시 타기')
  await click(/택시 · 국제업무단지/)
  await snap('taxi')
  await click('바로 도착')
  await p.getByText('국제업무단지(공항청사) 도착').waitFor()
  await p.route('**/game.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    const stop=routes.find(r=>r.number==='205').legs.find(l=>l.name==='영종하늘도서관')
    live.now=()=>1000*(stop.start+2)
   `})
  })
  await p.goto(BASE+'/?bus')
  await p.click('#luggage')
  await p.click('#bus205')
  await p.waitForFunction(()=>document.getElementById('place').textContent.includes('캐리어'))
  await snap('normal')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
