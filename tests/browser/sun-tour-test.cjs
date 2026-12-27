const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:960,height:600}})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>console.error(e))
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
  await p.goto(process.env.TEST_URL||BASE+'/')
  await p.waitForSelector('#splash',{state:'hidden'})
  for(const [i,name] of ['거잠포선착장','백운산','왕산해수욕장','선녀바위해수욕장','마시안해변'].entries()){
   await p.click('#openMap')
   await p.click('#sunTour')
   await p.locator('#sunSpots img').nth(i).evaluate(img=>img.decode())
   await p.locator('#sunSpots button').nth(i).click()
   await p.waitForSelector('#atlas',{state:'hidden'})
   await p.waitForTimeout(700)
   console.log(name,await p.textContent('#place'))
   if(process.env.SUN_SHOTS)await p.screenshot({path:'/tmp/yjs'+i+'.jpg'})
   await p.waitForFunction(n=>document.querySelector('#place').textContent.includes(n),name)
  }
  await p.click('#openMap')
  await p.click('#sunTour')
  await p.click('#dayMode')
  assert.equal(await p.isVisible('#sunAlbum'),false)
 }finally{await browser.close()}
})()
