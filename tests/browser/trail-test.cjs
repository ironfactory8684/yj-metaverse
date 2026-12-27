const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:600}})
  const errors=[]
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  for(const section of ['','sea','west','bench']){
   await page.goto(BASE+'/?trail='+section)
   await page.waitForSelector('body.onfoot',{timeout:60000})
   await page.waitForTimeout(1600)
   await page.screenshot({path:'/tmp/trail'+section+'.png'})
   if(section==='bench'){
    await page.locator('#seat').click({timeout:5000})
    await page.waitForSelector('body.onfoot',{state:'detached',timeout:5000})
    await page.keyboard.press('x')
    await page.waitForSelector('body.onfoot',{timeout:5000})
   }
   assert.deepEqual(errors,[])
   console.log('OK',section||'deer')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
