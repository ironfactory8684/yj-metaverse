const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const out='artifacts/climate'
require('node:fs').mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1060,height:640}})
  p.setDefaultTimeout(13000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1300))})
  for(const [site,modes] of [['walk',['night-clear','night-rain','day-fog','day-cloudy','day-clear']],['unseo',['night-clear','day-rain']],['masian',['sunset-clear','night-clear','day-rain']]]){
   await p.goto(BASE+'/?'+site)
   await p.waitForSelector('#splash',{state:'hidden'})
   if(site==='masian')for(let i=0;i<2;i++)await p.click('#pan')
   if(site==='unseo')await p.setViewportSize({width:390,height:844})
   else await p.setViewportSize({width:1060,height:640})
   const place=await p.innerText('#place')
   for(const mode of modes){
    const [period,weather]=mode.split('-')
    await p.click('#openMap')
    await p.click('#sunTour')
    if(site==='unseo'&&mode==='night-clear')await p.screenshot({path:out+'/menu.png'})
    await p.selectOption('#period',period)
    await p.selectOption('#weather',weather)
    await p.click('#climate button')
    await p.waitForSelector('#atlas',{state:'hidden'})
    await p.waitForTimeout(600)
    assert.equal(await p.innerText('#place'),place)
    await p.screenshot({path:out+'/'+(site||'town')+'-'+mode+'.png'})
    console.log(site,mode)
    assert.deepEqual(errors,[])
   }
  }
 }finally{await browser.close()}
})()
