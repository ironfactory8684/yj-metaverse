const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const dir='artifacts/port-walk'
require('node:fs').mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1200,height:710}})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.walkPier=([x,z,angle])=>{
     const target=street(x,0,z),pos=player.position
     const read=()=>port.worldToLocal(pos.clone()).toArray()
     const from=read()
     for(let i=0;i<1000&&Math.hypot(pos.x-target.x,pos.z-target.z)>.16;i++){
      heading=Math.atan2(target.z-pos.z,target.x-pos.x)
      explore(.05,1)
     }
     walkVelocity=0;heading=angle+.136
     return {from,to:read(),mode,remaining:Math.hypot(pos.x-target.x,pos.z-target.z)}
    }
   `})
  })
  await p.goto(BASE+'/?port')
  await p.waitForSelector('#pan:visible')
  for(const [name,x,z,a] of [['street',4,-9,-1.16],['hall',10.7,-24.79,-2.7],['shops',12.5,-29,.39],['tickets',16.9,-36.2,2.67],['entry',20,-46,-1.16],['path',34.41,-79.7,-1.12],['pier',73.51,-160.76,-1.12],['gate',99.15,-213.92,-1.12],['ramp',102.89,-221.66,-1.12]]){
   const step=await p.evaluate(q=>window.walkPier(q),[x,z,a])
   console.log(name,step)
   await p.waitForTimeout(240)
   await p.screenshot({path:dir+'/'+name+'.jpg'})
   assert.ok(step.remaining<.2,name+' blocked')
  }
  await p.click('#harborStart')
  await p.waitForSelector('#tourAction:visible')
  assert.match(await p.innerText('#tourAction'),/월미도 출항/)
  await p.keyboard.press('Escape')
  await p.waitForSelector('#harborStart:visible')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
