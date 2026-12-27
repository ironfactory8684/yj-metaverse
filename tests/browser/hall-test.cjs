const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:680}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  p.on('console',m=>{if(m.type()==='error')errors.push(Error(m.text()))})
  for(const terminal of ['t1','t2']){
   await p.goto(BASE+'/?'+terminal+(terminal==='t1'?'':'&inside'))
   if(terminal==='t1')await p.click('#inside',{timeout:15000})
   await p.waitForSelector('#lift:visible',{timeout:15000})
   for(const f of [3,1]){
    await p.waitForTimeout(500)
    assert.match(await p.locator('#place').innerText(),new RegExp(f+'F'))
    await p.screenshot({path:'/tmp/'+terminal+'hall'+f+'.png'})
    if(f===3){
     await p.keyboard.press('m')
     await p.waitForSelector('#map[width="600"]')
     await p.locator('#map').screenshot({path:'/tmp/'+terminal+'detail.png'})
     await p.keyboard.press('m')
     await p.waitForSelector('#map[width="300"]')
    }
    await p.keyboard.down('w');await p.waitForTimeout(1200)
    assert.ok(Number(await p.locator('#speed').innerText())>0)
    await p.keyboard.up('w')
    if(f===3)await p.keyboard.press('f')
   }
   await p.setViewportSize({width:390,height:844})
   await p.click('#descend')
   await p.waitForSelector('#place:text("2F")')
   await p.screenshot({path:'/tmp/'+terminal+'hall2.png'})
   await p.keyboard.press('g')
   await p.waitForSelector('#place:text("1F")')
   await p.click('#lift');await p.waitForTimeout(400)
   await p.screenshot({path:'/tmp/'+terminal+'mobile.png'})
   await p.click('#inside');await p.waitForSelector('#lift',{state:'hidden'})
   await p.setViewportSize({width:1100,height:680})
   if(errors.length)throw errors[0]
  }
 }finally{await browser.close()}
})()
