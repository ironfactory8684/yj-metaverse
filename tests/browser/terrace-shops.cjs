const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const dir='artifacts/shops'
require('node:fs').mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1200,height:710}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  const shot=async name=>{
   await p.waitForTimeout(320)
   await p.screenshot({path:dir+'/'+name+'.jpg'})
   console.log(name)
  }
  for(const [key,title] of [['dalim','달임빵'],['bakery','자연도소금빵'],['cu','CU']]){
   await p.goto(BASE+'/?'+key)
   await p.waitForSelector('#harborStart:visible')
   assert.ok((await p.innerText('#harborStart')).includes(title))
   await p.keyboard.press('e')
   await p.waitForSelector('#tourAction:visible')
   // The panel opens one frame before its title is written.
   await p.locator('.voyage strong').filter({hasText:title}).waitFor()
   await shot(key)
   await p.keyboard.down('w');await p.waitForTimeout(840);await p.keyboard.up('w')
   await p.mouse.move(550,330);await p.mouse.down();await p.mouse.move(key==='cu'?750:550,270,{steps:3});await p.mouse.up()
   await shot(key+'-shelf')
   await p.click('#tourAction')
   await p.waitForSelector('#harborStart:visible')
   assert.ok((await p.innerText('#harborStart')).includes(title))
  }
  await p.setViewportSize({width:390,height:844})
  await p.click('#harborStart')
  await p.waitForSelector('#tourAction:visible')
  await shot('mobile')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#harborStart:visible')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
