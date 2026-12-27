const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1080,height:680}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  p.on('console',m=>{if(m.type()==='error')errors.push(Error(m.text()))})
  p.setDefaultTimeout(12000)
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.unreachable=()=>{
     const {hall,floor}=indoor,seen=new Set(),found=new Set(),queue=[[2,8]]
     for(const [x,z] of queue){
      const key=x+','+z
      if(seen.has(key))continue
      seen.add(key)
      if(!hall.free(floor,x,z))continue
      found.add(hall.nearest(floor,x,z))
      queue.push([x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25])
     }
     return hall.spots.filter(s=>!found.has(s)).map(s=>s.title)
    }
    window.door=()=>{setFoot({x:6858.32,z:100.51},PI/2+.61);tick(0);hud()}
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
  await p.goto(BASE+'/?jin=museum')
  await p.waitForFunction(()=>!!window.advanceHall)
  await snap('hist-outside')
  await p.click('#inside')
  assert.equal((await run(1))[0],1)
  for(const [i,views] of [
   [1,[[2,2,-1.38],[5,-3,-1.37],[-5.7,2,-1.57],[-10.5,3,-1.57],[-3,-5.5,-1.57]]],
   [2,[[8.7,-1.2,-1.57],[-8,-5,-1.57],[-5.6,3,-1.57]]],
   [3,[[2,2,-1.57],[-6,-3.7,-1.57]]]
  ]){
   if(i>1)await p.keyboard.press('f')
   assert.equal((await run(1))[0],i)
   assert.deepEqual(await p.evaluate(()=>window.unreachable()),[])
   await snap('hist'+i)
   for(const [j,v] of views.entries()){
    await inspect(...v)
    await snap('hist'+i+'-'+j)
    if(!j){
     await p.keyboard.press('q');await p.waitForSelector('#exhibit:visible')
     await snap('text'+i);await p.keyboard.press('Escape')
    }
   }
  }
  await p.setViewportSize({width:390,height:844})
  await p.click('#descend');await run(1);await snap('hist-mobile')
  await p.click('#descend');await p.click('#inside')
  await p.waitForSelector('body:not(.in-museum)')
  await p.evaluate(()=>window.door())
  assert.equal((await run(155,1))[0],1)
  await inspect(0,8,1.57)
  assert.equal((await run(12,1))[0],undefined)
  await p.goto(BASE+'/?jin=museum&inside&floor=3')
  await p.waitForFunction(()=>!!window.advanceHall)
  assert.equal((await run(0))[0],3)
  await inspect(0,8,1.57)
  assert.equal((await run(12,1))[0],undefined)
  await snap('hist-yard')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
