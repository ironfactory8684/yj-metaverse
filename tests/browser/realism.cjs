const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const {mkdirSync}=require('node:fs')
const out=process.argv[2]||'artifacts/realism'
mkdirSync(out,{recursive:true})

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1120,height:650}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'||/shader error/i.test(m.text()))errors.push(m.text())})
  async function capture(name){
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   await page.screenshot({path:out+'/'+name+'.png'})
   assert.deepEqual(errors,[])
  }
  for(const region of ['port','city']){
   await page.goto(BASE+'/?'+region)
   await page.waitForSelector('#pan:visible')
   await capture(region)
   if(region==='port'){
    for(let i=0;i<4;i++)await page.click('#pan')
    await capture('sea')
   }
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('body:not(.viewing)')
  await page.setViewportSize({width:390,height:844})
  await page.keyboard.down('w')
  await page.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>8)
  await capture('drive')
  await page.keyboard.up('w')
  console.log('Harbor, sea, city and portrait driving passed',out)
 }finally{await browser.close()}
})()
