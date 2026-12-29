const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1100,height:680}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  for(const site of ['t1','t2']){
   await p.goto(BASE+'/?'+site+'&inside&arrival')
   for(const floor of [1,3]){
    await p.click('#culture')
    await p.waitForSelector('#culture:text("관람 종료")')
    if(floor===1){
     await p.click('#showMusic')
     assert.equal(await p.getAttribute('#showMusic','aria-pressed'),'true')
    }
    await p.waitForTimeout(550)
    const name='/tmp/'+site+'-art'+floor
    await p.screenshot({path:name+'.png'})
    await p.setViewportSize({width:390,height:844})
    await p.waitForTimeout(350)
    await p.screenshot({path:name+'-phone.png'})
    await p.keyboard.press('q')
    await p.waitForSelector('#culture:text("관람 종료")',{state:'hidden'})
    await p.setViewportSize({width:1100,height:680})
    if(site==='t2'){
     if(floor===3)await p.setViewportSize({width:390,height:844})
     await p.click('#mediaTower')
     for(const work of ['hello','mobile','wall']){
      await p.waitForSelector('#nextArt:visible')
      await p.waitForTimeout(350)
      await p.screenshot({path:'/tmp/t2-'+work+'-'+floor+'.png'})
      await p.click('#nextArt')
     }
     await p.keyboard.press('q')
     await p.waitForSelector('#nextArt',{state:'hidden'})
     await p.setViewportSize({width:1100,height:680})
    }
    if(site==='t1'){
     if(floor===3)await p.setViewportSize({width:390,height:844})
     await p.click('#firstTour')
     for(const work of ['light','led','heritage','benches']){
      await p.waitForSelector('#nextArt:visible')
      await p.waitForTimeout(350)
      await p.screenshot({path:'/tmp/t1-'+work+'-'+floor+'.png'})
      await p.click('#nextArt')
     }
     await p.keyboard.press('q')
     await p.waitForSelector('#nextArt',{state:'hidden'})
     await p.setViewportSize({width:1100,height:680})
     await p.click('#mediaTower')
     await p.waitForSelector('#mediaTower:text("관람 종료")')
     await p.waitForTimeout(400)
     await p.screenshot({path:'/tmp/tower-'+floor+'.png'})
     await p.setViewportSize({width:390,height:844})
     await p.waitForTimeout(350)
     await p.screenshot({path:'/tmp/tower-mobile.png'})
     await p.click('#mediaTower')
     await p.setViewportSize({width:1100,height:680})
    }
    if(floor===1){
     await p.click('#lift')
     await p.waitForSelector('#place:text("3F")')
    }
    console.log(site,floor)
   }
  }
  await p.goto(BASE+'/?t1&inside&art=benches')
  await p.click('#walkArt')
  await p.waitForSelector('#place:text("2F")')
  await p.click('#seat',{timeout:6000})
  await p.waitForSelector('#seat:text("일어나기")',{timeout:6000})
  await p.screenshot({path:'/tmp/t1-art-seat.png'})
  await p.click('#seat')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
