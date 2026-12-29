const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:700}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  const shot=name=>p.screenshot({path:'/tmp/yj-annex-'+name+'.jpg'})
  await p.goto(BASE+'/?district-office-annex')
  const entry=p.getByText('구청 별관 입장 E',{exact:true})
  await entry.waitFor({timeout:12000})
  await p.waitForTimeout(1500)
  await shot('outside')
  for(let i=1;i<=4;i++){
   await p.keyboard.press('v')
   await p.waitForTimeout(320)
   await shot('view'+i)
  }
  await p.keyboard.press('e')
  async function floor(n){
   await p.waitForFunction(s=>document.querySelector('#lap').textContent===s,n+'F / 3F',{timeout:5000})
   assert.match(await p.locator('#goal').textContent(),[null,/영종빌딩/,/해양수산과/,/통계작업장.*도시농업과/][n])
   await shot(n)
  }
  await floor(1)
  assert.ok(await p.locator('#descend').isHidden())
  await p.keyboard.press('g')
  await floor(1)
  for(const [key,n] of [['f',2],['f',3],['g',2],['g',1]]){
   await p.keyboard.press(key)
   await floor(n)
  }
  await p.keyboard.press('e')
  await entry.waitFor({timeout:5000})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
