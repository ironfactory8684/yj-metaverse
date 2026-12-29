const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1024,height:660}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,256))})
  for(const [key,count] of [['eulwang',12],['seonnyeo',3],['hanagae',5]]){
   await p.goto(BASE+'/?'+key)
   await p.waitForSelector('#splash',{state:'hidden'})
   await p.waitForSelector('#pan:visible')
   assert.equal(await p.locator('#place').textContent(),({eulwang:'을왕리',seonnyeo:'선녀바위',hanagae:'하나개'})[key]+'해수욕장')
   for(let i=0;i<=count;i++){
    if(i)await p.keyboard.press('v')
    await p.waitForTimeout(420)
    if(i)await p.waitForSelector('body.viewing')
    await p.screenshot({path:'/tmp/'+key+'-'+i+'.jpg'})
   }
   await p.keyboard.press('Escape')
   await p.waitForSelector('body:not(.viewing)')
   assert.deepEqual(errors,[])
  }
 }finally{await browser.close()}
})()
