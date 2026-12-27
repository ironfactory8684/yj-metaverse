require('node:fs').mkdirSync('artifacts/screenshots',{recursive:true})
const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1120,height:650}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,350))}})
  await p.goto(BASE)
  await p.waitForFunction(()=>document.querySelector('#place').textContent.length>0)
  const capture=async name=>{await p.waitForTimeout(220);await p.screenshot({path:(name.startsWith('/')?name:'artifacts/screenshots/'+name)+'.png'})}
  await capture('preview')
  await p.keyboard.press('m')
  await capture('overview')
  for(const [label,name] of [['구읍뱃터','port'],['운서역','unseo'],['미단시티','midan'],['청라하늘대교','sky'],['영종대교','bridge'],['영종하늘도시','city']]){
   await p.getByRole('button',{name:label,exact:true}).click()
   await p.click('#jump')
   await capture('/tmp/yj-'+name)
   console.log(label,await p.locator('#place').textContent())
   await p.keyboard.press('m')
  }
  await p.getByRole('button',{name:'청라하늘대교'}).click()
  await p.click('#navigate')
  await p.waitForSelector('#atlas',{state:'hidden'})
  await p.keyboard.down('w');await p.waitForTimeout(1300)
  await p.keyboard.up('w')
  assert.ok(Number(await p.locator('#speed').textContent())>0)
  console.log(await p.locator('#goal').innerText())
  await p.keyboard.press('p')
  await p.waitForFunction(()=>document.querySelector('#msg').innerText.includes('일시정지'))
  await p.setViewportSize({width:390,height:844})
  await p.click('#openMap')
  await p.click('#fit')
  await capture('/tmp/yj-phone')
  // Advance the same driving physics in fixed steps, without drawing every frame.
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    let ahead=0
    const wallClock=Date.now
    Date.now=()=>wallClock()+ahead
    window.simulateTrip=(i,j)=>{
     jump(places[i]);navigate(places[j]);keys.w=true
     for(let n=0;n<15000&&driver.target;n++){ahead+=100;tick(.1)}
     keys.w=false
     return distance(point(driver),point(places[j]))<.2&&!driver.target&&speed===0
    }`})
  })
  await p.reload()
  await p.waitForFunction(()=>window.simulateTrip!==undefined)
  for(const [i,j] of [[0,3],[1,2],[2,4],[10,0]]) {
   assert.ok(await p.evaluate(([i,j])=>window.simulateTrip(i,j),[i,j]))
   console.log('arrival',i,j)
  }
  assert.equal(errors.length,0)
 }finally{await b.close()}
})()
