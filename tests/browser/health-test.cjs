const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:600}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  const shot=name=>page.screenshot({path:'/tmp/yj-'+name+'.jpg'})
  for(const [key,levels] of [['health',5],['health-annex',2]]){
   await page.goto(BASE+'/?'+key)
   const entry=page.getByText(levels===5?'본관 입장 E':'별관 입장 E',{exact:true})
   await entry.waitFor({timeout:12000})
   await shot(key)
   await page.keyboard.press('e')
   async function floor(n){
    const label=(n?n+'F':'B1')+' / '+levels+'F'
    await page.waitForFunction(s=>document.querySelector('#lap').textContent===s,label,{timeout:5000})
    console.log(key,label,await page.locator('#goal').textContent())
   }
   await floor(1)
   await shot(key+'-inside')
   await page.keyboard.press('g')
   await floor(0)
   for(let n=1;n<=levels;n++){
    await page.keyboard.press('f')
    await floor(n)
   }
   for(let n=levels-1;n>0;n--){
    await page.keyboard.press('g')
    await floor(n)
   }
   await page.keyboard.press('e')
   await entry.waitFor({timeout:5000})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
