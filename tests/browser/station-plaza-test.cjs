const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1080,height:670}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.climbStation=()=>{
     const pos=player.position
     heading=stationEntry.yaw+Math.PI
     const step=(n,gas)=>{
      for(let i=0;i<n;i++)explore(.05,gas)
      return [...stationLocal(pos.x,pos.z),pos.y]
     }
     return [step(125,1),step(75,1),step(157,-1)]
    }`})
  })
  await p.goto((process.env.BASE_URL||'http://127.0.0.1:8092')+'/?yeongjong-station')
  await p.waitForSelector('#splash',{state:'hidden',timeout:15000})
  for(let i=0;i<=10;i++){
   if(i)await p.keyboard.press('v')
   await p.waitForTimeout(480)
   if(i)await p.waitForSelector('body.viewing',{timeout:3000})
   await p.screenshot({path:'/tmp/station-plaza-'+i+'.jpg'})
  }
  await p.keyboard.press('Escape')
  await p.waitForSelector('body:not(.viewing)')
  const [mid,top,lower]=await p.evaluate(()=>window.climbStation())
  assert.ok(mid[2]>.42&&mid[2]<1.08,JSON.stringify(mid))
  assert.ok(top[1]>53&&Math.abs(top[2]-1.53)<.01,JSON.stringify(top))
  assert.ok(lower[1]<44&&lower[2]===0,JSON.stringify(lower))
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
