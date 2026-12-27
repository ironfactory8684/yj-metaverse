const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const out='artifacts/tides'
require('node:fs').mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
  const page=await browser.newPage({viewport:{width:1120,height:650}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,200))}})
  await page.route('**/game.js*',async route=>{
   const response=await route.fetch()
   const body=(await response.text()).replace('const busTime=live.now()','const busTime=window.gameTime??live.now()')
   await route.fulfill({response,body:body+`
    window.shoreTest=(ms,x,z,move=false)=>{
     window.gameTime=ms
     if(move)setFoot({x,z},0)
     tick(.016);hud()
     return {level:sea.position.y,open:tide.open,pass:canWalk(x,z,floorAt(x,z)),x:player.position.x,z:player.position.z,y:player.position.y,
      dry:!retreat(player.position.x,player.position.z),status:$('tide').innerText}
    }`})
  })
  // Simulate a second client's clock running four minutes fast.
  const peer=await browser.newPage({viewport:{width:480,height:780}})
  await peer.addInitScript(()=>{const now=Date.now;Date.now=()=>now()+240000})
  peer.on('pageerror',e=>errors.push(e.message))
  await Promise.all([page,peer].map(async p=>{
   await p.goto(BASE+'/?silmi')
   await p.waitForFunction(()=>document.querySelector('#online').textContent.includes('나 #')&&document.querySelector('#tide b').innerText.length>0)
  }))
  const times=await Promise.all([page,peer].map(p=>p.evaluate(()=>{
   const text=document.querySelector('#tide b').textContent
   const [,m,s]=text.match(/(\d+):(\d+)/)
   return Number(m)*60+Number(s)
  })))
  console.log('shared change countdown',times)
  assert.ok(Math.abs(times[0]-times[1])<=2)
  await peer.close()
  for(const [key,x,z] of [['silmi',-8996,9722.75],['masian',-7440,6595],['hanagae',-8210,11518]]){
   await page.goto(BASE+'/?'+key)
   await page.waitForFunction(()=>!!window.shoreTest)
   await page.waitForSelector('#pan:visible')
   const state=(ms,move)=>page.evaluate(a=>window.shoreTest(...a),[ms,x,z,move])
   const low=await state(0,true)
   console.log(key,low)
   assert.ok(low.pass&&low.dry&&low.x===x&&low.y>low.level&&low.y<-.43)
   const high=await state(360000)
   console.log(key,high)
   assert.ok(!high.pass&&high.dry&&high.x!==x&&high.y>high.level)
   assert.ok((await state(719999)).pass)
   if(key==='silmi'){
    assert.equal((await state(177061,true)).pass,true)
    assert.equal((await state(177062)).pass,false)
   }
   for(let i=0;i<(key==='hanagae'?1:2);i++)await page.click('#pan')
   for(const [phase,ms] of [['low',0],['high',360000]]){
    await state(ms)
    await page.waitForTimeout(350)
    await page.screenshot({path:out+'/'+key+'-'+phase+'.png'})
    assert.deepEqual(errors,[])
   }
   if(key!=='silmi'){
    for(let i=0;i<(key==='masian'?2:5);i++)await page.click('#pan')
    await page.waitForFunction(()=>document.querySelector('#pan').innerText.includes('갯벌 생태'))
    for(const [phase,ms] of [['low',0],['high',360000]]){
     await state(ms)
     await page.waitForTimeout(420)
     await page.screenshot({path:out+'/'+key+'-life-'+phase+'.png'})
     assert.deepEqual(errors,[])
    }
   }
   if(key==='silmi'){
    await page.setViewportSize({width:390,height:844})
    await page.screenshot({path:out+'/phone.png'})
    await page.setViewportSize({width:1120,height:650})
   }
  }
 }finally{await browser.close()}
})()
