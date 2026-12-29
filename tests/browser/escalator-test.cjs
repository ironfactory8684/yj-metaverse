const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:920,height:620}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  for(const terminal of ['t1','t2']){
   for(const [from,to] of [[1,2],[2,3],[3,2],[2,1]]){
    const level=from===1?'arrival':'floor='+from
    await p.goto(BASE+'/?'+terminal+'&inside&'+level+'&escalator='+(to>from?'up':'down'))
    await p.waitForSelector('#lift:visible',{timeout:20000})
    assert.match(await p.locator('#place').innerText(),new RegExp(from+'F'))
    await p.keyboard.down('w')
    await p.waitForSelector('#msg:text("에스컬레이터")',{timeout:10000})
    await p.keyboard.up('w')
    await p.waitForTimeout(2200)
    await p.screenshot({path:'/tmp/'+terminal+'ride'+from+to+'.png'})
    await p.waitForSelector('#place:text("'+to+'F")',{timeout:20000})
    await p.waitForSelector('#lift:visible')
    console.log(terminal,from,to)
    if(errors.length)throw errors[0]
   }
  }
 }finally{await browser.close()}
})()
