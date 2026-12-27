const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1080,height:680}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
  p.setDefaultTimeout(12000)
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.advanceHall=(n,gas=0)=>{
     for(let i=0;i<n;i++){
      if(indoor)walkHall(.05,gas)
      else if(gas)explore(.05,gas)
     }
     tick(0);hud();renderer.render(indoor?.hall.scene??scene,cam)
     return [indoor?.floor,indoor?.x,indoor?.z,mode]
    }
    window.inspectHall=(x,z,a)=>{
     if(!indoor.hall.free(indoor.floor,x,z))throw Error('invalid location')
     indoor.x=x;indoor.z=z;heading=a;pitch=0;window.advanceHall(0)
    }`})
  })
  const run=(n,gas=0)=>p.evaluate(([n,gas])=>window.advanceHall(n,gas),[n,gas])
  const snap=name=>p.screenshot({path:'/tmp/walk-ib'+name+'.png'})
  const inspect=(x,z,a)=>p.evaluate(args=>window.inspectHall(...args),[x,z,a])
  await p.goto(BASE+'/?memorial')
  await p.waitForFunction(()=>!!window.advanceHall)
  assert.equal((await run(435,1))[0],1)
  assert.equal((await run(0))[0],1)
  await snap(1)
  await inspect(-5.45,1,-1.57)
  await snap('desk')
  await p.keyboard.press('q');await p.waitForSelector('#exhibit:visible')
  await snap('read');await p.keyboard.press('Escape')
  for(let i=2;i<=4;i++){
   await p.keyboard.press('f')
   await run(48);await snap('stairs'+i)
   const state=await run(340);console.log(state);assert.equal(state[0],i)
   await snap(i)
   if(i===2){await inspect(0,-4.3,-1.57);await snap('model')}
   if(i===3){await inspect(-5,-2.5,Math.PI);await snap('history')}
  }
  await run(25,1)
  await p.click('#readExhibit')
  await p.waitForFunction(()=>document.querySelector('#msg').textContent.includes('망원경'))
  await snap('zoom')
  await p.keyboard.press('q')
  await p.setViewportSize({width:390,height:844})
  for(let i=3;i>=1;i--){
   await p.click('#descend')
   assert.equal((await run(400))[0],i)
  }
  await snap('mobile')
  await inspect(0,8,Math.PI/2)
  await p.click('#inside')
  await p.waitForSelector('body:not(.in-museum)')
  await p.goto(BASE+'/?memorial&inside')
  await p.waitForSelector('body.in-museum')
  await p.click('#lift')
  assert.equal((await run(340))[0],2)
  await p.click('#descend')
  assert.equal((await run(340))[0],1)
  await inspect(0,8,Math.PI/2)
  await run(15,1)
  await p.waitForSelector('body:not(.in-museum)')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
