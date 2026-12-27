const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1170,height:760}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  await page.goto(BASE+'/?yonggungsa')
  await page.waitForSelector('#splash',{state:'hidden'})
  await page.waitForSelector('#pan:visible',{timeout:35000})
  assert.equal(await page.locator('#place').textContent(),'용궁사')
  for(let i=0;i<=14;i++){
   if(i)await page.keyboard.press('v')
   if(i>=7&&i<=8)continue
   await page.waitForTimeout(500)
   await page.screenshot({path:'/tmp/temple-'+i+'.jpg'})
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('body:not(.viewing)')
  await page.goto(BASE+'/?baegunsa')
  await page.waitForSelector('#splash',{state:'hidden'})
  await page.waitForSelector('#pan:visible',{timeout:35000})
  assert.equal(await page.locator('#place').textContent(),'백운사')
  await page.screenshot({path:'/tmp/temple-court.jpg'})
  for(let i=1;i<=3;i++){
   await page.keyboard.press('v')
   await page.waitForTimeout(450)
   assert.match(await page.locator('#pan').textContent(),/백운사/)
   await page.screenshot({path:'/tmp/baegunsa-'+i+'.jpg'})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
