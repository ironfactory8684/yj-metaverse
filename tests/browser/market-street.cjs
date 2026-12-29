const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const dir='artifacts/markets'
require('node:fs').mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1200,height:700}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  const shot=async name=>{
   await p.waitForTimeout(450)
   await p.screenshot({path:dir+'/'+name+'.jpg'})
   console.log(name)
  }
  const go=async q=>{
   await p.goto(BASE+'/?'+q)
   await p.waitForSelector('#pan:visible')
  }
  await go('tourist-market')
  await p.waitForSelector('#harborStart:visible')
  await shot('door')
  await p.click('#harborStart')
  await p.waitForSelector('#tourAction:visible')
  assert.match(await p.innerText('.voyage strong'),/영종관광어시장/)
  await shot('tourist')
  await p.keyboard.down('ArrowRight');await p.waitForTimeout(750);await p.keyboard.up('ArrowRight')
  await shot('tank')
  await p.keyboard.press('e')
  await p.waitForSelector('#harborStart:visible')
  assert.match(await p.innerText('#harborStart'),/영종관광/)
  await go('market')
  await p.click('#harborStart')
  await p.waitForSelector('#tourAction:visible')
  await shot('gueup')
  await p.keyboard.down('ArrowLeft');await p.waitForTimeout(750);await p.keyboard.up('ArrowLeft')
  await shot('trays')
  await go('bakery');await shot('bakery')
  await p.clock.setFixedTime(new Date('2026-12-25T04:00:00Z'))
  await go('flea');await shot('weekday')
  await p.clock.setFixedTime(new Date('2026-12-26T04:00:00Z'))
  await shot('weekend')
  await p.keyboard.down('w');await p.waitForTimeout(2250);await p.keyboard.up('w')
  await shot('fair-aisle')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
