const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:700}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  const shot=name=>p.screenshot({path:'/tmp/yj-one-'+name+'.jpg'})
  await p.goto(BASE+'/?yeongjong-1-dong')
  const entry=p.getByText('센터 입장 E',{exact:true})
  await entry.waitFor({timeout:40000}).catch(async e=>{await shot('fail');throw e})
  await p.waitForTimeout(1500)
  await shot('outside')
  for(let i=1;i<=4;i++){
   await p.keyboard.press('v')
   await p.waitForTimeout(320)
   await shot('view'+i)
  }
  await p.keyboard.press('e')
  async function floor(n){
   await p.waitForFunction(s=>document.querySelector('#lap').textContent===s,(n?n+'F':'B1')+' / 5F',{timeout:5000})
   assert.match(await p.locator('#goal').textContent(),[/나눔부뚜막/,/주차장/,/행정민원팀/,/보건복지팀/,/컴퓨터실/,/대강당/][n])
   await shot(n)
  }
  await floor(1)
  for(const [key,n] of [['g',0],['f',1],['f',2],['f',3],['f',4],['f',5],['g',4],['g',3],['g',2],['g',1]]){
   await p.keyboard.press(key)
   await floor(n)
  }
  await p.keyboard.press('e')
  await entry.waitFor({timeout:5000})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
