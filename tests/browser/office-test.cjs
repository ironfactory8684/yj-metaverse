const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:700}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  const shot=name=>p.screenshot({path:'/tmp/yj-office-'+name+'.jpg'})
  await p.goto(BASE+'/?district-office')
  const entry=p.getByText('구청 입장 E',{exact:true})
  await entry.waitFor({timeout:12000})
  await p.waitForTimeout(1500)
  await shot('outside')
  await p.keyboard.press('v')
  await p.waitForFunction(()=>!document.querySelector('#pan').hidden)
  await shot('street')
  for(let i=0;i<3;i++)await p.keyboard.press('v')
  await p.keyboard.press('e')
  async function floor(n){
   await p.waitForFunction(s=>document.querySelector('#lap').textContent===s,(n?n+'F':'B1')+' / 10F',{timeout:5000})
   console.log(n,await p.locator('#goal').textContent())
  }
  await floor(1)
  await p.keyboard.press('g')
  await floor(0)
  for(let i=1;i<=10;i++){
   await p.keyboard.press('f')
   await floor(i)
   await shot(i)
  }
  for(let i=9;i>=1;i--){
   await p.keyboard.press('g')
   await floor(i)
  }
  await p.keyboard.press('e')
  await entry.waitFor({timeout:5000})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
