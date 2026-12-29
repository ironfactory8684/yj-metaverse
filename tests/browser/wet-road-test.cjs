const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    import {roadWetness} from "./environment/city-lights.js"
    window.rainTest=async weather=>{
     advanceSun.night()
     climate.select('night',weather)

     for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)
     return [roadWetness.value,climate.isNight,renderer.getRenderTarget()===null]
    }`})
  })
  await p.goto(process.env.BASE_URL+'/?city',{waitUntil:'commit'})
  await p.waitForFunction(()=>window.rainTest!==undefined)
  for(const weather of ['rain','clear']){
   assert.deepEqual(await p.evaluate(w=>window.rainTest(w),weather),[weather==="rain"?1:0,true,true])
   await p.screenshot({path:'/tmp/yj-'+weather+'.png'})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
